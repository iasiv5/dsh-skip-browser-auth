# @iasiv5/dsh-skip-browser-auth

[![CI](https://img.shields.io/github/actions/workflow/status/iasiv5/dsh-skip-browser-auth/ci.yml?branch=main&label=CI)](https://github.com/iasiv5/dsh-skip-browser-auth/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@iasiv5/dsh-skip-browser-auth?label=npm)](https://www.npmjs.com/package/@iasiv5/dsh-skip-browser-auth)
[![License](https://img.shields.io/github/license/iasiv5/dsh-skip-browser-auth?label=License)](./LICENSE)
[![DSH Web](https://img.shields.io/badge/DSH_Web-0.1.2--rc.1_%7C_0.1.5--rc.1_%7C_0.1.5--rc.2_%7C_0.1.7--rc.1_%7C_0.1.7--rc.2_%7C_0.2.0--rc.1_%7C_0.2.0--rc.2_%7C_0.2.1--rc.1_%7C_0.2.1--rc.2_%7C_0.2.1--rc.3_%7C_0.2.1--rc.4_%7C_0.2.1--rc.5_%7C_0.2.2--rc.1_%7C_0.2.2--rc.2_%7C_0.2.2--rc.3_%7C_0.2.2--rc.4_%7C_0.2.2--rc.5_%7C_0.3.0--rc.1_%7C_0.3.0--rc.2_%7C_0.3.0--rc.3_%7C_0.3.0--rc.4_%7C_0.3.0--rc.5_%7C_0.4.0--rc.1_%7C_0.4.0--rc.2_verified-blue)](#兼容版本)

个人自用的 DSH Web 插件：在已验证的 DSH compatibility profile 上自动跳过 BrowserAuth，打开 Web 地址即可直接使用，**不必每次把启动 URL 里那串随机 token 抄进浏览器**。

- **精确 profile 门控**：当前支持 `0.1.2-rc.1`、`0.1.5-rc.1`、`0.1.5-rc.2`、`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1`、`0.2.0-rc.2`、`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4`、`0.2.2-rc.5`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4`、`0.3.0-rc.5`、`0.4.0-rc.1` 与 `0.4.0-rc.2`，按 host/client 兼容代际分组；不是把所有版本塞进同一个实现。
- **严格成对匹配**：runtime `@deepseek-ai/dsh` 与 `@deepseek-ai/dsh-client-connection` 必须组成已知版本对。混合版本、未知版本、profile 未实现或解析失败都会自动休眠。
- **分代适配**：`0.1.2-rc.1` 使用 `legacy-web-v1`；`0.1.5-rc.1` 与 `0.1.5-rc.2` 使用 `carrier-neutral-v2`，包含 request body mode、RPC carrier 和对应浏览器 client variant 适配；`0.1.7-rc.1`、`0.1.7-rc.2`、`0.2.0-rc.1` 与 `0.2.0-rc.2` 使用 `carrier-neutral-v3`，覆盖 0.1.7 引入、0.2.0 沿用的 `admit()`/OperatorPeer 准入、`connection/request` waterfall 与 mount-preserving BrowserAuth；`0.2.1-rc.1`、`0.2.1-rc.2`、`0.2.1-rc.3`、`0.2.1-rc.4`、`0.2.1-rc.5`、`0.2.2-rc.1`、`0.2.2-rc.2`、`0.2.2-rc.3`、`0.2.2-rc.4` 与 `0.2.2-rc.5` 使用 `carrier-neutral-v4`，覆盖 0.2.1 的 Peer/principal 准入重构、`admission.peer` 透传 bridge、新 `/connect` 交换通道与 `webStartup` 信任来源（0.2.1 是真实契约变化，独立代际；rc.2/rc.3/rc.4/rc.5 为契约面等价重发布，0.2.2-rc.1 经逐维替换面审计收编、0.2.2-rc.2 经打包层审计收编、0.2.2-rc.3 经等价重发布审计收编，0.2.2-rc.4 经 REPUBLISH-WITH-REVIEW 审计收编（runtime 唯一非清单差异为流式拒答错误码说明文档，见 §5.17）、0.2.2-rc.5 经 REPUBLISH-WITH-REVIEW 审计收编（runtime 唯一非清单差异为网页搜索提供方默认值说明文档，见 §5.18），见 docs/COMPATIBILITY.md §5.8/§5.9/§5.10/§5.11/§5.12/§5.13/§5.14/§5.15/§5.16/§5.17/§5.18）；`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4` 与 `0.3.0-rc.5` 使用 `carrier-neutral-v5`，覆盖 0.3.0 的 BrowserAuth 外迁重构——官方把 BrowserAuth 整体迁出新插件（patch 新增 authentication-token 行，是本插件的跳过对象）、连接鉴权重构为 `connection.authentication` 可插拔注册表 + `webserver/authorize` 事件 + route 默认 `auth: "required"` 管道、`/connect` 通道与 `authorizeIndex`/`recovery` global 全部迁出 connection 包（0.3.0 是真实契约变化，独立代际；rc.2/rc.3 经逐文件人工定性收编——CUA/computer-use 功能演进、打包形态与 docs 演进，均非替换面；rc.4/rc.5 经 RE-PUBLISH 快速通道收编（8 锚点包仅清单/docs 差异），见 docs/COMPATIBILITY.md §5.19/§5.20/§5.23/§5.24/§5.25/§5.26）。`0.4.0-rc.1` 与 `0.4.0-rc.2` 使用 `carrier-neutral-v6`，覆盖 0.4.0 的 Cordis 关联服务键迁移——`connection.authentication` 点号键改 `connection:authentication` 冒号键（上游 cordis#383；`ConnectionAuthentication` 注册、`HostConnectionService` 读取与官方 apply 的 inject 列表同键迁移），替换面其余逐字段未变：构造器 `(ctx, trustedHosts)`、`webserver/authorize` listener、`auth:"required"` route、waterfall bridge、官方 web-app patch connection 行（`inject:[webStartup]`）全部一致，client bundle（`lib/client.browser.js`）与 0.3.0-rc.1 字节一致，webserver/frontend-static 代码零漂移（0.4.0 是真实契约变化，独立代际；adapter 带冒号键形态代际守卫，0.3.0 模块误路由即 fail loud；rc.2 经 REPUBLISH-WITH-REVIEW 快速通道收编——替换面零代码漂移，runtime 唯一新增为 `new-text-file-permissions` 升级指南文档，见 docs/COMPATIBILITY.md §5.27/§5.28）。
- **不修改 DSH 本体与任何机制**：仅通过 DSH 官方插件 patch 机制替换 Connection 行；卸载或禁用插件并重启，即完全恢复官方行为。
- **安全提醒**：跳过认证后，Web 对本机/可信网络内的访问不再有身份层，请勿把 DSH 端口暴露给不可信网络。

> 0.1.5 的官方 Connection 在 carrier-neutral 重构后出现过 `connection.rpc.handle()` 返回 HTTP 405 的回归。本插件对 0.1.5 使用独立 adapter，并通过真实 npm fixture 覆盖 dedicated RPC 与 exact Fetch route；GitHub 审计与根因见 [docs/COMPATIBILITY.md](./docs/COMPATIBILITY.md)。

## 安装

### 方式一：从插件市场一键安装（推荐）

本插件已收录进我的 DSH 插件市场 **[dsh-m](https://github.com/iasiv5/dsh-m)**（收录 id：`dsh-skip-browser-auth`）。装好 dsh-m 后，在 Web 侧栏「插件市场」搜索 **Skip Browser Auth**，即可**一键安装 / 更新 / 卸载**；也可以直接对 agent 说：

> 从 dsh-m 插件市场安装 dsh-skip-browser-auth，装完重启 DSH Web。

### 方式二：直接命令安装

```sh
dsh plugin --profile web add @iasiv5/dsh-skip-browser-auth
sudo systemctl restart deepseek-harness.service   # 按你的部署方式重启 DSH Web
```

### 复制给 agent 的安装提示词

```text
请给我的 DSH Web 安装 @iasiv5/dsh-skip-browser-auth 插件。
它支持的精确 compatibility profile：
- DSH 0.1.2-rc.1：legacy-web-v1
- DSH 0.1.5-rc.1 / 0.1.5-rc.2：carrier-neutral-v2
- DSH 0.1.7-rc.1 / 0.1.7-rc.2 / 0.2.0-rc.1 / 0.2.0-rc.2：carrier-neutral-v3
- DSH 0.2.1-rc.1 / 0.2.1-rc.2 / 0.2.1-rc.3 / 0.2.1-rc.4 / 0.2.1-rc.5 / 0.2.2-rc.1 / 0.2.2-rc.2 / 0.2.2-rc.3 / 0.2.2-rc.4 / 0.2.2-rc.5：carrier-neutral-v4
- DSH 0.3.0-rc.1 / 0.3.0-rc.2 / 0.3.0-rc.3 / 0.3.0-rc.4 / 0.3.0-rc.5：carrier-neutral-v5
- DSH 0.4.0-rc.1 / 0.4.0-rc.2：carrier-neutral-v6
其它版本或 runtime/connection 混合版本会自动休眠，不要强行处理。
desktop 宿主一律自动休眠（多进程树判别：安装槽位/启动器 argv/宿主二进制，0.3.9 起生效），这是设计行为，不要强行处理或改代码绕过；desktop 用户请直接使用 0.3.11+（0.3.6-0.3.10 在 desktop 有已知缺陷，见 docs/COMPATIBILITY.md §7.4）。

1. 先执行 dsh --version 告诉我当前 DSH 版本，然后照常安装：
   dsh plugin --profile web add @iasiv5/dsh-skip-browser-auth
2. 重启 DSH Web 并轮询 http://127.0.0.1:3080 直到恢复 200
   （systemd 系统级部署：sudo systemctl restart deepseek-harness.service；
   user 级部署：systemctl --user restart dsh-web.service；端口以实际部署为准）。
3. 若版本是 0.1.2-rc.1、0.1.5-rc.1、0.1.5-rc.2、0.1.7-rc.1、0.1.7-rc.2、0.2.0-rc.1、0.2.0-rc.2、0.2.1-rc.1、0.2.1-rc.2、0.2.1-rc.3、0.2.1-rc.4、0.2.1-rc.5、0.2.2-rc.1、0.2.2-rc.2、0.2.2-rc.3、0.2.2-rc.4、0.2.2-rc.5、0.3.0-rc.1、0.3.0-rc.2、0.3.0-rc.3、0.3.0-rc.4、0.3.0-rc.5、0.4.0-rc.1 或 0.4.0-rc.2：
   确认 journal/日志中出现固定警告
   "BrowserAuth has been skipped"，并验证浏览器直接打开 Web 地址不再要求 token。
4. 若版本不是精确白名单版本，或 profile/依赖契约不匹配：插件应自动休眠，
   保持官方行为，不要修改 DSH 本体或强行覆盖版本检测。
```

## 卸载

```sh
dsh plugin --profile web remove @iasiv5/dsh-skip-browser-auth
sudo systemctl restart deepseek-harness.service
```

市场安装的用户在「插件市场 → 已装」里点卸载即可。卸载或禁用并重启后，官方 BrowserAuth 完全恢复。

## 兼容版本与 profile

宿主最低版本声明为 DSH `>=0.1.2-rc.1`；插件只在下表的精确 runtime/connection 版本对上激活，其他版本或混合版本对自动休眠。

| DSH runtime / connection 版本对 | Profile | Host/client 适配 | 状态 |
| --- | --- | --- | --- |
| `0.1.2-rc.1` + `0.1.2-rc.1` | `legacy-web-v1` | legacy `/api` prefix + 0.1.2 client | ✅ active |
| `0.1.5-rc.1` + `0.1.5-rc.1` | `carrier-neutral-v2` | carrier-neutral HostConnectionService + 0.1.5 client | ✅ active（代码/真实 npm fixture 已验证；真实部署仍需按清单确认） |
| `0.1.5-rc.2` + `0.1.5-rc.2` | `carrier-neutral-v2` | 同上（rc.2 为 rc.1 的重发布：代码逐字节一致） | ✅ active（npm diff 审计 + 真实 rc.2 npm fixture 组合测试已验证；真实部署仍需按清单确认） |
| `0.1.7-rc.1` + `0.1.7-rc.1` | `carrier-neutral-v3` | carrier-neutral-017：admit()/OperatorPeer + `connection/request` waterfall + mount-preserving BrowserAuth + 0.1.7 client | ✅ active（npm diff 审计：插件契约面与 rc.2 逐字节一致 + 真实 rc.1 npm fixture 组合测试，见 docs/COMPATIBILITY.md §5.5；真实部署仍需按清单确认） |
| `0.1.7-rc.2` + `0.1.7-rc.2` | `carrier-neutral-v3` | 同上 | ✅ active（真实 npm fixture 组合测试 + 2026-09-26 实机 checklist 与回滚演练，见 docs/DESIGN.md） |
| `0.2.0-rc.1` + `0.2.0-rc.1` | `carrier-neutral-v3` | 同上（0.2.0-rc.1 为依赖对齐重发布：插件契约面代码逐字节一致） | ✅ active（npm diff 审计 + 真实 0.2.0-rc.1 npm fixture 组合测试，见 docs/COMPATIBILITY.md §5.6；2026-09-29 实机 checklist 已确认） |
| `0.2.0-rc.2` + `0.2.0-rc.2` | `carrier-neutral-v3` | 同上（0.2.0-rc.2 为依赖对齐重发布 + 无关 Desktop CLI 演进：插件契约面代码逐字节一致） | ✅ active（npm diff 审计 + 真实 0.2.0-rc.2 npm fixture 组合测试，见 docs/COMPATIBILITY.md §5.7；实机 checklist 见当日升级记录） |
| `0.2.1-rc.1` + `0.2.1-rc.1` | `carrier-neutral-v4` | carrier-neutral-021：Peer/principal 准入 + `admission.peer` 透传 bridge + `/connect` 交换通道 + webStartup 信任来源 + 0.2.1 browser client | ✅ active（§5.8 契约审计定谳新代际 + 真实 0.2.1-rc.1 npm fixture 组合测试，见 docs/COMPATIBILITY.md §5.9；实机 checklist 2026-12-14 宿主 0.3.0-rc.1 现役回填全过：BrowserAuth skipped 横幅恰 1、无 token GET / 200、登录全链绿（0.5.1-0.5.3 缺陷修复轮见 §5.21/§5.22）） |
| `0.2.1-rc.2` + `0.2.1-rc.2` | `carrier-neutral-v4` | 同上（0.2.1-rc.2 为契约面等价重发布：web-app patch 仅新增非 connection 行，connection 行逐字段一致） | ✅ active（npm diff 审计 + 真实 0.2.1-rc.2 npm fixture 组合测试，见 docs/COMPATIBILITY.md §5.10；实机 checklist 待宿主升级后回填） |
| `0.2.1-rc.3` + `0.2.1-rc.3` | `carrier-neutral-v4` | 同上（0.2.1-rc.3 为契约面等价重发布：web-app patch 仅新增非 connection 行，connection 行逐字段一致） | ✅ active（npm diff 审计 + 真实 rc.3 fixture 测试，见 docs/COMPATIBILITY.md §5.11；2026-10-25 Web 实测：BrowserAuth 横幅出现、无 token GET / 返回 200） |
| `0.2.1-rc.4` + `0.2.1-rc.4` | `carrier-neutral-v4` | 同上（0.2.1-rc.4 为契约面等价重发布：首个 web-app patch 零 diff 的收编轮，connection 行逐字段一致） | ✅ active（npm diff 审计 + 真实 rc.4 fixture 测试，见 docs/COMPATIBILITY.md §5.12；实机 checklist 待宿主升级 rc.4 后回填） |
| `0.2.1-rc.5` + `0.2.1-rc.5` | `carrier-neutral-v4` | 同上（0.2.1-rc.5 为契约面等价重发布：web-app patch 连续第二轮零 diff，connection 行逐字段一致） | ✅ active（npm diff 审计 + 真实 rc.5 fixture 测试，见 docs/COMPATIBILITY.md §5.13；2026-10-30 Web 实测：BrowserAuth 横幅出现、无 token GET / 返回 200） |
| `0.2.2-rc.1` + `0.2.2-rc.1` | `carrier-neutral-v4` | 同上（0.2.2-rc.1 机械判级 CONTRACT-CHANGED，逐维审计定性替换面未变后收编：connection lib 与 client bundle 逐字节一致、官方 patch connection 行逐字段一致、webserver/frontend-static/app-boot/runtime 差异均为非替换面演进） | ✅ active（逐维 npm diff 审计 + 真实 0.2.2-rc.1 fixture 测试，见 docs/COMPATIBILITY.md §5.14；2026-11-04 Web 实测：BrowserAuth 横幅出现、无 token GET / 返回 200） |
| `0.2.2-rc.2` + `0.2.2-rc.2` | `carrier-neutral-v4` | 同上（0.2.2-rc.2 机械判级 CONTRACT-CHANGED，打包层审计定性后收编：connection `lib/index.js`/`lib/client.node.js` 逐字节一致，client.browser.js 为压缩重打包且运行时 handle 逐键等价，全部锚点包仅新增 `src/`+sourcemap 与 docs，官方 patch connection 行逐字段一致） | ✅ active（打包层 npm diff 审计 + 真实 0.2.2-rc.2 fixture 测试，见 docs/COMPATIBILITY.md §5.15；2026-11-12 Web 实测：BrowserAuth 横幅出现、无 token GET / 返回 200） |
| `0.2.2-rc.3` + `0.2.2-rc.3` | `carrier-neutral-v4` | 同上（0.2.2-rc.3 为契约面等价重发布：八个锚点包仅 manifest/docs 差异，web-app patch 连续第三轮零 diff、connection 行逐字段一致） | ✅ active（npm diff 审计 RE-PUBLISH + 真实 0.2.2-rc.3 fixture 测试，见 docs/COMPATIBILITY.md §5.16；实机 checklist 待宿主升级 rc.3 后回填） |
| `0.2.2-rc.4` + `0.2.2-rc.4` | `carrier-neutral-v4` | 同上（0.2.2-rc.4 为 REPUBLISH-WITH-REVIEW 收编：锚点包仅 package.json/README/docs 差异（`dsh-invariants` 两侧未发布），web-app patch 与 rc.3 逐字节一致，connection 行逐字段一致；runtime 唯一非清单差异为流式拒答错误码说明文档，见 §5.17） | ✅ active（npm diff 审计 + 真实 0.2.2-rc.4 fixture 测试，见 docs/COMPATIBILITY.md §5.17；实机 checklist 待宿主升级 rc.4 后回填） |
| `0.2.2-rc.5` + `0.2.2-rc.5` | `carrier-neutral-v4` | 同上（0.2.2-rc.5 为 REPUBLISH-WITH-REVIEW 收编：锚点包仅 package.json/README/docs 差异（`dsh-invariants` 两侧未发布），web-app patch 与 rc.4 逐字节一致，connection 行逐字段一致；runtime 唯一非清单差异为网页搜索提供方默认值说明文档，见 §5.18） | ✅ active（npm diff 审计 + 真实 0.2.2-rc.5 fixture 测试，见 docs/COMPATIBILITY.md §5.18；2026-11-19 Web 实测：BrowserAuth 横幅出现、无 token GET / 返回 200） |
| `0.3.0-rc.1` + `0.3.0-rc.1` | `carrier-neutral-v5` | carrier-neutral-030：0.3.0 BrowserAuth 外迁重构适配——官方 patch 在 connection 行后新增 authentication-token 行（BrowserAuth 本体，跳过对象），Replacement 复刻官方 0.3.0 apply 结构（`ConnectionAuthentication` 注册表 + 二参 `HostConnectionService` + `webserver/authorize` listener + `auth:"required"` route）并以 trusted-network credential provider 替代 cookie provider；`/connect` 与 `authorizeIndex`/`recovery` global 已随 BrowserAuth 迁出（不复刻、不注入），`?token=` mount-preserving 303 清理与 entry-url 贡献由 adapter 复刻官方 listener 形态 | ✅ active（机械判级 CONTRACT-CHANGED + 四面源码级审计（connection/webserver/frontend-static/cordis4 装载）+ 真实 0.3.0-rc.1 fixture 组合测试，见 docs/COMPATIBILITY.md §5.19/§5.20；实机 checklist 待宿主升级后回填） |
| `0.3.0-rc.2` + `0.3.0-rc.2` | `carrier-neutral-v5` | 同上（0.3.0-rc.2 机械判级 CONTRACT-CHANGED，逐文件人工定性收编：connection `lib/` 逐字节一致（含 rc30 构建锚 `client.browser.js`）、webserver/scope/frontend-static 仅清单 bump、web-app 主 patch 逐字节一致且 connection 行逐字段一致，app-boot/runtime 差异为 CUA 迁移与 yaml 打包形态、均非替换面） | ✅ active（npm diff 审计 + 真实 0.3.0-rc.2 fixture 测试 + 2026-12-14 `0.3.0-rc.2` 宿主实机 checklist 全过（横幅恰 1、无 token GET / 200、`/connect` 404、登录链通），见 docs/COMPATIBILITY.md §5.23） |
| `0.3.0-rc.3` + `0.3.0-rc.3` | `carrier-neutral-v5` | 同上（0.3.0-rc.3 机械判级 CONTRACT-CHANGED，逐文件人工定性收编：runtime `lib/`/`src/` 零 diff、17 处差异全为 docs/图片/新增 upgrade-guide 文档资产；connection/webserver/scope/frontend-static/app-boot 仅清单 bump；web-app 唯一代码差异 chat.patch.yml 追加两行 preset、connection 行逐字段一致，均非替换面） | ✅ active（npm diff 审计 + 真实 0.3.0-rc.3 fixture 测试 + 2026-12-16 `0.3.0-rc.3` 宿主实机 checklist 全过（横幅恰 1、无 token GET / 200、`/connect` 404、登录链通），见 docs/COMPATIBILITY.md §5.24） |
| `0.3.0-rc.4` + `0.3.0-rc.4` | `carrier-neutral-v5` | 同上（0.3.0-rc.4 机械判级 RE-PUBLISH、快速通道收编：8 个锚点包差异全部落在 package.json/README/docs，`dsh-invariants` 两侧均未发布延续，替换面零代码漂移） | ✅ active（npm diff 审计 + 真实 0.3.0-rc.4 fixture 测试 + 2026-12-18 `0.3.0-rc.4` 宿主实机 checklist 全过（横幅恰 1、无 token GET / 200、`/connect` 404、登录链通），见 docs/COMPATIBILITY.md §5.25） |
| `0.3.0-rc.5` + `0.3.0-rc.5` | `carrier-neutral-v5` | 同上（0.3.0-rc.5 机械判级 RE-PUBLISH、快速通道收编：8 个锚点包差异全部落在 package.json/README/docs，`dsh-invariants` 两侧均未发布延续，替换面零代码漂移；上游源码比对 rc.4...rc.5 与替换面挂点零交集） | ✅ active（npm diff 审计 + 真实 0.3.0-rc.5 fixture 测试；宿主 0.3.0-rc.5 实机 checklist 待宿主升级轮补做，见 docs/COMPATIBILITY.md §5.26） |
| `0.4.0-rc.1` + `0.4.0-rc.1` | `carrier-neutral-v6` | carrier-neutral-040：0.4.0 Cordis 关联服务键迁移适配（`connection:authentication` 冒号键，上游 cordis#383）——官方 apply/HostConnectionService/authorize listener/route 形态与 0.3.0 逐字段一致，adapter 复刻 030 全流程并新增冒号键形态代际守卫（0.3.0 模块误路由 fail loud）；client bundle 字节一致仍独立锚定 rc40 | ✅ active（四面源码级审计：connection 包 28 行 diff 全为键迁移+注释、webserver/frontend-static 纯注释改写、authentication-token 仅同款键迁移 + 真实 0.4.0-rc.1 fixture 组合测试，见 docs/COMPATIBILITY.md §5.27；2026-12-27 宿主 0.4.0-rc.1 实机 checklist 全过（横幅恰 1、无 token GET / 200、takeover 注册+首次放行 /auth/verify；0.3.0-rc.5 宿主上同版本以 v5 激活的向后兼容实测亦过）） |
| `0.4.0-rc.2` + `0.4.0-rc.2` | `carrier-neutral-v6` | 同上（0.4.0-rc.2 机械判级 REPUBLISH-WITH-REVIEW、快速通道收编：connection/webserver/scope/frontend-static/app-boot/web-app 六包仅清单/docs 差异，`dsh-client-connection` `lib/` 逐字节一致，`dsh-invariants` 两侧未发布延续，runtime 代码差异 0 个文件、仅新增 `new-text-file-permissions` 升级指南文档） | ✅ active（npm diff 审计 + 真实 0.4.0-rc.2 fixture 组合测试；2026-12-30 宿主 0.4.0-rc.2 实机 checklist 全过：横幅恰 1、无 token GET / 200、takeover 注册+首次放行 /auth/verify、入口 B 三探针 303/200/303，见 docs/COMPATIBILITY.md §5.28） |
| desktop profile（存在 dsh-desktop-host 的环境，任意版本对） | — | 😴 dormant-by-design：desktop 一律休眠 | dormant |
| 其它版本或混合版本对 | — | 😴 自动休眠：官方行为分毫不变 | dormant |

白名单匹配的是**完整版本对**，不是两个独立的 `includes()`：

```text
runtime=0.1.2-rc.1 + connection=0.1.5-rc.1 → dormant
runtime=0.1.5-rc.1 + connection=0.1.5-rc.1 → carrier-neutral-v2
runtime=0.1.5-rc.1 + connection=0.1.5-rc.2 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.1.5-rc.2 + connection=0.1.5-rc.2 → carrier-neutral-v2
runtime=0.1.7-rc.1 + connection=0.1.7-rc.1 → carrier-neutral-v3
runtime=0.1.7-rc.1 + connection=0.1.7-rc.2 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.1.7-rc.2 + connection=0.1.7-rc.1 → dormant
runtime=0.1.7-rc.2 + connection=0.1.7-rc.2 → carrier-neutral-v3
runtime=0.1.7-rc.2 + connection=0.2.0-rc.1 → dormant（同代际跨 minor 混合同样是事故形态）
runtime=0.2.0-rc.1 + connection=0.1.7-rc.2 → dormant
runtime=0.2.0-rc.1 + connection=0.2.0-rc.1 → carrier-neutral-v3
runtime=0.2.0-rc.1 + connection=0.2.0-rc.2 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.2.0-rc.2 + connection=0.2.0-rc.1 → dormant
runtime=0.2.0-rc.2 + connection=0.2.0-rc.2 → carrier-neutral-v3
runtime=0.2.0-rc.2 + connection=0.2.1-rc.1 → dormant（跨代际混合：0.2.1 是真实契约变化）
runtime=0.2.1-rc.1 + connection=0.2.0-rc.2 → dormant
runtime=0.2.1-rc.1 + connection=0.2.1-rc.1 → carrier-neutral-v4
runtime=0.2.1-rc.1 + connection=0.2.1-rc.2 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.2.1-rc.2 + connection=0.2.1-rc.1 → dormant
runtime=0.2.1-rc.2 + connection=0.2.1-rc.2 → carrier-neutral-v4
runtime=0.2.1-rc.2 + connection=0.2.1-rc.3 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.2.1-rc.3 + connection=0.2.1-rc.2 → dormant
runtime=0.2.1-rc.3 + connection=0.2.1-rc.3 → carrier-neutral-v4
runtime=0.2.1-rc.3 + connection=0.2.1-rc.4 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.2.1-rc.4 + connection=0.2.1-rc.3 → dormant
runtime=0.2.1-rc.4 + connection=0.2.1-rc.4 → carrier-neutral-v4
runtime=0.2.1-rc.4 + connection=0.2.1-rc.5 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.2.1-rc.5 + connection=0.2.1-rc.4 → dormant
runtime=0.2.1-rc.5 + connection=0.2.1-rc.5 → carrier-neutral-v4
runtime=0.2.1-rc.5 + connection=0.2.2-rc.1 → dormant（同代际跨 minor 混合同样是事故形态）
runtime=0.2.2-rc.1 + connection=0.2.1-rc.5 → dormant
runtime=0.2.2-rc.1 + connection=0.2.2-rc.1 → carrier-neutral-v4
runtime=0.2.2-rc.1 + connection=0.2.2-rc.2 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.2.2-rc.2 + connection=0.2.2-rc.1 → dormant
runtime=0.2.2-rc.2 + connection=0.2.2-rc.2 → carrier-neutral-v4
runtime=0.2.2-rc.2 + connection=0.2.2-rc.3 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.2.2-rc.3 + connection=0.2.2-rc.2 → dormant
runtime=0.2.2-rc.3 + connection=0.2.2-rc.3 → carrier-neutral-v4
runtime=0.2.2-rc.3 + connection=0.2.2-rc.4 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.2.2-rc.4 + connection=0.2.2-rc.3 → dormant
runtime=0.2.2-rc.4 + connection=0.2.2-rc.4 → carrier-neutral-v4
runtime=0.2.2-rc.4 + connection=0.2.2-rc.5 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.2.2-rc.5 + connection=0.2.2-rc.4 → dormant
runtime=0.2.2-rc.5 + connection=0.2.2-rc.5 → carrier-neutral-v4
runtime=0.2.2-rc.5 + connection=0.3.0-rc.1 → dormant（跨代际混合：0.3.0 是真实契约变化）
runtime=0.3.0-rc.1 + connection=0.2.2-rc.5 → dormant
runtime=0.3.0-rc.1 + connection=0.3.0-rc.1 → carrier-neutral-v5
runtime=0.3.0-rc.1 + connection=0.3.0-rc.2 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.3.0-rc.2 + connection=0.3.0-rc.1 → dormant
runtime=0.3.0-rc.2 + connection=0.3.0-rc.2 → carrier-neutral-v5
runtime=0.3.0-rc.2 + connection=0.3.0-rc.3 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.3.0-rc.3 + connection=0.3.0-rc.2 → dormant
runtime=0.3.0-rc.3 + connection=0.3.0-rc.3 → carrier-neutral-v5
runtime=0.3.0-rc.3 + connection=0.3.0-rc.4 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.3.0-rc.4 + connection=0.3.0-rc.3 → dormant
runtime=0.3.0-rc.4 + connection=0.3.0-rc.4 → carrier-neutral-v5
runtime=0.3.0-rc.4 + connection=0.3.0-rc.5 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.3.0-rc.5 + connection=0.3.0-rc.4 → dormant
runtime=0.3.0-rc.5 + connection=0.3.0-rc.5 → carrier-neutral-v5
runtime=0.3.0-rc.5 + connection=0.4.0-rc.1 → dormant（跨代际混合：0.4.0 是真实契约变化）
runtime=0.4.0-rc.1 + connection=0.3.0-rc.5 → dormant
runtime=0.4.0-rc.1 + connection=0.4.0-rc.1 → carrier-neutral-v6
runtime=0.4.0-rc.1 + connection=0.4.0-rc.2 → dormant（同代际跨 patch 混合同样是事故形态）
runtime=0.4.0-rc.2 + connection=0.4.0-rc.1 → dormant
runtime=0.4.0-rc.2 + connection=0.4.0-rc.2 → carrier-neutral-v6
runtime=0.1.7-rc.2 + connection=0.1.5-rc.2 → dormant（跨代际混合）
```

未来的新版本如果保持同一契约，可以加入对应 profile 的精确版本对；如果发生 API、DI、route、body 或 client bundle 契约变化，必须新增 profile、host adapter 和 client variant，不能 fallback 到旧代际。详细流程见 [docs/COMPATIBILITY.md](./docs/COMPATIBILITY.md)。

## 机制与安全

- 组合期版本探针使用 runtime 本体与官方 connection 包双锚点，并返回 profile id；路径段和 npm flat manifest 两种布局均支持。任何异常都 fail-closed 到 dormant。
- `apply()` backstop 再读取两个 manifest，验证 active profile、patch 传入的 profile id、官方 connection sibling 行的 id/name/disabled/fiber 状态；不满足时在创建服务、注册 route、输出 warning 前 fail loud。
- 宿主 profile 门控（default-deny）：激活需要正向 web 证明——宿主二进制为 node/node.exe；desktop 否决双信号 = 宿主 argv 含 dsh-desktop-host（官方 isPackagedDesktopArgv 同款 launcher fact）∨ @deepseek-ai/dsh-desktop-host 可解析。任一不满足即整体安静休眠（desktop 上 Electron 自带 token，插件无收益；0.3.6 的 desktop 判别缺陷已在 0.3.8 修复，见 docs/COMPATIBILITY.md §7）。
- `legacy-web-v1` 保留 0.1.2 的 `/api` prefix 与 buffered bridge。
- `carrier-neutral-v2` 使用 runtime loader 取得当前 0.1.5 connection module，支持 `requestBodyMode`、exact Fetch route 和 streaming body，并将 generic `connection.rpc.handle()` 绑定到拥有 Web carrier 的 replacement context，避免 0.1.5 的 405 回归。
- `carrier-neutral-v3` 在 v2 契约之上复刻 0.1.7 的三处新语义：`/api` 准入改走 `admit()`（OperatorPeer 作为 RPC handler 第 4 参传入）、共享通道请求经 `connection/request` waterfall（监听插件继续可见）、BrowserAuth stub 使用 mount-preserving URL 语义（token 清理 303 `./`、启动 URL 保留 mount）。
- client bundle 是显式 profile dispatcher：host 通过 `webserver/index-inject` 注入 profile id，0.1.2/0.1.5/0.1.7 代际使用各自官方 factory（`0.2.0-rc.1`/`0.2.0-rc.2` 与 `0.1.7` 契约逐字节一致，共用 0.1.7 factory）；`0.2.1-rc.1` 使用 rc21 variant（锚定官方 browser 入口 `lib/client.browser.js`）；`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4` 与 `0.3.0-rc.5` 使用 rc30 variant（锚定官方 minified 形态的 browser 入口 `lib/client.browser.js`，rc.2/rc.3/rc.4/rc.5 构建锚与 rc.1 逐字节一致，该 bundle 已不消费 `__DSH_CONNECTION_RECOVERY__` global）；profile 缺失或未知时不猜测、不加载错误 variant。
- 激活时进程逐字输出固定警告：

```text
@iasiv5/dsh-skip-browser-auth: BrowserAuth has been skipped. DSH Web is using the trusted-network behavior; this plugin does not verify any upstream proxy.
```

trusted-network mode 的判据只有一个：**请求来源是否通过信任栅栏**（Host/Origin/Fetch Metadata/trustedHosts）。能通过栅栏的请求一律被接受，不存在身份层，本插件也不校验任何上游反代。

## 测试与验证

```sh
# 安装真实 rc.2 + rc.15 fixture，并运行 build/typecheck/全部 Node tests
npm run test:all

# 单独重建与加载 host
rm -rf lib
npm run build
node --input-type=module -e "await import('./lib/host.js')"

# 确认 patch 生成幂等
npm run build
git diff --exit-code cordis.patch.yml
```

测试矩阵覆盖：

- 全部 active profile pair、同代际跨 patch/跨 minor 混合、跨代际混合、未知版本和 manifest/path drift
- pnpm 路径段与 npm flat manifest fallback
- legacy buffered bridge 与 carrier-neutral streaming bridge
- 真实 0.1.5 dedicated `connection.rpc.handle()`、exact Fetch route 和 405 回归
- 真实 0.1.7 `admit()`/OperatorPeer、`connection/request` waterfall、mount-preserving token 清理、同代际跨 patch 混合 dormant（rc.1 ↔ rc.2）与跨代际混合 dormant
- 真实 0.2.0-rc.1 `admit()`/OperatorPeer、waterfall、mount-preserving token 清理、跨 minor 混合 dormant（0.1.7 ↔ 0.2.0 双向）与 npm flat 布局
- 真实 0.2.0-rc.2 `admit()`/OperatorPeer、waterfall、mount-preserving token 清理、同代际跨 patch 混合 dormant（0.2.0-rc.1 ↔ 0.2.0-rc.2 双向）与 npm flat 布局
- 三个官方 client factory 的 materialization、profile dispatcher 和未知 profile fail-closed
- rc.2 dormant 基线、dispose/unload、Host/Origin/Fetch Metadata trust fence
- desktop 宿主 fixture：@deepseek-ai/dsh-desktop-host 桩包在场 + 白名单版本对仍整体休眠（官方行活跃、无插件路由、无横幅）
- desktop 启动器 argv：宿主进程 argv 含 dsh-desktop-host（app.asar 内信号包不可达的 desktop 形态，0.3.6 事故修复）仍整体休眠；web 宿主 argv 不触发
- web 证明：宿主二进制非 node（如 Electron run-as-node 的改名启动器）一律休眠；node/node.exe 正常激活

完整的 GitHub API 审计、profile 数据模型、adapter seam、client 变体和未来新增代际 checklist 见 [docs/COMPATIBILITY.md](./docs/COMPATIBILITY.md)；机制详版见 [docs/DESIGN.md](./docs/DESIGN.md)。

本插件以 [MIT License](./LICENSE) 发布；包含或移植的 DeepSeek Harness（MIT）代码，其版权与许可声明见 [NOTICE](./NOTICE)。
