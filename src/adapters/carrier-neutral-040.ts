import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Context } from '@deepseek-ai/cordis'
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver'
import { bridgeWithPeer } from '../bridge.js'
import type { HostAdapterInput, HostRuntime } from './types.js'
import type { FetchHandler } from '../bridge.js'

/**
 * Host implementation for the 0.4.0 carrier-neutral connection contract.
 *
 * 相对 carrier-neutral-030（0.3.0–0.3.x 代际）的官方差异，均来自 0.4.0-rc.1
 * 官方 apply / HostConnectionService 的逐行对照（docs/COMPATIBILITY.md §5.27
 * 审计）。替换面与 0.3.0 高度同构：connection 包 lib/index.js 全部差异仅
 * 6 行 Cordis 关联服务键迁移（`connection.authentication` →
 * `connection:authentication`，上游 cordiverse/cordis#383；0.4.0 起
 * `ConnectionAuthentication` 以 `super(ctx, "connection:authentication")`
 * 注册、HostConnectionService 构造器读 `ctx["connection:authentication"]`、
 * 官方 apply 的 inject 列表同键）加栅栏块的注释改写，
 * lib/client.browser.js / lib/client.node.js 字节一致，host-webserver /
 * host-frontend-static 代码零漂移（纯注释改写），authentication-token 的
 * 唯一代码差异是同款键迁移。构造器 `(ctx, trustedHosts)`、
 * webserver/authorize listener、/api route（auth:"required"、
 * `(req, res, peer)` handler）、waterfall bridge 调用、
 * ConnectionAuthentication registry、官方 web-app patch 的 connection 行
 * （inject:[webStartup]、trustedHosts: !!js ctx.webStartup.trustedHosts）
 * 全部逐字段未变。本 adapter 因此复刻 0.3.0 apply 全流程，仅新增一处
 * 代际 seam 守卫：`new ConnectionAuthentication(ctx)` 之后断言
 * `connection:authentication` 冒号键注册在位——0.3.0 模块注册的是旧点号键，
 * 在场即代际错配，确定性报错（绝不静默降级到错误代际的语义）。
 *
 * 代际 seam 守卫（fail loud 于 apply 前）：
 * - `ConnectionAuthentication` 导出 + `connection:authentication` 冒号键
 *   在位：0.4.0 特有面（0.3.0 模块注册点号键，冒号键缺席即报错）；
 * - `admit()`：0.1.7 起的准入 seam（0.4.0 延续）；
 * - `authorizeConnect`/`requestRejection` 方法缺席：0.2.1 模块两法俱在、
 *   0.3.0/0.4.0 模块两法俱无——在场即代际错配，确定性报错；
 * - `requestBodyMode`：0.1.5 起的 body-mode 感知 handler。
 */
export const HOST_ADAPTER_ID = 'carrier-neutral-040'

/** The 0.4.0 colon-form associated-service registry key (upstream cordis#383). */
export const CONNECTION_AUTHENTICATION_KEY_040 = 'connection:authentication'

/** Minimal structural view of the 0.4.0 `ConnectionAuthentication` registry service. */
interface ConnectionAuthenticationRegistry {
  register(provider: { authenticate(request: unknown): unknown }): unknown
}

/** Minimal structural view of the 0.4.0 HostConnectionService replacement face. */
interface RuntimeConnection040 {
  admit(request: unknown): { peer?: unknown } | { rejection: number }
  isTrustedRequest(request: unknown): boolean
  /** The owner-principal Peer every trusted-network admission shares. */
  readonly browserPeer: unknown
  /** The `connection:authentication` registry service read in the constructor. */
  readonly authentication: ConnectionAuthenticationRegistry
  createSharedFetchHandler(channel: string): FetchHandler
  /** 0.4.0 RPC channel registry: `owner.effect(() => owner.get("webServer")…)` seam. */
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

/** 0.4.0 webserver route shape（`auth` 字段 + `(req, res, peer)` handler；与 0.3.0 同形）。 */
interface WebRoute040 {
  kind: 'prefix'
  path: string
  auth: 'required'
  handler(req: IncomingMessage, res: ServerResponse, peer: unknown): Promise<void> | void
}

export function createCarrierNeutral040Runtime(input: HostAdapterInput): HostRuntime {
  const module040 = input.module as typeof input.module & {
    ConnectionAuthentication: new (ctx: Context) => unknown
  }
  // 代际守卫（顺序即失败信息可读性）：0.4.0 特有导出在、0.2.x 特有方法无。
  if (typeof module040.ConnectionAuthentication !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-040 profile requires the 0.4.0 ConnectionAuthentication export')
  }
  if (typeof module040.CONNECT_PATH === 'undefined') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-040 profile requires the 0.4.0 CONNECT_PATH constant export')
  }
  if (typeof input.ctx !== 'object' || input.ctx === null) {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-040 profile requires a plugin context')
  }

  // 0.5.2 登录面宿主栅栏接管（trusted-network 反代语义；0.4.0 webserver 的
  // auth 管道与 0.3.0 逐字段一致，接管划界语义原样延续——官方 connection 面
  // 委托、其余放行，精确等价 0.2.x 栅栏覆盖面）。
  const officialPrefixSurfaces = new Set<string>()
  let takeoverConnection: RuntimeConnection040 | undefined
  const carrier = input.ctx as unknown as {
    on?: (event: 'webserver/authorize', listener: (request: { url: URL }, policy: string) => unknown) => unknown
  }
  if (typeof carrier.on !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-040 profile requires an event-capable carrier context (webserver/authorize takeover)')
  }
  // 注册自证（0.5.3，可 grep）：journal 命中本行即证明接管 listener 已随本行
  // fiber 注册；缺失即热部署面/加载面问题，不在判定逻辑。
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

  // 官方 0.4.0 apply 第一步：provide `connection:authentication` registry。
  // Service 基类构造按 0.4.0 的冒号键注册（upstream cordis#383）。
  new module040.ConnectionAuthentication(input.ctx)
  // 代际键形态守卫（0.4.0 特有，A2 迁移面）：冒号键必须已注册。0.3.0 模块的
  // ConnectionAuthentication 以 `connection.authentication` 点号键注册——冒号键
  // 缺席即 0.3.0 模块被错误路由到本 adapter，fail loud（绝不静默跨代际）。
  const registryKeyLive = (input.ctx as unknown as Record<string, unknown>)[CONNECTION_AUTHENTICATION_KEY_040]
  if (registryKeyLive === undefined) {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-040 profile requires the 0.4.0 colon-form "connection:authentication" registry key (a dotted-key module means a 0.3.0 generation mismatch)')
  }
  const connection = new input.module.HostConnectionService(input.ctx, input.trustedHosts) as unknown as RuntimeConnection040
  takeoverConnection = connection
  const fetchHandler = connection.createSharedFetchHandler(input.module.API_PATH)
  if (typeof connection.admit !== 'function' || typeof connection.isTrustedRequest !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-040 profile requires the 0.1.7+ admit()/isTrustedRequest() connection seam')
  }
  const legacySeams = connection as unknown as Record<string, unknown>
  if (typeof legacySeams.authorizeConnect === 'function'
    || typeof legacySeams.requestRejection === 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-040 refuses a connection module that still exposes the 0.2.x authorizeConnect/requestRejection seams (generation mismatch)')
  }
  if (typeof fetchHandler.requestBodyMode !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-040 profile requires a requestBodyMode-aware connection handler')
  }
  if (connection.browserPeer === undefined || connection.authentication === undefined
    || typeof connection.authentication.register !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-040 profile requires a live connection:authentication registry (ConnectionAuthentication must be provided before HostConnectionService)')
  }
  const waterfall = (input.ctx as Context as unknown as WaterfallContext).waterfall
  if (typeof waterfall !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-040 profile requires a waterfall-capable carrier context')
  }

  // 0.4.0 keeps the owner-based register() shape (owner.get("webServer") with a
  // loud throw). Bind only this replacement instance's registrations to the
  // adapter's webServer-owning context — the same carrier-binding fix as the
  // 017/021/030 adapters.
  const service = connection as unknown as { register?: RegisterMethod }
  const originalRegister = service.register
  if (typeof originalRegister !== 'function') {
    throw new Error('@iasiv5/dsh-skip-browser-auth: carrier-neutral-040 connection lacks its RPC register seam')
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
  // isTrustedRequest（栅栏）→ authentication.authenticate（凭据）。0.4.0 宿主
  // 上 cookie provider 属 authentication-token 插件（本插件的跳过对象）；
  // registry 无 provider 时恒 401。trusted provider 在 Replacement 启动时最先
  // 注册并直接返回 owner browserPeer，栅栏语义完全由官方 authorize listener
  // 与 service 自身的 isTrustedRequest 保持——Replacement 不复刻任何栅栏代码。
  connection.authentication.register({
    authenticate() {
      return connection.browserPeer
    },
  })

  // 官方 0.4.0 apply 的 /api route（auth:"required"，peer 由 webserver
  // authorize 管道传入 handler 第 3 参；waterfall 与 bridge 签名照抄）。
  const route: WebRoute040 = {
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
 * webserver/request listener 形态，去掉身份半区）：与 030 同款——0.4.0 的
 * authentication-token 唯一代码差异是关联服务键迁移，listener 形态不变。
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
 * webserver/entry-url listener，trusted 版无 token 附加）。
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
