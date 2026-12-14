// v5（0.3.0-rc.1）官方 authentication-token 行收编的组合端到端测试（0.5.1）。
//
// 语义：官方 0.3.0 web-app patch 在 connection 行后带 `- id: authentication-token`
// （BrowserAuth 本体：cookie/launch-token provider + authorizeIndex/entry-url）。
// 本插件 patch 末行（0.5.1 收编）把该行的 disabled 绑定到 trusted-connection-030
// 行的同一激活前提（GATE_ROW_ALLOWED_EXPRESSION_V5 原样）——Replacement 激活 ⇔
// 官方 token 行禁用（trusted-network provider 成唯一凭据权威）；Replacement
// 休眠（desktop / 版本漂移 / 官方 connection 行未禁）⇐⇒ 官方行保持 enabled，
// 官方链完整（fail-closed）。取代协调者在 profile 手写条目里的无条件
// `disabled: true`（2026-12-14 临时条目，0.5.1 装机后由协调者移除）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { compose } from '../helpers/compose.mjs'
import { VERSION_FIXTURES, loadFixtureModules } from '../fixtures/registry.mjs'
import { loadRc30CordisModules } from '../helpers/rc30-cordis.mjs'

const entry = VERSION_FIXTURES.find((candidate) => candidate.profileId === 'carrier-neutral-v5')

const BASE_ROWS = [
  { name: '@deepseek-ai/dsh-host-webserver', config: { host: '127.0.0.1', port: 0 } },
  { id: 'frontend', name: '@deepseek-ai/dsh-host-frontend-static', config: { distIndex: '{{ROOT}}/dist/index.html' } },
  { id: 'connection', name: '@deepseek-ai/dsh-client-connection' },
]

// 官方 authentication-token 行的零行为桩：行只验证 patch 的 disabled 寻址与
// loader 加载形态，不 provide 任何服务（避免干扰 connection.authentication registry）。
const AUTHENTICATION_TOKEN_STUB = {
  name: '@deepseek-ai/dsh-host-authentication-token',
  inject: [],
  apply() {},
}

const TOKEN_ROW = { id: 'authentication-token', name: '@deepseek-ai/dsh-host-authentication-token' }

async function composeV5(t, extra) {
  const rc30 = await loadRc30CordisModules()
  const modules = await loadFixtureModules(entry)
  modules[AUTHENTICATION_TOKEN_STUB.name] = AUTHENTICATION_TOKEN_STUB
  return compose(t, {
    probeVersion: entry.version,
    webStartup: { trustedHosts: ['app.internal'] },
    webRuntime: { trustedHosts: ['app.internal'] },
    modules,
    cordisModules: rc30,
    rows: [...BASE_ROWS, TOKEN_ROW],
    ...extra,
  })
}

function rowState(context, id) {
  const row = [...context.loader.entries()].find((candidate) => candidate.options.id === id)
  assert.notEqual(row, undefined, `${id} row must exist in the composed tree`)
  // `row.disabled` 是 Entry 的现算 getter（!!js 表达式每次激活评估时求值，
  // 原始节点恒留在 options.disabled——loader-rc30 `_resolveDisabled` 契约）。
  return { row, disabled: row.disabled === true, active: row.fiber !== undefined }
}

test('v5: the official authentication-token row is disabled while the replacement is active', async (t) => {
  const { context } = await composeV5(t)

  const token = rowState(context, 'authentication-token')
  assert.equal(token.disabled, true, 'official authentication-token row must be disabled while the replacement is active')
  assert.equal(token.active, false, 'the disabled token row must not load')

  const trusted = rowState(context, 'trusted-connection-030')
  assert.equal(trusted.disabled, false)
  assert.equal(trusted.active, true, 'trusted-connection-030 must stay active (token row is gated on its exact premise)')

  // 同前提的反面：desktop 或版本漂移在场景 B/C 覆盖。
})

test('v5: the official authentication-token row stays enabled when the host is desktop (fail-closed)', async (t) => {
  const { context } = await composeV5(t, { desktopHost: true })

  const token = rowState(context, 'authentication-token')
  assert.equal(token.disabled, false, 'desktop dormant ⇒ the official token row must not be disabled')
  assert.equal(token.active, true, 'the token row must load (official chain intact)')

  const trusted = rowState(context, 'trusted-connection-030')
  assert.equal(trusted.disabled, true)
  assert.equal(trusted.active, false, 'the replacement stays dormant on desktop')
})

test('v5: the official authentication-token row stays enabled on a version drift (fail-closed)', async (t) => {
  // runtime 锚点漂移（宿主 rc.2 + connection rc.1 形态）⇒ 探针 null ⇒ 官方行
  // enabled 且 Replacement dormant（2026-09-05 bundled-connection 事故形态的
  // token 行镜像）。
  const { context } = await composeV5(t, { runtimeVersion: '0.3.0-rc.2' })

  const token = rowState(context, 'authentication-token')
  assert.equal(token.disabled, false, 'version drift ⇒ the official token row must not be disabled')
  assert.equal(token.active, true)

  const trusted = rowState(context, 'trusted-connection-030')
  assert.equal(trusted.disabled, true)
  assert.equal(trusted.active, false)
})
