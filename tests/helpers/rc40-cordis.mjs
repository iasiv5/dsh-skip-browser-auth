// v6（0.4.0-rc.1）组合的宿主同版本 cordis 三件套装载器（§5.27 别名双轨）。
// 0.4.0-rc.1 宿主捆绑 cordis 4.3.0 / cordis-plugin-loader 1.3.0 /
// cordis-plugin-include 1.3.0；别名 devDep（cordis-rc40 / loader-rc40 /
// include-rc40）经惰性 import 模块级缓存提供——旧代际测试路径永不触碰这三个
// specifier（默认 compose 仍用仓库 devDep 4.0.4 三件，行为零变化）。
//
// 扁平 node_modules 下别名包内部仍 import 裸名 `@deepseek-ai/cordis` 与
// `@deepseek-ai/cordis-plugin-loader`（默认指向顶层 4.0.4 / 1.0.3，导致
// Context.root / EntryGroup.key 等私有 Symbol 与 cordis-rc40 4.3.0 分裂）。
// 用 Node 22.15+ / 24 同步 registerHooks 仅对 `*-rc401` / `*-rc40` 目录内的
// 发起方把这三个裸名重定向到对应 rc40 别名；旧代际包与插件本体不受影响。
// 关联服务键迁移（cordis#383：connection:authentication 冒号键）在 4.3.0
// 三件套内自洽；0.3.0 代际包在 rc40 三件套下运行的混合负例由 active-generations
// 的相邻对 dormant 循环覆盖（provider 注册的点号键在 4.3.0 下不再命中
// HostConnectionService 的读取键 → admit 恒 401 → 非本代际组合必须 dormant）。
import { createRequire, registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'

const RC40_OWNER_RE = /\/node_modules\/(?:loader-rc40|include-rc40|webserver-rc401|frontend-static-rc401|dsh-client-connection-rc401|dsh-client-connection-rc40)\//

let hooksInstalled = false
let cache

function ensureRc40ResolutionHooks() {
  if (hooksInstalled) return
  hooksInstalled = true
  const req = createRequire(import.meta.url)
  const remap = {
    '@deepseek-ai/cordis': pathToFileURL(req.resolve('cordis-rc40')).href,
    '@deepseek-ai/cordis-plugin-loader': pathToFileURL(req.resolve('loader-rc40')).href,
    '@deepseek-ai/cordis-plugin-include': pathToFileURL(req.resolve('include-rc40')).href,
  }
  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (context.parentURL && RC40_OWNER_RE.test(context.parentURL) && specifier in remap) {
        return { url: remap[specifier], shortCircuit: true }
      }
      return nextResolve(specifier, context)
    },
  })
}

export async function loadRc40CordisModules() {
  ensureRc40ResolutionHooks()
  if (cache === undefined) {
    const [cordis, loader, include] = await Promise.all([
      import('cordis-rc40'),
      import('loader-rc40'),
      import('include-rc40'),
    ])
    cache = {
      Context: cordis.Context,
      Loader: loader.default ?? loader,
      Include: include.default ?? include,
      stringifyEntryYaml: include.stringifyEntryYaml,
    }
  }
  return cache
}
