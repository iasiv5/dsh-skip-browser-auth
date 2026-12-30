# 更新日志

本文件格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循语义化版本。
逐版列出面向使用者的变更及当时兼容的 DSH 版本对；白名单之外的版本对插件**自动休眠**，官方行为分毫不变
（详见 [README · 兼容版本与 profile](./README.md#兼容版本与-profile)）。

## [0.6.1] - 2026-12-30

- 新增 DSH `0.4.0-rc.2` 支持：`npm run audit-candidate` 机械判级 REPUBLISH-WITH-REVIEW（退出码 0），按快速通道收编为 `carrier-neutral-v6` 第二个 pair——`dsh-client-connection`、`dsh-host-webserver`、`dsh-scope`、`dsh-host-frontend-static`、`dsh-app-boot`、`dsh-web-app` 六包仅 package.json/README/docs 差异（`dsh-client-connection` `lib/index.js`/`lib/client.browser.js`/`lib/client.node.js` 逐字节一致），`dsh-invariants` 两侧未发布延续，`@deepseek-ai/dsh` runtime 本体代码差异 0 个文件（唯一新增为 `docs/upgrade-guide/v0.4.0-rc.2/new-text-file-permissions/` 升级指南文档），替换面零代码漂移，见 docs/COMPATIBILITY.md §5.28
- 测试：登记表追加 `*-rc402` 真实 npm fixture 别名；`active-generations` / `npm-flat-generations` 循环套件自动扩展到 0.4.0-rc.2（full active checklist + `/connect` 无交换端点 + 无 recovery global + 同代际跨 patch 混合双向 dormant + 宿主同版本 cordis 4.3.0 组合）
- 实机验证：本轮完成 tarball 逐字节审计级 + 真实 npm fixture 组合测试级；宿主 0.4.0-rc.2 实机 active checklist 待宿主升级轮补做后回填 §5.28 与 dsh-m verified（022 纪律：verified 未经实测不填）
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4`、`0.3.0-rc.5`、`0.4.0-rc.1`、`0.4.0-rc.2`

## [0.6.0] - 2026-12-27

- 新增 DSH `0.4.0-rc.1` 支持：`npm run audit-candidate` 机械判级 CONTRACT-CHANGED（阻断块人工定性：runtime 差异为 chunk 重命名 + v0.4.0-alpha 线 upgrade-guide 资产，loader seam `resolveSync` 逐行一致），按 §5.2 新增第六代 `carrier-neutral-v6`（host adapter `carrier-neutral-040`、client variant `rc40`）——替换面唯一实质差异是 Cordis 关联服务键迁移（`connection.authentication` → `connection:authentication`，上游 cordis#383）：`ConnectionAuthentication` 注册、`HostConnectionService` 构造器读取与官方 apply inject 同键迁移，构造器 `(ctx, trustedHosts)`、`webserver/authorize` listener、`auth:"required"` `/api` route、waterfall bridge、官方 web-app patch connection 行（`inject:[webStartup]`）逐字段未变；client bundle（`lib/client.browser.js`）与 0.3.0-rc.1 字节一致、webserver/frontend-static 代码零漂移、authentication-token 仅同款键迁移，见 docs/COMPATIBILITY.md §5.27
- adapter：`carrier-neutral-040` 复刻 030 全流程（栅栏接管划界、trusted-network provider、owner 形 register 绑定、token 清理与 entry-url listener），新增冒号键形态代际守卫——`new ConnectionAuthentication(ctx)` 后断言 `ctx["connection:authentication"]` 在位，0.3.0 模块误路由 fail loud；bundle patch 第四行 `trusted-connection-040`（行绑定仅 v6，四行互斥），官方 `authentication-token` 行禁用绑定扩为 v5∪v6；激活幂等守卫扩至 v6（0.4.0 宿主 cordis 4.3.0 的 root 级 provide 语义与 4.2.0 同）
- 测试：登记表追加 `*-rc401` 真实 npm fixture 别名；`active-generations` / `npm-flat-generations` 循环套件自动扩展到 0.4.0-rc.1（full active checklist + `/connect` 无交换端点 + 无 recovery global + 跨代际混合双向 dormant）；v6 组合经 `helpers/rc40-cordis.mjs` 切换宿主同版本 cordis 4.3.0 三件套
- 实机验证：本轮完成源码审计级 + 真实 npm fixture 组合测试级；宿主 0.4.0-rc.1 实机 active checklist 待宿主升级轮补做后回填 §5.27 与 dsh-m verified（022 纪律：verified 未经实测不填）
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4`、`0.3.0-rc.5`、`0.4.0-rc.1`

## [0.5.7] - 2026-12-24

- 新增 DSH `0.3.0-rc.5` 支持：`npm run audit-candidate` 机械判级 RE-PUBLISH（退出码 0），按快速通道收编为 `carrier-neutral-v5` 第五个 pair——8 个锚点包（基准 0.3.0-rc.4）差异全部落在 package.json/README/docs（`dsh-invariants` 两侧均未发布延续），替换面零代码漂移；上游源码比对（`dsh-v0.3.0-rc.4...rc.5` 共 7 commits，改动面 ui-tool/webworker-runtime 测试 fixture/e2e 测试）与本插件替换面挂点零交集，见 docs/COMPATIBILITY.md §5.26
- 测试：登记表追加 `*-rc305` 真实 npm fixture 别名；`active-generations` / `npm-flat-generations` 循环套件自动扩展到 0.3.0-rc.5（full active checklist + `/connect` 无交换端点 + 无 recovery global + 同代际跨 patch 混合双向 dormant）
- 实机验证：本轮完成源码审计级 + 真实 npm fixture 组合测试级；宿主 0.3.0-rc.5 实机 active checklist 待宿主升级轮补做后回填 §5.26 与 dsh-m verified（022 纪律：verified 未经实测不填）
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4`、`0.3.0-rc.5`

## [0.5.6] - 2026-12-18

- 新增 DSH `0.3.0-rc.4` 支持：`npm run audit-candidate` 机械判级 RE-PUBLISH（退出码 0），按快速通道收编为 `carrier-neutral-v5` 第四个 pair——8 个锚点包（基准 0.3.0-rc.3）差异全部落在 package.json/README/docs（`dsh-invariants` 两侧均未发布延续），替换面零代码漂移；随包 upgrade-guide 无 v0.3.0-rc.4 目录（docs 滞后一版发布形态，与 RE-PUBLISH 判级互证），见 docs/COMPATIBILITY.md §5.25
- 测试：登记表追加 `*-rc304` 真实 npm fixture 别名；`active-generations` / `npm-flat-generations` 循环套件自动扩展到 0.3.0-rc.4（full active checklist + `/connect` 无交换端点 + 无 recovery global + 同代际跨 patch 混合双向 dormant）
- 实机验证：源码审计级 + 真实 npm fixture 组合测试级 + 宿主 0.3.0-rc.4 实机 active checklist（2026-12-18 升级轮全过，横幅恰 1、无 token `GET /` 200、`/connect` 404、登录链通），已回填 §5.25；dsh-m verified 回填随 docs commit 办理
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4`

## [0.5.5] - 2026-12-16

- 新增 DSH `0.3.0-rc.3` 支持：`npm run audit-candidate` 机械判级 CONTRACT-CHANGED（退出码 3），逐文件人工定性后按 §5.23 先例收编为 `carrier-neutral-v5` 第三个 pair——替换面零漂移：runtime `lib/`/`src/` 零 diff（17 处差异全为 docs/图片/新增 upgrade-guide 文档资产），`dsh-client-connection` `lib/`（含 rc30 构建锚 `client.browser.js`）逐字节一致，webserver/scope/frontend-static/app-boot 仅清单 bump，web-app 唯一代码差异为 `presets/chat.patch.yml` 追加 `optional-working-directory-context` 与 `tool-registry-native` 两行 preset（chat 预设工具收窄至 `web_search`/`web_fetch` 并省略 cwd 提示的文档补录）、connection 行逐字段一致，见 docs/COMPATIBILITY.md §5.24
- 测试：登记表追加 `*-rc303` 真实 npm fixture 别名；`active-generations` / `npm-flat-generations` 循环套件自动扩展到 0.3.0-rc.3（full active checklist + `/connect` 无交换端点 + 无 recovery global + 同代际跨 patch 混合双向 dormant）
- 实机验证：源码审计级 + 真实 npm fixture 组合测试级 + 宿主 0.3.0-rc.3 实机 active checklist（2026-12-16 升级轮全过，横幅恰 1、无 token `GET /` 200、`/connect` 404、登录链通），已回填 §5.24；dsh-m verified 回填随 docs commit 办理
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`

## [0.5.4] - 2026-12-14

- 新增 DSH `0.3.0-rc.2` 支持：`npm run audit-candidate` 机械判级 CONTRACT-CHANGED（退出码 3），逐文件人工定性后按 §5.14/§5.15 先例收编为 `carrier-neutral-v5` 第二个 pair——替换面零漂移：`dsh-client-connection` `lib/`（含 rc30 构建锚 `client.browser.js`）逐字节一致，webserver/scope/frontend-static 仅清单 bump，web-app 主 patch 逐字节一致且 connection 行逐字段一致，runtime `lib/`/`src/` 零 diff。机械阻断全部非替换面：app-boot 内联 yaml dist 换 npm `yaml` import（`parseEntryYaml` 与 `!!js` customTags 逐行同构，patch 读取链锚点计数全等）+ 新增 `migrate-cua`（仅显式选装过退役 `dsh-cua-bundle` 的 profile 触发，默认早退）；web-app 新增 `cua.patch.yml`（computer-use preset，无 connection 行）与 cua 可选依赖；runtime 仅 docs 目录演进（persistence-schema 元数据 + computer-use 文档树），见 docs/COMPATIBILITY.md §5.23
- 测试：登记表追加 `*-rc302` 真实 npm fixture 别名；`active-generations` / `npm-flat-generations` 循环套件自动扩展到 0.3.0-rc.2（full active checklist + `/connect` 无交换端点 + 无 recovery global + 同代际跨 patch 混合双向 dormant）
- 实机验证：本轮完成源码审计级 + 真实 npm fixture 组合测试级；宿主 0.3.0-rc.2 实机 active checklist 待宿主升级轮补做后回填 §5.23 与 dsh-m verified（022 纪律：verified 未经实测不填）
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`

## [0.5.3] - 2026-12-14

- 诊断增强（0.5.2 接管面实机未生效的定位工具）：接管 listener 新增两条单次可 grep 自证日志——注册时 `login-fence takeover listener registered (api=/api, trustedHosts=N, rpcChannels=0)`（journal 缺此行 = 热部署面/加载面问题——实机跑的 lib 非本版、行未激活或 listener 注册被拦，而非判定逻辑）与首次放行时 `login-fence takeover admitted first non-connection request for <path>`（缺此行而注册行在 = 请求被委托分支拦截，对照委托条件排查）。2026-12-14 0.5.2 实机热部署后登录面仍 403 forbidden 而组合测试全绿——代码侧已核尽 cordis bail 可达域（全局单表 + isolate filter 恒真）、`internal/listener` 注册拦截（无宿主监听者）、fiber 生命周期（官方/接管 listener 同 fiber 同生死）、双通道守卫交错（check-and-set 同步段原子）与 dsh-auth 0.2.3 路由形态（`webServer.register` 直注、无 auth 字段、不经 connection.register——不进官方面集合），剩余差异只能实机侧自证分辨；本轮无判定逻辑变更
- 兼容 DSH：（不变）`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`、`0.3.0-rc.1`

## [0.5.2] - 2026-12-14

- 修复 v5（DSH `0.3.0-rc.1`）登录面被宿主栅栏拦死（0.5.1 实机核对清单④未过项）：0.5.1 装机后注册冲突清零、横幅恰 1，但未认证 `POST /auth/login` 经反代链路仍 403（响应体裸文本 `forbidden`）且 dsh-auth 无 denied 日志——请求未达 handler。根因（上游 0.3.0 源码逐行对照）：webserver 0.3.0 给每个 route 新增 `auth` 管道（0.2.x 无此管道，`/auth/login` 等插件路由不吃宿主栅栏、直达 handler，由 dsh-auth handler 自查 origin/csrf 兜底——即 0.2.x 时代同链路可正常登录的形态）；官方 `HostConnectionService` 构造器注册的 `webserver/authorize` listener（该管道唯一 listener）对反代透传的外部 authority（Origin/Host 为部署域名而 `trustedHosts` 只含裸 IP）判 fence deny 403（webserver 对 deny 应答裸文本 `forbidden`；fence 本体 0.2.1↔0.3.0 逐字节同构，差异纯在管道覆盖面扩大）。修复：v5 adapter 在官方 listener 之前注册前置 `webserver/authorize` listener（cordis bail 按注册序、返回 undefined 让 bail 继续到官方 listener）——connection `/api` 面返回 undefined 委托官方 fence + trusted provider（该面 0.1.x–0.2.x 起就有栅栏，语义连续）；其余路由（`/auth/login` 等插件路由）按 trusted-network 语义放行并携带 owner `browserPeer`（过 webserver required-policy 的 live-peer 校验）——与 0.2.x 等价：登录面无宿主栅栏、handler 自查兜底。`policy:'deny'` 路由在 bail 之前由 webserver 直接拒绝，不触及。desktop 休眠路径早于 listener 注册返回，desktop 零影响
- 安全语义注：接管面（非 `/api` 路由）不再有宿主 DNS-rebinding/跨站栅栏——这是 0.2.x 时代该面的既有形态（宿主结构使然），信任边界与横幅原话「does not verify any upstream proxy」一致；`/api` 面官方栅栏保持（透传部署下若 `/api` RPC 亦 403，属部署正道问题：反代两头固定式改写或宿主 `--trusted-host` 声明部署域名，见 know-how 057 姿势——该面不在本插件接管范围）
- 测试：新增登录面组合测试（`v5-login-fence`：透传形态 B（Host loopback + Origin 部署域名）与形态 C（Host/Origin 全透传）POST `/auth/login` 到达 handler、跨站登录 POST 同放行（0.2.x 等价）、`/api` 面官方 fence 保持；修复前红——403 forbidden 与实机逐字同源）
- 兼容 DSH：（不变）`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`、`0.3.0-rc.1`

## [0.5.1] - 2026-12-14

- 修复 v5（DSH `0.3.0-rc.1`）实机暴露的 `connection.authentication` 重复注册崩溃（apply 层激活幂等守卫）：实机 journal（2026-12-14 10:26，Host A 0.3.0-rc.1 + 0.5.0）`trusted-connection-030 (@iasiv5/dsh-skip-browser-auth): Error: service "connection.authentication" has been registered at <@iasiv5/dsh-skip-browser-auth>`——宿主捆绑的 cordis 4.2.0 的 Service provide store 以 root 级 isolate key 索引（`Context.root` = `Symbol.for('cordis.root')`，全应用共享），同 root 内同名服务第二次 provide（无论哪个 fiber）直接 throw；0.3.0 宿主存在第二加载通道对同一 host 入口重复 apply（journal 10:26:16 先有一次成功 apply 打出横幅、10:26:19 `trusted-connection-030` 行撞墙以 did-not-activate 收场），v5 adapter 无条件在 apply 首步 provide 该服务（官方 0.3.0 apply 第一步的复刻）因此必撞。守卫形态：`carrier-neutral-030` 代际 apply 在同步段做 check-and-set（root 级 WeakSet，先于首个 await，消除双 apply 交错竞态），同 root 已有激活态时零副作用跳过（固定通知可 grep、横幅不重复、路由与 trusted provider 由第一通道维持）；fiber dispose 经 effect 清键，行停用后重启可正常再激活；激活中途抛错回滚守卫键。对外行为语义不变（BrowserAuth skipped 横幅 + 无 token GET 200 + trusted provider 就位）。早期代际不扩守卫：legacy/carrier-neutral(-017/-021) 的 adapter 不 provide `connection.authentication`（0.2.1 的 `HostConnectionService` 虽也 provide `connection`，0.2.x 宿主无实机第二加载通道，按范围裁决不扩大，记录在 §5.21）
- manifest 收编：patch 末行新增官方 `authentication-token` 行禁用（id/name 照抄官方 0.3.0 web-app patch，`disabled` 复用 `trusted-connection-030` 行绑定表达式原样）——Replacement 激活 ⇔ 官方 BrowserAuth provider（cookie/launch-token）行禁用，trusted-network provider 成唯一凭据权威；Replacement 休眠（desktop、版本漂移、官方 connection 行未禁/名字漂移）⇔ 官方行保持 enabled，官方链完整（fail-closed，激活/禁用严格同态）。核销 0.5.0 的「遗留观察：patch 保持两行结构、未禁用官方 authentication-token 行」。0.3.0 以下宿主无该行，组合期 warn `patch: entry "authentication-token" not found` 整条跳过（已知 no-op，不炸启动）；取代协调者 2026-12-14 在 profile 补丁层的临时手写条目（`- id: authentication-token` + `disabled: true`，装机 0.5.1 后该手写条目可移除）
- 测试：新增注册幂等组合测试（`v5-duplicate-activation`：「patch 行 + 第二通道行」双路径加载复刻 journal 冲突，修复前红——冲突文本与实机逐字一致；修复后绿——横幅恰 1、抑制通知恰 1、冲突零命中、未认证 dedicated RPC 200 可达 handler）与官方行门控组合测试（`v5-authentication-token-gate`：激活禁用、desktop 恢复、版本漂移恢复三场景端到端）；patch 结构断言扩展第三行（2→3 行 + row3 表达式与各代际求值方向）；cordis 4.2.0 provide 语义探针（同 root 双 fiber provide 必 throw）在案
- 兼容 DSH：（不变）`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`、`0.3.0-rc.1`

## [0.5.0] - 2026-12-13

- 新增 DSH `0.3.0-rc.1` 支持：`npm run audit-candidate` 机械判级 **CONTRACT-CHANGED**（第三次实质契约演进，与 0.2.1-rc.1 同形态）——按 §5.2 新增第五个代际 `carrier-neutral-v5`（host adapter `carrier-neutral-030`、client variant `rc30`、patch 第三行 `trusted-connection-030`）。核心漂移面：BrowserAuth 整体迁出至 `@deepseek-ai/dsh-host-authentication-token`（官方 patch 在 connection 行后新增 authentication-token 行），`HostConnectionService` 构造器收窄为 `(ctx, trustedHosts)`，认证改走 `connection.authentication` registry 服务 + `webserver/authorize` bail 事件；webserver route 新增 `auth` 字段（缺省 required）且 handler 增 `peer` 第三参；frontend-static 删 `authorizeIndex` 改 `registerFallback` auth 函数；client bundle 改 minified 且移除 `__DSH_CONNECTION_RECOVERY__` global（recovery 改走宿主同步 volatile config，本代际 `requiresRecoveryGlobal=false`）。cordis 4.2.0 / loader 1.2.0 / include 1.2.0 审计五项逐字零漂移：gate 表达式与 `engines.dsh` 地板不变。replacement 的 trusted-network 语义化为 registry provider（恒 admit owner browserPeer，栅栏与官方 authorize listener 共同保持）；`/connect` 路由不复刻（launch-token 交换通道随身份层消失，属设计内跳过对象）
- 测试：登记表追加 `*-rc301` 真实 npm fixture 别名（cordis/loader/include 别名双轨：rc301 组合用宿主捆绑的 4.2.0/1.2.0/1.2.0，旧代际保持 4.0.4 零波及）；`active-generations` / `npm-flat-generations` 循环套件扩展到 0.3.0-rc.1。`npm test`：533 run, 532 pass, 0 fail, 1 skip；typecheck clean
- 实机验证：本轮完成源码审计级 + 真实 npm fixture 组合测试级；宿主 0.3.0-rc.1 实机 active checklist 待宿主升级轮补做后回填 §5.20 与 dsh-m verified（022/008 §3 纪律：verified 未经实测不填）
- 遗留观察：patch 保持两行结构、未禁用官方 authentication-token 行；实机如观察到 `webserver/entry-url` 重复输出或 `/connect` 残留，后续轮评估对 v5 追加禁用行
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`、`0.3.0-rc.1`

## [0.4.12] - 2026-11-19

- 新增 DSH `0.2.2-rc.5` 支持：`npm run audit-candidate` 机械判级 **REPUBLISH-WITH-REVIEW**（退出码 0）——八个锚点包中 `dsh-invariants` 两侧未发布，其余七个包的代码与 web-app 官方 patch 逐字节一致（仅 package.json/README/docs 差异）；runtime 代码差异 0 个文件（Desktop CLI/types 白名单），唯一非清单差异为新增的网页搜索提供方默认值说明文档（`web.searchProvider` 不再固定 `deepseek-search-api`、改为按模型提供方路由自动选择，属组合默认值面，不触 connection/BrowserAuth 替换面）；人工复核后按 §5.1 作为第十个 pair 并入 `carrier-neutral-v4`（docs/COMPATIBILITY.md §5.18），未新增 adapter/client variant（rc21 继续锚定 0.2.1-rc.1）
- 测试：登记表追加 `*-rc225` 真实 npm fixture 别名，`active-generations` / `npm-flat-generations` 循环套件自动扩展到 0.2.2-rc.5（full active checklist + `/connect` 302/400/403 + 同代际跨 patch 混合双向 dormant）；组合套件直接运行真实 0.2.2-rc.5 包
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`

## [0.4.11] - 2026-11-18

- 新增 DSH `0.2.2-rc.4` 支持：`npm run audit-candidate` 机械判级 **REPUBLISH-WITH-REVIEW**（退出码 0）——八个锚点包中 `dsh-invariants` 两侧未发布，其余七个包的代码与 web-app 官方 patch 逐字节一致（仅 package.json/README/docs 差异）；runtime 唯一非清单差异为新增的流式拒答错误码说明文档（`MALFORMED_RESPONSE` → `CONTENT_REFUSED`，属 LLM 错误分类面，不触 connection/BrowserAuth 替换面）；人工复核后按 §5.1 作为第九个 pair 并入 `carrier-neutral-v4`（docs/COMPATIBILITY.md §5.17），未新增 adapter/client variant（rc21 继续锚定 0.2.1-rc.1）
- 测试：登记表追加 `*-rc224` 真实 npm fixture 别名，`active-generations` / `npm-flat-generations` 循环套件自动扩展到 0.2.2-rc.4（full active checklist + `/connect` 302/400/403 + 同代际跨 patch 混合双向 dormant）；组合套件直接运行真实 0.2.2-rc.4 包
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`

## [0.4.10] - 2026-11-13

- 新增 DSH `0.2.2-rc.3` 支持：`npm run audit-candidate` 机械判级 **RE-PUBLISH**（退出码 0，§5.13 以来最干净的一轮）——八个锚点包全部仅 package.json/README/docs 差异（`dsh-invariants` 该线两侧持续停更），web-app patch 连续第三轮零 diff、connection 行逐字段一致；按 §5.1 作为第八个 pair 并入 `carrier-neutral-v4`（docs/COMPATIBILITY.md §5.16），未新增 adapter/client variant（rc21 继续锚定 0.2.1-rc.1）
- 测试：登记表追加 `*-rc223` 真实 npm fixture 别名，`active-generations` / `npm-flat-generations` 循环套件自动扩展到 0.2.2-rc.3（full active checklist + `/connect` 302/400/403 + 同代际跨 patch 混合双向 dormant）；组合套件直接运行真实 0.2.2-rc.3 包
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`

## [0.4.9] - 2026-11-12

- 新增 DSH `0.2.2-rc.2` 支持：`npm run audit-candidate` 机械初判 CONTRACT-CHANGED——本轮阻断项全部为打包层（rc.2 起锚点包 tarball 随附 `src/` 与 sourcemap、`client.browser.js` 与 runtime `bin.js` 改为压缩单行重打包、runtime tarball 新增随附 `docs/` 文档树）——打包层审计定性替换面未变：connection `lib/index.js` 与 `lib/client.node.js` 逐字节一致，压缩版 `client.browser.js` 在 vm 中实例化后的 connection handle 与 rc.1 逐键等价（导出面、`inject`、ModuleLoader id、`__DSH_TRANSPORT__`/`__DSH_CONNECTION_RECOVERY__` 消费一致；multipart 二进制解析 rc.1 已有），client types 逐字节一致，官方 patch connection 行逐字段一致，app-boot 差异为 wsl 平台准入 + `.env` 端点名（REVIEW 类；`compatibility-preflight` rc.1 已有），runtime 为 `userAgentProfile` 标记 + 内容变化 chunk 改名（loader seam `resolveSync` 用法 4/4 逐行一致）；按 §5.1 作为第七个 pair 并入 `carrier-neutral-v4`（docs/COMPATIBILITY.md §5.15），未新增 adapter/client variant（rc21 继续锚定 0.2.1-rc.1）
- 测试：登记表追加 `*-rc222` 真实 npm fixture 别名，`active-generations` / `npm-flat-generations` 循环套件自动扩展到 0.2.2-rc.2（full active checklist + `/connect` 302/400/403 + 同代际跨 patch 混合双向 dormant）；组合套件直接运行真实 0.2.2-rc.2 包
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`

## [0.4.8] - 2026-11-04

- 新增 DSH `0.2.2-rc.1` 支持：`npm run audit-candidate` 机械初判 CONTRACT-CHANGED（新 0.2.2 minor 线首轮，非 rc.N 顺延）——逐维 tarball 审计定性为替换面未变：connection `lib/index.js` 与 `lib/client.browser.js` 逐字节一致（client 类型仅新增可选 `resolveAsset?`）、官方 patch connection 行逐字段一致，其余差异均为非替换面演进（webserver resource 路由为并行新增路径；frontend-static 的 authorizeIndex shim 逐字模拟 node res 语义 + 新读官方 `browserPeer`，替换服务即官方类实例化天然暴露；app-boot `dsh.bundle.platforms` 可选缺省放行；runtime 为 chunk 改名 + import 重排）；按 §5.1 作为第六个 pair 并入 `carrier-neutral-v4`（docs/COMPATIBILITY.md §5.14），未新增 adapter/client variant（rc21 继续锚定 0.2.1-rc.1）
- 测试：登记表追加 `*-rc221` 真实 npm fixture 别名，`active-generations` / `npm-flat-generations` 循环套件自动扩展到 0.2.2-rc.1（full active checklist + `/connect` 302/400/403 + 同代际跨 minor 混合 dormant）；组合套件直接运行真实 0.2.2-rc.1 webserver/frontend-static，两项新消费面（shim 兼容、browserPeer）由实证覆盖
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`

## [0.4.7] - 2026-10-30

- 新增 DSH `0.2.1-rc.5` 支持：`npm run audit-candidate` 审计为契约面等价重发布（**RE-PUBLISH**）——八个锚点包全部仅 manifest bump（invariants 持续停更），web-app patch 连续第二轮 **零 diff**，connection 行逐字段一致；按 §5.1 作为第五个 pair 并入 `carrier-neutral-v4`（docs/COMPATIBILITY.md §5.13），未新增 adapter/client variant（rc21 继续锚定 0.2.1-rc.1）
- 测试：登记表追加 `*-rc215` 真实 npm fixture 别名，`active-generations` / `npm-flat-generations` 循环套件自动扩展到 rc.5（full active checklist + `/connect` 302/400/403 + 同代际跨 patch 混合 dormant）
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`

## [0.4.6] - 2026-10-28

- 新增 DSH `0.2.1-rc.4` 支持：`npm run audit-candidate` 审计为契约面等价重发布（**RE-PUBLISH**）——0.2.1 线至今最干净的一轮，八个锚点包全部仅 manifest bump（首个 web-app patch **零 diff** 的收编轮，无任何 ADDED 行），connection 行逐字段一致；按 §5.1 作为第四个 pair 并入 `carrier-neutral-v4`（docs/COMPATIBILITY.md §5.12），未新增 adapter/client variant（rc21 继续锚定 0.2.1-rc.1）
- 测试：登记表追加 `*-rc214` 真实 npm fixture 别名，`active-generations` / `npm-flat-generations` 循环套件自动扩展到 rc.4（full active checklist + `/connect` 302/400/403 + 同代际跨 patch 混合 dormant）
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`

## [0.4.4] - 2026-10-25

- 测试与文档打磨（**无产品变更，白名单与运行行为不变**）：G2 实施评审三条计划外建议落地——① COMPATIBILITY §6 已通过清单纳入 docs-sync 版本存在性守卫（收编新版本时第六处文档位漏改必红；§6 代际句同步精确到完整版本串）；② active-generations 循环补 evil-host 走 dedicated RPC 路径的 403 断言（旧 active-rc15 独有形态回收，栅栏先于通道分发）；③ 实施计划 ≈289 预期行补勘误注；新增 `docs/BACKLOG.md` 承载评审建议的落盘与核销
- 兼容 DSH：（不变）`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`

## [0.4.3] - 2026-10-25

- 测试层表驱动化（**无产品变更，白名单与运行行为不变**）：新增 fixture 登记表 `tests/fixtures/registry.mjs`（版本↔别名三件唯一事实源 + 双向完备守卫 `tests/structure.test.mjs`），9 份 `active-rc*.test.mjs` 与 3 份 `npm-flat*.test.mjs` 逐版本拷贝合并为 `active-generations` / `npm-flat-generations` 循环套件；gate / audit-candidate / manifest / docs-sync 的手写版本字面量全部改为从 `COMPATIBILITY_PROFILES`/登记表派生，gate 混合负例升级为全 N×N（90 对，标题含两版本串）
- 三个 fixture 安装脚本合一为 `npm run test:fixtures`（登记表驱动、单次全量安装）；republish 收编触点从 15 文件压缩为 `src/compatibility.ts` + registry **两处代码改动**（docs/COMPATIBILITY.md §5.0 已改写）；`package.json` description 紧凑记法与 README 代际分组由 docs-sync 强制同步
- 兼容 DSH：（不变）`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`

## [0.4.2] - 2026-10-24

- 新增 DSH `0.2.1-rc.3` 支持：`npm run audit-candidate` 审计为契约面等价重发布（REPUBLISH-WITH-REVIEW）——connection/webserver/scope/frontend-static/app-boot/runtime 全部仅 manifest bump，web-app patch 仅新增非 connection 行（`entry-customization`），**connection 行逐字段一致**、`presets/` 逐字节一致；按 §5.1 作为第三个 pair 并入 `carrier-neutral-v4`（docs/COMPATIBILITY.md §5.11），未新增 adapter/client variant（rc21 继续锚定 0.2.1-rc.1）
- 测试：真实 0.2.1-rc.3 npm fixture 组合套件（full active checklist + `/connect` 302/400/403 + 同代际跨 patch 混合双向 dormant）+ npm flat 回退用例 + gate/manifest 断言
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`

## [0.4.1] - 2026-10-17

- 新增 DSH `0.2.1-rc.2` 支持：`npm run audit-candidate` 审计为契约面等价重发布（REPUBLISH-WITH-REVIEW）——connection/webserver/scope/frontend-static/app-boot/runtime 全部仅 manifest bump（本轮回零代码 diff），web-app patch 仅新增非 connection 行（`ui-deepseek-model-label-1017`），**connection 行逐字段一致**；按 §5.1 作为第二个 pair 并入 `carrier-neutral-v4`（docs/COMPATIBILITY.md §5.10），未新增 adapter/client variant
- 测试：真实 0.2.1-rc.2 npm fixture 组合套件（full active checklist + `/connect` 302/400/403 + 同代际跨 patch 混合双向 dormant）+ npm flat 回退用例 + gate/patch/manifest 断言
- 审计脚本 `audit-candidate.mjs` 新增 missing-in-base / missing-both-sides 定级：白名单基准本身也可能停更（实证：以 0.2.1-rc.1 为基准时 invariants 两侧均无 0.2.1 线版本）——两侧均缺不构成差异、不降级判级
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`

## [0.4.0] - 2026-10-17

- **新增 DSH `0.2.1-rc.1` 支持（新代际 `carrier-neutral-v4`，非白名单追加）**：`npm run audit-candidate` 契约审计定谳 0.2.1 为真实契约变化（CONTRACT-CHANGED，docs/COMPATIBILITY.md §5.8），按 §5.2 立项实现新代际——新 host adapter `carrier-neutral-021`（`admit()` → 瀑布 → `admission.peer` 透传 bridge + 新 `/connect` 交换通道 + 代际 seam 守卫）、新 `rc21` client variant（锚定 0.2.1 官方 browser 入口 `lib/client.browser.js`）、bundle patch 双行代际拆分（`trusted-connection` 服务 ≤0.2.0 / `trusted-connection-021` 服务 0.2.1+，webRuntime/webStartup 互斥绑定，逐字对齐官方 patch connection 行的同款迁移）、trusted-auth 四方法 stub（新增 `authorizeConnect` 交换：interactions 校验逐字对齐 + 官方成功重定向形态，无身份 cookie）
- §5.8 审计证据要点：connection `OperatorPeer`→`Peer`（peer 台账/principal）重构、bridge 签名新增 `admission.peer`、client bundle 拆分 browser/node、官方 patch `webRuntime`→`webStartup`、scope 剥离 invariants（该包 0.2.1 线停发）；`HostConnectionService` 构造器签名未变
- 测试：真实 0.2.1-rc.1 npm fixture 组合全套（full active checklist、`/connect` 302/400/403、跨代际混合双向 dormant、行代际分区）+ npm flat 回退用例 + gate/patch 结构断言；全量 177 跑 176 过 0 败 1 skip
- **实机 active checklist 待宿主升级 0.2.1 后按 DESIGN 清单执行并回填**（§5.9 第 6 条）；0.2.1 宿主上旧版插件保持安静休眠（官方行为不变）
- 审计脚本 `audit-candidate.mjs` 新增 `missing-in-candidate` 定级：锚点包候选版未发布于 npm 时给出机器初判（至多 REPUBLISH-WITH-REVIEW）而非硬崩；`npm pack --silent` 会吞 ETARGET 错误行，失败后改以不带 `--silent` 的 `npm view` 复核定性
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`

## [0.3.12] - 2026-10-11

- **修复 desktop 被用户层强制启用时的报错风暴（pin 覆盖收编，运行时权威休眠）**：dsh-m 插件开关 / `dsh plugin add` enable 通道按行 id 向用户 patch 层写 `- id: trusted-connection  disabled: false`，合法覆盖本插件自门控的 `!!js` disabled 表达式 ⇒ 行强制 active、apply 被调 ⇒ 0.3.11 及以前 backstop fail loud（`desktop profile not supported; disable or uninstall the plugin`），DSH Desktop 上每次开关任意插件触发热重载都弹报错（2026-10-11 Windows 实机实录）
- 修复 = `apply()` 最前置宿主判别：desktop ⇒ 静默休眠 no-op（一行可 grep 通知、零 throw、零配置校验、零副作用）——**apply 内判定是唯一权威，组合期表达式降级为优化**（可被用户层 pin 合法覆盖，不再承担语义）
- 语义对齐：0.3.10 已把客户端半区改为休眠静默 no-op，本版把宿主半区 desktop 分支对齐同一哲学；§7.4 教训（任何半区的 throw 都可能炸宿主）由「desktop 可达的残余 throw」收敛为「仅 web 契约破坏时 throw」
- **web 侧行为零变化**：desktop 分支在 web 不可达（槽位/argv/execPath 组合信号）；锚点解析失败、版本对不在白名单、profile mismatch、binding violated 四类 fail loud 全保留；兼容 DSH 版本对不变
- desktop 实机 checklist 前置门禁照旧执行，并新增断言：pin 态下 dsh-m 开关任意插件零报错横幅；四类历史崩溃模式逐条预演零回归（docs/COMPATIBILITY.md §7.8）
- 测试基建 Windows 可移植修复（helper/脚本层，产品代码零变更）：fixture 脚本 `spawnSync npm`（ENOENT→EINVAL，改 `node npm-cli.js` 直启）、compose 行清单 `{{ROOT}}` 替换改为对象树递归 + `resolve()` 归一（JSON 非法转义 + 混合分隔符触发 frontend-static 路径守卫误报 403 两处）——组合套件自此 Windows 全绿（169 跑 168 过 0 fail 1 skip），web 全白名单 pair 激活/休眠路径本地可证

## [0.3.11] - 2026-10-08

- **修复 desktop 判别的真正根因（控制流缺陷）**：desktop 的 resolver 对 `dsh-desktop-host` 是 **throw**（真机探针实证："Cannot find package…"），而 web 机返回 null——0.3.8-0.3.10 的判别表达式把四个信号放在**同一个共享 try** 里，信号①的 throw 会直接跳到 catch 并落 `'web'`，**跳过 argv/槽位/execPath 全部后续信号** ⇒ 在 desktop 误激活 ⇒ 官方 connection 行被禁用 + backstop fail-loud 使行回滚 ⇒ connection 服务缺失 ⇒ `dsh-desktop-host` 读 `undefined.authenticatedUrl` 启动失败
- 修复 = 每个信号独立 try/catch（任一信号失败/抛错不再影响其余信号），default-deny 语义不变；新增真机形态回归测试（resolver throw + 宿主 argv + desktop 槽位 + Electron execPath + 白名单 pair ⇒ 必须休眠）
- web 侧行为零变化（web resolver 返回 null，判别路径与 0.3.10 一致）；兼容版本对不变
- desktop 实机复核清单：docs/DESKTOP-DORMANT-CHECKLIST.md

## [0.3.10] - 2026-10-08

- **修复 desktop 崩溃的真正根因（客户端半区）**：client dispatcher 在 `__DSH_SKIP_BROWSER_AUTH_PROFILE__` 缺失（休眠）时此前直接 throw，会打断 desktop 宿主的客户端启动链 ⇒ `dsh-desktop-host` 读 `undefined.authenticatedUrl` 启动失败（crash-2026-10-07T17-35 host.log 实证）。现改为休眠静默 no-op（inert namespace，绝不 throw、绝不猜测变体）
- 0.3.9 的安装槽位判别保留（desktop 槽位 ⇒ 宿主侧休眠，crash log 证实 desktop 宿主为多进程树：Electron main → dsh-desktop-host → loader）
- web 侧行为零变化：web 激活路径不变；web 休眠时（未知版本对）client bundle 也不再抛错，官方 client 照常工作
- desktop 实机复核清单：docs/DESKTOP-DORMANT-CHECKLIST.md（正常启动、无横幅、401×2）

## [0.3.9] - 2026-10-08

- 修复：desktop 判别新增**安装槽位信号**（`ctx.baseUrl` 目录基名 === `desktop` ⇒ 休眠）——crash log（`crash-2026-10-07T17-11-31-064Z-host.log`）证实 desktop 宿主为多进程树（Electron main → dsh-desktop-host → 纯 node 子进程跑 loader），0.3.8 的 argv/execPath 信号瞄错进程层仍误判 web；槽位为官方 `desktopProfileDirFromArgv` 契约（desktop 客户端恒用 `profiles/desktop` 槽位），与进程树形状无关
- web 侧行为零变化：web/headless 槽位 + node 宿主照常激活；兼容版本对不变
- desktop 实机复核：见 docs/DESKTOP-DORMANT-CHECKLIST.md（0.3.9 需在 desktop 实机验证正常启动 + 无横幅 + 401×2 后方可视为闭环）

## [0.3.8] - 2026-10-08

- 修复 desktop 门控缺陷：0.3.6 的 desktop 判别仅依赖「dsh-desktop-host 包可解析」，而 desktop profile 为 hoisted 物化布局、该包在 app.asar 内不可达 ⇒ 误判 web ⇒ Replacement 在 desktop 激活 ⇒ "Desktop Host authentication failed" 启动失败（desktop 用户请直接升级本版）
- 新判别（default-deny，三重）：desktop 否决 = 宿主 argv 含 `dsh-desktop-host`（官方 isPackagedDesktopArgv 同款 launcher fact）∨ desktop-host 包可解析；web 证明 = 宿主二进制为 node/node.exe——非 node 二进制或未知宿主一律休眠
- web 侧行为零变化：宿主二进制为 node 时判别结果与 0.3.6 一致；兼容 DSH 版本对不变（`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`）
- 事故记录与残余风险见 docs/COMPATIBILITY.md §7.4/§7.6；desktop 实机复核清单见 docs/DESKTOP-DORMANT-CHECKLIST.md

## [0.3.6] - 2026-10-07

- 新增宿主 profile 门控：仅支持 web profile；desktop profile（存在 `dsh-desktop-host` 的环境）一律自动休眠（设计行为），探针与 `apply()` backstop 双层 fail-closed
- web 侧兼容版本对不变：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`
- 新增 `scripts/audit-candidate.mjs`（`npm run audit-candidate -- <version>`）：以白名单最新 pair 为基准自动完成 docs/COMPATIBILITY.md §5.1 第 1–3 条的锚点包 tarball 审计，判级 `RE-PUBLISH` / `REPUBLISH-WITH-REVIEW` / `CONTRACT-CHANGED`（含 connection 行对比与 loader seam 抽查）；离线纯函数单测见 tests/audit-candidate.test.mjs（原 Unreleased 条目随本版发布）
- 新增 `docs/DESKTOP-DORMANT-CHECKLIST.md`（desktop 机休眠基线验证清单）

## [0.3.5] - 2026-09-29

- 新增 DSH `0.2.0-rc.2` 支持（npm diff 审计：插件契约面与 `0.2.0-rc.1` 逐字节一致的依赖对齐重发布 + 无关 Desktop 插件管理 CLI 演进，并入 `carrier-neutral-v3`，见 docs/COMPATIBILITY.md §5.7）
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`

## [0.3.4] - 2026-09-29

- 新增 DSH `0.2.0-rc.1` 支持（npm diff 审计：插件契约面与 `0.1.7-rc.2` 逐字节一致的依赖对齐重发布，并入 `carrier-neutral-v3`，见 docs/COMPATIBILITY.md §5.6）
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`

## [0.3.3] - 2026-09-28

- 纯版本号 bump（仅 package.json version，无代码变更）

## [0.3.2] - 2026-09-28

- 修复：connection-runtime 固定开发副本改为按需动态加载，避免部分环境下加载报错
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`

## [0.3.1] - 2026-09-26

- 新增 `carrier-neutral-v3` 代际，适配 DSH `0.1.7-rc.1` / `0.1.7-rc.2`：`admit()`/OperatorPeer 准入、`connection/request` waterfall、mount-preserving BrowserAuth 与 0.1.7 client variant
- 修复：干净工作树上 `npm ci` 可复现（此前导致 CI 发布 ERESOLVE）
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`

## [0.2.2] - 2026-09-14

- package.json 描述对齐市场收录文案（描述元数据由插件自管，无功能变更）
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`

## [0.2.1] - 2026-09-10

- 新增 DSH `0.1.5-rc.2` 支持（rc.2 为 rc.1 代码逐字节一致的重新发布版，并入 `carrier-neutral-v2`）
- 仓库 `.npmrc` 固定公共 registry（CI 可移植）
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`

## [0.2.0] - 2026-09-10

- 多代际兼容 profile：新增 DSH `0.1.5-rc.1`（`carrier-neutral-v2`：carrier-neutral HostConnectionService + 0.1.5 client variant，含 dedicated RPC 非 405 与 exact `/api` Fetch route 适配）；`0.1.2-rc.1` 维持 `legacy-web-v1`
- 兼容 DSH：`0.1.2-rc.1`、`0.1.5-rc.1`

## [0.1.3] - 2026-09-05

- 许可证规范化：标准 MIT 模板，上游声明移入 [NOTICE](./NOTICE)
- 兼容 DSH：`0.1.2-rc.1`

## [0.1.2] - 2026-09-05

- 门控探测锚定宿主运行时（而非随包 connection 副本）；npm flat 布局下经 manifest 回退确认版本
- 兼容 DSH：`0.1.2-rc.1`

## [0.1.1] - 2026-09-05

- 发布链修复：lockfile resolved URL 固定 registry.npmjs.org、补 repository 元数据（npm provenance 校验）
- 补充状态徽章与兼容版本表
- 兼容 DSH：`0.1.2-rc.1`

## [0.1.0] - 2026-09-05

- 首发：DSH `0.1.2-rc.1`（`legacy-web-v1`）自动跳过 BrowserAuth，打开 Web 地址即可直接使用，无需抄启动 URL 里的随机 token
- 精确版本对门控 + 自门控 bundle patch：版本不匹配 / 解析失败自动休眠，官方行为分毫不变
- 兼容 DSH：`0.1.2-rc.1`

[Unreleased]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.4.1...HEAD
[0.4.1]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.3.12...v0.4.0
[0.3.12]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.3.11...v0.3.12
[0.3.11]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.3.10...v0.3.11
[0.3.10]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.3.9...v0.3.10
[0.3.9]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.3.8...v0.3.9
[0.3.8]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.3.6...v0.3.8
[0.3.6]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.3.5...v0.3.6
[0.3.5]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.3.4...v0.3.5
[0.3.4]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.3.3...v0.3.4
[0.3.3]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.3.2...v0.3.3
[0.3.2]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.2.2...v0.3.1
[0.2.2]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.1.3...v0.2.0
[0.1.3]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/iasiv5/dsh-skip-browser-auth/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/iasiv5/dsh-skip-browser-auth/releases/tag/v0.1.0
