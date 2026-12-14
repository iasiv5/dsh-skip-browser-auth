import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Context } from '@deepseek-ai/cordis'
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver'
import { bridgeWithPeer } from '../bridge.js'
import type { HostAdapterInput, HostRuntime } from './types.js'
import type { FetchHandler } from '../bridge.js'

/**
 * Host implementation for the 0.3.0 carrier-neutral connection contract.
 *
 * 相对 carrier-neutral-021（0.2.1–0.2.2 代际）的官方差异，均来自 0.3.0-rc.1
 * 官方 apply / HostConnectionService 的逐行对照（docs/COMPATIBILITY.md §5.19
 * 审计 + §5.20 收编）。上游把 BrowserAuth 整体迁出新包
 * `@deepseek-ai/dsh-host-authentication-token`（官方 patch 在 connection 行后
 * 新增 authentication-token 行），鉴权重构为可插拔管道：
 * 1. webserver 0.3.0 的每个 route 带 `auth` 字段（缺省 `"required"`），
 *    鉴权经 `ctx.bail(webServer, "webserver/authorize", request, policy)`
 *    事件完成，admission Peer 作为 handler 第 3 参传入；
 * 2. connection 0.3.0 的 `HostConnectionService` 构造器收窄为
 *    `(ctx, trustedHosts)`（browserAuth 第三参删除，`inject` 从
 *    `["credentials"]` 收缩为 `[]`），构造时注册 webserver/authorize
 *    listener（栅栏 isTrustedRequest + `connection.authentication`
 *    服务凭据校验）并自建 owner-principal `browserPeer`；
 * 3. 凭据校验来自可插拔 registry：官方 0.3.0 apply 先
 *    `new ConnectionAuthentication(ctx)` provide `connection.authentication`
 *    服务，cookie/launch-token provider 由 authentication-token 插件注册。
 *    Replacement 的 trusted-network 语义因此化为一个 provider——恒
 *    admit owner browserPeer，栅栏与官方 authorize listener 共同保持；
 * 4. `/connect` exact 路由、`authorizeIndex`/`authenticatedUrl`/
 *    `publishPeer`/`requestRejection` 全部不在 0.3.0 connection 包中
 *    （前两者属 authentication-token 插件）。Replacement 不复刻
 *    `/connect`（跳过 BrowserAuth 的设计内对象——launch-token 交换通道
 *    随身份层一起消失）；`?token=` 的 mount-preserving 303 清理由本
 *    adapter 复刻官方 authentication-token 的 webserver/request listener
 *    形态（无 cookie 铸造，仅清理）；
 * 5. `__DSH_CONNECTION_RECOVERY__` index-inject 挂载不在 0.3.0 apply 中
 *    （recovery 改走宿主同步的 volatile config）——本代际
 *    requiresRecoveryGlobal=false，仅注入 profile global。
 *
 * 代际 seam 守卫（fail loud 于 apply 前，绝不静默降级到错误代际的语义）：
 * - `ConnectionAuthentication` 导出：0.3.0 特有面（早期代际无此导出）；
 * - `admit()`：0.1.7 起的准入 seam（0.3.0 延续）；
 * - `authorizeConnect`/`requestRejection` 方法缺席：0.2.1 模块两法俱在、
 *   0.3.0 模块两法俱无——在场即代际错配，确定性报错；
 * - `requestBodyMode`：0.1.5 起的 body-mode 感知 handler。
 */
export const HOST_ADAPTER_ID = 'carrier-neutral-030'

/** Minimal structural view of the 0.3.0 `ConnectionAuthentication` registry service. */
interface ConnectionAuthenticationRegistry {
  register(provider: { authenticate(request: unknown): unknown }): unknown
}

/** Minimal structural view of the 0.3.0 HostConnectionService replacement face. */
interface RuntimeConnection030 {
  admit(request: unknown): { peer?: unknown } | { rejection: number }
  isTrustedRequest(request: unknown): boolean
  /** The owner-principal Peer every trusted-network admission shares. */
  readonly browserPeer: unknown
  /** The `connection.authentication` registry service read in the constructor. */
  readonly authentication: ConnectionAuthenticationRegistry
  createSharedFetchHandler(channel: string): FetchHandler
  /** 0.3.0 RPC channel registry: `owner.effect(() => owner.get("webServer")…)` seam. */
  register?(owner: unknown, channel: string, handler: unknown): unknown
}

interface RegisterMethod {
  (owner: unknown, channel: string, handler: unknown): unknown
}

/** Minimal structural view of the 0.1.7+ `connection/request` waterfall seam. */
interface WaterfallContext {
  waterfall(
    name: 'connection/request',
    req: IncomingMessage,
    res: ServerResponse,
    next: () => Promise<void>,
  ): Promise<void>
}

/** 0.3.0 webserver route shape（`auth` 字段 + `(req, res, peer)` handler；devDep 类型锚 0.1.2，无此二成员）。 */
interface WebRoute030 {
  kind: 'prefix'
  path: string
  auth: 'required'
  handler(req: IncomingMessage, res: ServerResponse, peer: unknown): Promise<void> | void
}

export function createCarrierNeutral030Runtime(input: HostAdapterInput): HostRuntime {
  const module030 = input.module as typeof input.module & {
    ConnectionAuthentication: new (ctx: Context) => unknown
  }
  // 代际守卫（顺序即失败信息可读性）：0.3.0 特有导出在、0.2.x 特有方法无。
  if (typeof module030.ConnectionAuthentication !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-030 profile requires the 0.3.0 ConnectionAuthentication export')
  }
  if (typeof module030.CONNECT_PATH === 'undefined') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-030 profile requires the 0.3.0 CONNECT_PATH constant export')
  }
  if (typeof input.ctx !== 'object' || input.ctx === null) {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-030 profile requires a plugin context')
  }

  // 0.5.2 登录面宿主栅栏接管（trusted-network 反代语义）。0.3.0 webserver 给
  // 每个 route 加 auth 管道且缺省 required（0.2.x 无此管道——/auth/login 等插件
  // 路由不吃宿主栅栏、直达 handler，由 dsh-auth handler 自查 origin/csrf 兜底，
  // 即 0.2.x 时代同链路可正常登录的形态），官方 HostConnectionService 的
  // webserver/authorize listener 对反代透传的外部 authority（Origin/Host 为部署
  // 域名而 trustedHosts 只含裸 IP）判 fence deny 403（响应体裸文本 forbidden、
  // dsh-auth 无 denied 日志——2026-12-14 实机病根④）。
  //
  // 接管划界 = **官方 connection 面委托、其余放行**（精确等价 0.2.x 栅栏覆盖面）：
  // - 委托官方（返回 undefined，bail 继续到官方 listener 判 fence + trusted
  //   provider）：/api 前缀，以及全部经 HostConnectionService.register 注册的
  //   dedicated RPC 通道前缀（动态记录——0.2.x 时代这两类面都有栅栏，语义连续；
  //   connection.fetch.register 的 exact Fetch 路由按官方契约挂在 /api 下，被
  //   /api 前缀判覆盖）。
  // - 放行（携带 owner browserPeer，过 webserver required-policy 的 live-peer
  //   校验）：其余路由——dsh-auth 登录面等第三方直注路由，0.2.x 等价（该面无
  //   宿主栅栏）。policy='deny' 的路由在 bail 之前由 webserver 直接拒绝，本
  //   listener 不触及。
  const officialPrefixSurfaces = new Set<string>()
  let takeoverConnection: RuntimeConnection030 | undefined
  const carrier = input.ctx as unknown as {
    on?: (event: 'webserver/authorize', listener: (request: { url: URL }, policy: string) => unknown) => unknown
  }
  if (typeof carrier.on !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-030 profile requires an event-capable carrier context (webserver/authorize takeover)')
  }
  // 注册自证（0.5.3，可 grep）：组合环境与实机的加载拓扑存在无法从代码侧区分
  // 的差异面（2026-12-14 0.5.2 组合绿/实机红）——journal 命中本行即证明接管
  // listener 已随本行 fiber 注册；缺失即热部署面/加载面问题，不在判定逻辑。
  console.warn(`@iasiv5/dsh-skip-browser-auth: login-fence takeover listener registered (api=${String(input.module.API_PATH)}, trustedHosts=${input.trustedHosts.length}, rpcChannels=${officialPrefixSurfaces.size})`)
  let takeoverAnnounced = false
  carrier.on('webserver/authorize', (request) => {
    const pathname = request.url.pathname
    const apiPath = input.module.API_PATH
    if (pathname === apiPath || pathname.startsWith(`${apiPath}/`)) return undefined
    for (const prefix of officialPrefixSurfaces) {
      if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return undefined
    }
    const active = takeoverConnection
    // 请求期 connection 恒已就绪（listener 只在行激活后可达）；缺位时委托官方
    // listener（fail-closed），不做静默放行。
    if (active === undefined) return undefined
    if (!takeoverAnnounced) {
      takeoverAnnounced = true
      console.warn(`@iasiv5/dsh-skip-browser-auth: login-fence takeover admitted first non-connection request for ${pathname}`)
    }
    return { kind: 'allow', peer: active.browserPeer }
  })

  // 官方 0.3.0 apply 第一步：provide `connection.authentication` registry
  // （Service 基类构造把它注册为 ctx["connection.authentication"]；后续
  // HostConnectionService 构造器读取该键）。
  new module030.ConnectionAuthentication(input.ctx)
  const connection = new input.module.HostConnectionService(input.ctx, input.trustedHosts) as unknown as RuntimeConnection030
  takeoverConnection = connection
  const fetchHandler = connection.createSharedFetchHandler(input.module.API_PATH)
  if (typeof connection.admit !== 'function' || typeof connection.isTrustedRequest !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-030 profile requires the 0.1.7+ admit()/isTrustedRequest() connection seam')
  }
  const legacySeams = connection as unknown as Record<string, unknown>
  if (typeof legacySeams.authorizeConnect === 'function'
    || typeof legacySeams.requestRejection === 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-030 refuses a connection module that still exposes the 0.2.x authorizeConnect/requestRejection seams (generation mismatch)')
  }
  if (typeof fetchHandler.requestBodyMode !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-030 profile requires a requestBodyMode-aware connection handler')
  }
  if (connection.browserPeer === undefined || connection.authentication === undefined
    || typeof connection.authentication.register !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-030 profile requires a live connection.authentication registry (ConnectionAuthentication must be provided before HostConnectionService)')
  }
  const waterfall = (input.ctx as Context as unknown as WaterfallContext).waterfall
  if (typeof waterfall !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-030 profile requires a waterfall-capable carrier context')
  }

  // 0.3.0 keeps the owner-based register() shape (owner.get("webServer") with a
  // loud throw instead of the 0.2.x silent 405). Bind only this replacement
  // instance's registrations to the adapter's webServer-owning context — the
  // same carrier-binding fix as the 017/021 adapters.
  const service = connection as unknown as { register?: RegisterMethod }
  const originalRegister = service.register
  if (typeof originalRegister !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-030 connection lacks its RPC register seam')
  }
  service.register = function registerWithCarrier(_owner: unknown, channel: string, handler: unknown): unknown {
    const disposer = originalRegister.call(this, input.ctx, channel, handler)
    // 接管划界的动态面登记：dedicated RPC 通道前缀委托官方栅栏（0.2.x 等价）。
    officialPrefixSurfaces.add(channel)
    return () => {
      officialPrefixSurfaces.delete(channel)
      return typeof disposer === 'function' ? disposer() : disposer
    }
  }

  // Trusted-network credential provider：官方 authorize listener 的鉴权流 =
  // isTrustedRequest（栅栏）→ authentication.authenticate（凭据）。0.3.0 宿主
  // 上 cookie provider 属 authentication-token 插件（本插件的跳过对象）；
  // registry 无 provider 时恒 401。trusted provider 在 Replacement 启动时最先
  // 注册并直接返回 owner browserPeer（与官方浏览器半区同一对象；provider 契约
  // 返回 Peer | undefined，由 ConnectionAuthentication.authenticate 校验
  // `!peer.signal.aborted` 后包装 `{ peer }`），栅栏语义完全由官方 authorize
  // listener 与 service 自身的 isTrustedRequest 保持——Replacement 不复刻任何
  // 栅栏代码。
  connection.authentication.register({
    authenticate() {
      return connection.browserPeer
    },
  })

  // 官方 0.3.0 apply 的 /api route（auth:"required"，peer 由 webserver
  // authorize 管道传入 handler 第 3 参；waterfall 与 bridge 签名照抄）。
  const route: WebRoute030 = {
    kind: 'prefix',
    path: input.module.API_PATH,
    auth: 'required',
    handler: async (req, res, peer) => {
      if (peer === undefined || res.destroyed) return
      await waterfall.call(input.ctx, 'connection/request', req, res, () =>
        bridgeWithPeer(req, res, fetchHandler, peer, input.maxRequestBodyBytes))
    },
  }

  installTokenCleanupListener(input)
  installEntryUrlListener(input)

  return {
    connection: connection as unknown as HostRuntime['connection'],
    route: route as unknown as WebRoute,
    fetchHandler,
    adapterId: HOST_ADAPTER_ID,
  }
}

/**
 * `?token=` mount-preserving cleanup（复刻官方 authentication-token 的
 * webserver/request listener 形态，去掉身份半区）：根路径带 token 的请求以
 * 目录相对 303 `./` 清理（0.1.7 起 mount-preserving 语义），无 cookie 铸造、
 * 无 launch-token 校验——token 参数对 trusted-network 无意义，清理只为
 * 不把凭据残留在地址栏。非根路径/无 token 请求 `next()` 放行。
 */
function installTokenCleanupListener(input: HostAdapterInput): void {
  const carrier = input.ctx as unknown as {
    on?: (event: 'webserver/request', listener: (req: IncomingMessage, res: ServerResponse, next: () => Promise<void>) => Promise<void>) => unknown
  }
  if (typeof carrier.on !== 'function') return
  carrier.on('webserver/request', async (req, res, next) => {
    const facts = req as unknown as { socket?: { destroyed?: boolean } }
    if (facts.socket?.destroyed || res.destroyed) return
    let url: URL
    try {
      url = new URL(req.url ?? '/', 'http://dsh.invalid')
    } catch {
      await next()
      return
    }
    if (url.pathname !== '/' || !url.searchParams.has('token')) {
      await next()
      return
    }
    // 官方 authorizeIndex 的 mount-preserving 303（cache-control: no-store、
    // referrer-policy: no-referrer、location: ./）。
    res.writeHead(303, {
      'cache-control': 'no-store',
      'location': './',
      'referrer-policy': 'no-referrer',
    })
    res.end()
  })
}

/**
 * Entry URL contribution（复刻官方 authentication-token 的
 * webserver/entry-url listener，trusted 版无 token 附加）：0.3.0 的 web-app
 * 启动横幅 / default-browser handoff 走 `webserver/entry-url` 事件收集
 * `{label, url, open}` 表；本 listener 让 `dsh web` 在 trusted-network
 * 模式下始终贡献无 token 的可用入口 URL。
 */
function installEntryUrlListener(input: HostAdapterInput): void {
  const carrier = input.ctx as unknown as {
    on?: (event: 'webserver/entry-url', listener: (baseUrl: string, entries: { label: string, url: string, open: boolean }[]) => void) => unknown
  }
  if (typeof carrier.on !== 'function') return
  carrier.on('webserver/entry-url', (baseUrl, entries) => {
    entries.push({ label: 'dsh web', url: baseUrl, open: true })
  })
}
