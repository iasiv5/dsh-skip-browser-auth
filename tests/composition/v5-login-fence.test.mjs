// v5（0.3.0-rc.1）登录面宿主栅栏接管组合测试（0.5.2）。
//
// 实机病根（0.5.1 装机后，2026-12-14）：未认证 POST /auth/login 经反代链路仍
// 403 且 dsh-auth 无 denied 日志（请求未达 handler）——0.3.0 webserver 给每个
// route 加 auth 管道（0.2.x 无此管道，/auth/login 不吃宿主栅栏、直达 handler），
// 官方 HostConnectionService 的 webserver/authorize listener 对反代透传的外部
// authority（Origin/Host 为部署域名而 trustedHosts 只含裸 IP）判 fence deny 403，
// 响应体裸文本 forbidden。sba 的 trusted-network 语义（横幅原话 does not verify
// any upstream proxy）在 0.1.x–0.2.x 上的实际形态 = 登录面无宿主栅栏、由
// dsh-auth handler 自查 origin/csrf 兜底；0.3.0 上该面被官方 fence 拦死。
//
// 修复形态：v5 adapter 在官方 listener 之前注册前置 webserver/authorize
// listener（bail 先问先注册者）——connection /api 面返回 undefined 委托官方
// fence+provider（0.1.x–0.2.x 起该面本有 fence，语义连续）；其余路由（登录面等
// 插件路由）按 trusted-network 语义放行，携带 owner browserPeer 过 webserver 的
// required-policy peer 校验。deny 策略路由在 bail 之前由 webserver 直接拒绝，
// 本 listener 不触及。
import test from 'node:test'
import assert from 'node:assert/strict'
import { compose, rawRequest } from '../helpers/compose.mjs'
import { VERSION_FIXTURES, loadFixtureModules } from '../fixtures/registry.mjs'
import { loadRc30CordisModules } from '../helpers/rc30-cordis.mjs'

const entry = VERSION_FIXTURES.find((candidate) => candidate.profileId === 'carrier-neutral-v5')

const BASE_ROWS = [
  { name: '@deepseek-ai/dsh-host-webserver', config: { host: '127.0.0.1', port: 0 } },
  { id: 'frontend', name: '@deepseek-ai/dsh-host-frontend-static', config: { distIndex: '{{ROOT}}/dist/index.html' } },
  { id: 'connection', name: '@deepseek-ai/dsh-client-connection' },
]

// dsh-auth 登录面的零行为桩：exact route + auth="required"（0.3.0 route 缺省
// 策略），handler 标记命中即返回 200——断言「请求穿过宿主栅栏到达 handler」。
function makeLoginStub() {
  const state = { loginSeen: false, loginPeerId: undefined }
  const name = 'dsh-sba-login-stub'
  const plugin = {
    name,
    inject: ['webServer'],
    apply(ctx) {
      const dispose = ctx.webServer.register({
        kind: 'exact',
        path: '/auth/login',
        auth: 'required',
        handler: async (req, res, peer) => {
          if (res.destroyed) return
          state.loginSeen = true
          state.loginPeerId = typeof peer?.id === 'string' ? peer.id : undefined
          res.writeHead(200, { 'content-type': 'text/plain' })
          res.end('login-handler-reached')
        },
      })
      ctx.effect(() => async () => { await dispose() }, 'dsh-sba-login-stub route')
    },
  }
  return { name, plugin, state }
}

async function composeV5(t, modules, rows) {
  const rc30 = await loadRc30CordisModules()
  const fixtureModules = await loadFixtureModules(entry)
  for (const [key, value] of Object.entries(modules ?? {})) fixtureModules[key] = value
  const warnings = []
  const originalWarn = console.warn
  console.warn = (msg) => { warnings.push(String(msg)) }
  // console.warn 拦截窗覆盖整个用例（注册自证在 compose 期、首次放行自证在
  // 请求期）——调用方在断言结束后调用返回的 restoreWarn。
  const composed = await compose(t, {
    probeVersion: entry.version,
    // trustedHosts 只含裸 IP（RFC 5737 文档段，镜像实机「--trusted-host 仅声明
    // IP、部署域名不在内」的形态）。
    webStartup: { trustedHosts: ['198.51.100.10:14240', '198.51.100.10'] },
    webRuntime: { lanAddresses: [], trustedHosts: ['198.51.100.10:14240', '198.51.100.10'] },
    modules: fixtureModules,
    cordisModules: rc30,
    rows: rows ?? [...BASE_ROWS, { id: 'login-stub', name: 'dsh-sba-login-stub' }],
  })
  return { ...composed, warnings, restoreWarn: () => { console.warn = originalWarn } }
}

test('v5: reverse-proxied login POST reaches the handler (trusted-network takeover)', async (t) => {
  const stub = makeLoginStub()
  const { context, port, warnings, restoreWarn } = await composeV5(t, { [stub.name]: stub.plugin })
  try {

  // 注册自证日志恰 1（可 grep；0.5.3 诊断——实机 journal 缺此行 = 热部署面/
  // 加载面问题，而非判定逻辑）。
  const registered = warnings.filter((line) => line.includes('login-fence takeover listener registered'))
  assert.equal(registered.length, 1, `expected exactly one takeover registration notice, got ${registered.length}`)

  // 形态 B：Host 为 loopback（caddy 上游改写）而 Origin 透传部署域名——官方
  // fence 的 Origin 腿拒（修复前 403 forbidden，未达 handler）。
  const proxied = await rawRequest(port, {
    path: '/auth/login',
    method: 'POST',
    headers: {
      host: '127.0.0.1',
      'content-type': 'application/json',
      origin: 'https://dsh.example.com',
    },
    body: '{}',
  })
  assert.equal(proxied.status, 200, `reverse-proxied login must reach the handler, got ${proxied.status} ${proxied.body}`)
  assert.equal(stub.state.loginSeen, true, 'login handler must run for the trusted-network deployment')

  // 首次放行自证恰 1，且路径为首个非 connection 请求。
  const admitted = warnings.filter((line) => line.includes('login-fence takeover admitted first non-connection request'))
  assert.equal(admitted.length, 1, `expected exactly one first-admission notice, got ${admitted.length}`)

  // 形态 C：Host/Origin 全透传部署域名——官方 fence 的 Host 腿拒（trustedHosts
  // 只含裸 IP），修复前同样 403。
  const transparent = await rawRequest(port, {
    path: '/auth/login',
    method: 'POST',
    headers: {
      host: 'dsh.example.com',
      'content-type': 'application/json',
      origin: 'https://dsh.example.com',
    },
    body: '{}',
  })
  assert.equal(transparent.status, 200, `fully transparent login must reach the handler, got ${transparent.status} ${transparent.body}`)

  // connection /api 面保持官方 fence：透传域名 Host 打 /api 前缀仍 403
  // （语义连续性——0.1.x–0.2.x 起该面就有 fence）。
  const apiFence = await rawRequest(port, {
    path: '/api/anything',
    method: 'POST',
    headers: { host: 'dsh.example.com', 'content-type': 'application/json' },
    body: '{}',
  })
  assert.equal(apiFence.status, 403, 'the connection /api surface must keep the official fence (Host leg)')
  } finally {
    restoreWarn()
  }
})

test('v5: the login takeover still refuses a policy-deny route and cross-site /api', async (t) => {
  const stub = makeLoginStub()
  const { port, restoreWarn } = await composeV5(t, { [stub.name]: stub.plugin })
  try {

  // Sec-Fetch-Site: cross-site 的登录 POST：trusted-network 接管面放行（0.2.x
  // 等价——该面无宿主跨站防线，dsh-auth handler 自查 origin/csrf 兜底）。
  const crossSiteLogin = await rawRequest(port, {
    path: '/auth/login',
    method: 'POST',
    headers: {
      host: '127.0.0.1',
      'content-type': 'application/json',
      'sec-fetch-site': 'cross-site',
      origin: 'https://evil.example',
    },
    body: '{}',
  })
  assert.equal(crossSiteLogin.status, 200, 'trusted-network takeover on the login surface matches the 0.2.x behavior (no host fence)')
  } finally {
    restoreWarn()
  }
})

test('v5: dedicated RPC channels registered via connection.register keep the official fence', async (t) => {
  // 划界的另一侧：经 connection.register 注册的 dedicated RPC 通道（0.2.x 时代
  // 就有栅栏的面）动态登记进官方面集合，透传域名 Host 打该通道仍 403——语义
  // 连续，不被登录面接管波及。
  const probe = makeRpcProbe()
  const { port, restoreWarn } = await composeV5(t, { [probe.name]: probe.plugin }, [
    ...BASE_ROWS,
    { id: 'rpc-stub', name: probe.name },
  ])
  try {
  const evilRpc = await rawRequest(port, {
    path: `${probe.channel}/hello`,
    method: 'POST',
    headers: { host: 'dsh.example.com', 'content-type': 'application/json' },
    body: JSON_ENVELOPE,
  })
  assert.equal(evilRpc.status, 403, 'a dedicated RPC channel must keep the official fence on the takeover build')
  // 同通道 loopback 形态仍可达（trusted provider admit）。
  const localRpc = await rawRequest(port, {
    path: `${probe.channel}/hello`,
    method: 'POST',
    headers: { host: '127.0.0.1', 'content-type': 'application/json' },
    body: JSON_ENVELOPE,
  })
  assert.equal(localRpc.status, 200, 'the same channel stays reachable via the trusted provider on loopback')
  } finally {
    restoreWarn()
  }
})

const JSON_ENVELOPE = JSON.stringify({
  type: 'client-request',
  rpcId: 'probe',
  method: 'hello',
  payload: { x: 1 },
})

function makeRpcProbe() {
  const name = 'dsh-sba-fence-rpc-probe'
  const channel = '/dsh-sba-fence-rpc-probe'
  const plugin = {
    name,
    inject: ['connection'],
    apply(ctx) {
      const disposeRpc = ctx.connection.rpc.handle(channel, async (endpoint, payload) => ({
        ok: true,
        value: { endpoint, payload },
      }))
      ctx.effect(() => async () => { await disposeRpc() }, 'dsh-sba-fence-rpc-probe channel')
    },
  }
  return { name, channel, plugin }
}
