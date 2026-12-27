// 代际差异断言开关：按 profileId 收敛「这一代测什么」。值取自旧逐版本套件
// 实测（active-rc15 / active-rc17 / active-rc213 一线断言），机制依据：
// installBrowserGlobals 对所有 active profile 注入 PROFILE_GLOBAL=profile.id
// （src/index.ts:188-200），故四个代际的 indexMarker 断言均成立——v1 为新增
// 增强（旧 v1 块未断言）、v2 为既有迁移（旧 active-rc15:47 等已有）。
// token 清理位置（'/' vs './'）与 recovery global 不入本表：由 profile 的
// browserAuthSemantics / requiresRecoveryGlobal 派生（单一事实源）。
export const GENERATION_CHECKLISTS = {
  'legacy-web-v1': {
    indexMarker: /legacy-web-v1/,
    trustedRowId: 'trusted-connection',
    service: 'webRuntime',
    waterfall: false,
    rpcPeer: false,
    fetchPeer: false,
    connectRoute: false,
  },
  'carrier-neutral-v2': {
    indexMarker: /carrier-neutral-v2/,
    trustedRowId: 'trusted-connection',
    service: 'webRuntime',
    waterfall: false,
    rpcPeer: false,
    fetchPeer: false,
    connectRoute: false,
  },
  'carrier-neutral-v3': {
    indexMarker: /carrier-neutral-v3/,
    trustedRowId: 'trusted-connection',
    service: 'webRuntime',
    waterfall: true,
    rpcPeer: true,
    fetchPeer: false,
    connectRoute: false,
  },
  'carrier-neutral-v4': {
    indexMarker: /carrier-neutral-v4/,
    trustedRowId: 'trusted-connection-021',
    service: 'webStartup',
    waterfall: true,
    rpcPeer: true,
    fetchPeer: true,
    connectRoute: true,
  },
  'carrier-neutral-v5': {
    // 0.3.0：/connect 与 authorizeIndex 已随 BrowserAuth 迁出到
    // authentication-token 插件（Replacement 的跳过对象）⇒ connectRoute=false；
    // 鉴权改走 webserver auth 管道（authorize bail 事件 + trusted provider），
    // waterfall/peer/fetch 面与 v4 同构（§5.19/§5.20）。
    indexMarker: /carrier-neutral-v5/,
    trustedRowId: 'trusted-connection-030',
    service: 'webStartup',
    waterfall: true,
    rpcPeer: true,
    fetchPeer: true,
    connectRoute: false,
  },
  'carrier-neutral-v6': {
    // 0.4.0：替换面与 v5 逐字段同构（§5.27——唯一实质差异是 cordis 关联服务键
    // 冒号迁移，落在被替换包内代码，组合级行为面不变）；/connect 仍迁出
    // （connectRoute=false）、无 recovery global、行 id 升为 trusted-connection-040。
    // 宿主捆绑 cordis 4.3.0 / loader 1.3.0 / include 1.3.0，组合按别名双轨切换
    // （helpers/rc40-cordis.mjs）。
    indexMarker: /carrier-neutral-v6/,
    trustedRowId: 'trusted-connection-040',
    service: 'webStartup',
    waterfall: true,
    rpcPeer: true,
    fetchPeer: true,
    connectRoute: false,
  },
}
