// v5（0.3.0-rc.1）注册幂等组合测试：同 root 内第二加载通道重复 apply。
//
// 2026-12-14 实机 journal（10:26）病根：trusted-connection-030 行 apply 时
// `Error: service "connection.authentication" has been registered at
// <@iasiv5/dsh-skip-browser-auth>`——0.3.0-rc.1 宿主捆绑 cordis 4.2.0，其
// Service provide 按 root 级 isolate key 索引 store（同 root 全局唯一），同一
// root 内任何第二加载通道再次跑 v5 host 入口时 `new ConnectionAuthentication(ctx)`
// 的 provide 必然 throw，该行以 did-not-activate 收场。本用例以「patch 行 +
// 显式第二通道行」复刻双路径：两行都指向本插件 host 入口、都 inject webStartup。
// 修复形态（0.5.1）：apply 层激活幂等守卫——同 root 已有激活态时零副作用跳过，
// 横幅恰 1、路由/provider 由第一通道维持（对外行为语义不变）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { compose, rawRequest } from '../helpers/compose.mjs'
import { VERSION_FIXTURES, loadFixtureModules } from '../fixtures/registry.mjs'
import { loadRc30CordisModules } from '../helpers/rc30-cordis.mjs'

const entry = VERSION_FIXTURES.find((candidate) => candidate.profileId === 'carrier-neutral-v5')

const SKIP_BANNER = 'BrowserAuth has been skipped'
const SUPPRESSED_NOTICE = 'duplicate activation suppressed'
const REGISTER_CONFLICT = 'has been registered'

const JSON_ENVELOPE = JSON.stringify({
  type: 'client-request',
  rpcId: 'probe',
  method: 'hello',
  payload: { x: 1 },
})

const BASE_ROWS = [
  { name: '@deepseek-ai/dsh-host-webserver', config: { host: '127.0.0.1', port: 0 } },
  { id: 'frontend', name: '@deepseek-ai/dsh-host-frontend-static', config: { distIndex: '{{ROOT}}/dist/index.html' } },
  { id: 'connection', name: '@deepseek-ai/dsh-client-connection' },
]

function makeProbe() {
  const state = { rpcSeen: false }
  const name = 'dsh-sba-duplicate-probe'
  const plugin = {
    name,
    inject: ['connection'],
    apply(ctx) {
      const disposeRpc = ctx.connection.rpc.handle('/dsh-sba-duplicate-probe', async (endpoint, payload) => {
        state.rpcSeen = true
        return { ok: true, value: { endpoint, payload } }
      })
      ctx.effect(() => async () => { await disposeRpc() }, 'dsh-skip-browser-auth duplicate-activation suite probe')
    },
  }
  return { name, plugin, state }
}

test('v5: a second load channel in the same root is suppressed idempotently (banner stays 1, no registry conflict)', async (t) => {
  const rc30 = await loadRc30CordisModules()
  const probe = makeProbe()
  const modules = await loadFixtureModules(entry)
  modules[probe.name] = probe.plugin
  const warnings = []
  const originalWarn = console.warn
  console.warn = (msg) => { warnings.push(String(msg)) }
  let context, port
  try {
    ;({ context, port } = await compose(t, {
      probeVersion: entry.version,
      webStartup: { trustedHosts: ['app.internal'] },
      webRuntime: { trustedHosts: ['app.internal'] },
      modules,
      cordisModules: rc30,
      rows: [
        ...BASE_ROWS,
        { id: 'duplicate-probe', name: probe.name },
        // 宿主第二加载通道的复刻：与 trusted-connection-030 行同包同 inject 同
        // config（真实宿主第二通道的行 id 未知，journal 只呈现 fiber display
        // name；config 缺省会死在 backstop profile-mismatch，到不了 provide）。
        {
          id: 'sba-second-channel',
          name: '@iasiv5/dsh-skip-browser-auth',
          inject: ['webStartup'],
          config: { trustedHosts: ['app.internal'], compatibilityProfile: 'carrier-neutral-v5' },
        },
      ],
    }))
  } finally {
    console.warn = originalWarn
  }

  // 两行都被 loader 尝试加载（fiber 在场是加载形态断言；激活成败由下面的
  // 横幅/通知/错误文本判定——apply 抛错的行 fiber 仍是对象）。
  const entries = [...context.loader.entries()]
  const trusted = entries.find((candidate) => candidate.options.id === 'trusted-connection-030')
  const second = entries.find((candidate) => candidate.options.id === 'sba-second-channel')
  assert.notEqual(trusted, undefined)
  assert.notEqual(second, undefined)

  // provide 冲突零命中（红前提；实机 journal
  // `service "connection.authentication" has been registered at <…>` 同文本——
  // cordis 4.2.0 行 apply 抛错经 ctx.logger.error 进环形 buffer，组合环境默认
  // exporter 不落 console，故直接读 buffer；buffer 条目的 args[0] 是 Error 实例，
  // message 为不可枚举属性，须显式提取）。
  const logged = context.logger.buffer
    .map((item) => (item?.args ?? [])
      .map((arg) => (arg instanceof Error ? arg.message : typeof arg === 'string' ? arg : ''))
      .join(' '))
    .join('\n')
  assert.equal(
    logged.includes(REGISTER_CONFLICT),
    false,
    'no registry-conflict error may reach the logger (pre-fix the second apply dies there)',
  )

  // 横幅恰 1：第一通道打横幅，第二通道零副作用跳过、不打横幅。
  const banners = warnings.filter((line) => line.includes(SKIP_BANNER))
  assert.equal(banners.length, 1, `expected exactly one BrowserAuth banner, got ${banners.length}`)

  // 跳过通知恰 1（可 grep 的固定文案）。
  const notices = warnings.filter((line) => line.includes(SUPPRESSED_NOTICE))
  assert.equal(notices.length, 1, `expected exactly one suppression notice, got ${notices.length}`)

  // trusted provider 就位（对外行为语义不变）：dedicated RPC 未认证可达 handler。
  const rpc = await rawRequest(port, {
    path: '/dsh-sba-duplicate-probe/hello',
    method: 'POST',
    headers: { host: '127.0.0.1', 'content-type': 'application/json' },
    body: JSON_ENVELOPE,
  })
  assert.equal(rpc.status, 200)
  assert.deepEqual(JSON.parse(rpc.body).result, {
    ok: true,
    value: { endpoint: 'hello', payload: { x: 1 } },
  })
})
