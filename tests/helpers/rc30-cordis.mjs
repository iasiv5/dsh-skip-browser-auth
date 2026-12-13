// v5（0.3.0-rc.1）组合的宿主同版本 cordis 三件套装载器（§5.20 别名双轨）。
// 0.3.0-rc.1 宿主捆绑 cordis 4.2.0 / cordis-plugin-loader 1.2.0 /
// cordis-plugin-include 1.2.0；别名 devDep（cordis-rc30 / loader-rc30 /
// include-rc30）经惰性 import 模块级缓存提供——旧代际测试路径永不触碰这三个
// specifier（默认 compose 仍用仓库 devDep 4.0.4 三件，行为零变化）。
//
// 扁平 node_modules 下别名包内部仍 import 裸名 `@deepseek-ai/cordis` 与
// `@deepseek-ai/cordis-plugin-loader`（默认指向顶层 4.0.4 / 1.0.3，导致
// Context.root / EntryGroup.key 等私有 Symbol 与 cordis-rc30 4.2.0 分裂）。
// 用 Node 22.15+ / 24 同步 registerHooks 仅对 `*-rc30` / `*-rc301` 目录内的
// 发起方把这三个裸名重定向到对应 rc30 别名；旧代际包与插件本体不受影响。
import { createRequire, registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'

const RC30_OWNER_RE = /\/node_modules\/(?:loader-rc30|include-rc30|webserver-rc301|frontend-static-rc301|dsh-client-connection-rc301|dsh-client-connection-rc30)\//

let hooksInstalled = false
let cache

function ensureRc30ResolutionHooks() {
  if (hooksInstalled) return
  hooksInstalled = true
  const req = createRequire(import.meta.url)
  const remap = {
    '@deepseek-ai/cordis': pathToFileURL(req.resolve('cordis-rc30')).href,
    '@deepseek-ai/cordis-plugin-loader': pathToFileURL(req.resolve('loader-rc30')).href,
    '@deepseek-ai/cordis-plugin-include': pathToFileURL(req.resolve('include-rc30')).href,
  }
  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (context.parentURL && RC30_OWNER_RE.test(context.parentURL) && specifier in remap) {
        return { url: remap[specifier], shortCircuit: true }
      }
      return nextResolve(specifier, context)
    },
  })
}

export async function loadRc30CordisModules() {
  ensureRc30ResolutionHooks()
  if (cache === undefined) {
    const [cordis, loader, include] = await Promise.all([
      import('cordis-rc30'),
      import('loader-rc30'),
      import('include-rc30'),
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
