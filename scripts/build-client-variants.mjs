// 生成 profile-aware client dispatcher。
// 每个官方 client.js 已是最终 ModuleLoader wrapper；这里只抽取其 factory body，
// 保留各代际 bundle 字节内容，并由 host 注入的 profile global 做显式选择。
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const require = createRequire(import.meta.url)
const PLUGIN_ID = '@iasiv5/dsh-skip-browser-auth'
const PROFILE_GLOBAL = '__DSH_SKIP_BROWSER_AUTH_PROFILE__'

const VARIANTS = [
  {
    profileId: 'legacy-web-v1',
    label: 'rc12',
    specifier: '@deepseek-ai/dsh-client-connection/client',
  },
  {
    profileId: 'carrier-neutral-v2',
    label: 'rc15',
    specifier: 'dsh-client-connection-rc15/client',
  },
  {
    profileId: 'carrier-neutral-v3',
    label: 'rc17',
    specifier: 'dsh-client-connection-rc17/client',
  },
  {
    // 0.2.1 拆分了 client bundle（browser/node 两个入口，exports `./client`
    // 按 condition 二选一），而 require.resolve 的默认 conditions 命中 node
    // 入口。浏览器变体必须显式锚定 lib/client.browser.js——经 package.json
    // 定位包根后拼相对路径，不玩 conditions 游戏。
    profileId: 'carrier-neutral-v4',
    label: 'rc21',
    specifier: 'dsh-client-connection-rc21/package.json',
    clientFile: 'lib/client.browser.js',
  },
  {
    // 0.3.0-rc.1 起 lib/client.browser.js 改为 minified 单行重打包（0.2.2-rc.2
    // 已对 runtime bin.js 如此；0.3.0 扩展到 client bundle），factory/marker/
    // 锚点/收尾全部无空格形态，且文件以换行开头、尾部跟 sourceMappingURL
    // 注释——提取与 anchor 检查按 minified 分支走（§5.19/§5.20）。
    profileId: 'carrier-neutral-v5',
    label: 'rc30',
    specifier: 'dsh-client-connection-rc30/package.json',
    clientFile: 'lib/client.browser.js',
  },
  {
    // 0.4.0-rc.1 的 lib/client.browser.js 与 0.3.0-rc.1 字节一致（§5.27 审计：
    // 关联服务键迁移只落在 host 半区 lib/index.js，client bundle 零漂移），
    // 提取与 anchor 检查同 minified 分支。rc40 仍独立锚定 0.4.0-rc.1 的
    // client.browser.js——一代际一个构建输入，防上游在 0.4.0 线内重打包时
    // v5/v6 变体静默分叉。
    profileId: 'carrier-neutral-v6',
    label: 'rc40',
    specifier: 'dsh-client-connection-rc40/package.json',
    clientFile: 'lib/client.browser.js',
  },
]

function countOccurrences(text, needle) {
  return text.split(needle).length - 1
}

function readOfficialClient(specifier, clientFile) {
  let path
  if (clientFile !== undefined) {
    // 0.2.1+ 形态：specifier 指向 package.json，clientFile 为包内相对路径
    // （浏览器入口；require.resolve 默认 conditions 会命中 node 入口）。
    const manifestPath = require.resolve(specifier)
    path = join(dirname(manifestPath), clientFile)
  } else {
    path = require.resolve(specifier)
  }
  const source = readFileSync(path, 'utf8')
  const wrapper = 'window.__ModuleLoader__.load({'
  const minified = source.includes('factory:require=>{')
  const factoryMarker = minified ? 'factory:require=>{' : 'factory: (require) => {'
  const suffix = minified ? 'return module.exports}});' : '\n\t}\n});'
  if (!source.includes(wrapper)) throw new Error(`${specifier}: client must start with ModuleLoader wrapper`)
  if (countOccurrences(source, factoryMarker) !== 1) throw new Error(`${specifier}: factory marker must appear once`)
  const exportAnchor = minified ? 'exports.apply=apply' : 'exports.apply = apply'
  const injectAnchor = minified ? 'exports.inject=inject' : 'exports.inject = inject'
  for (const anchor of [exportAnchor, injectAnchor, 'return module.exports']) {
    if (countOccurrences(source, anchor) !== 1) {
      throw new Error(`${specifier}: anchor appears ${countOccurrences(source, anchor)} times: ${anchor}`)
    }
  }
  const factoryStart = source.indexOf(factoryMarker) + factoryMarker.length
  // factory body 不含任何闭合括号：pretty 形态止于 `return module.exports`
  // （闭合在 `\n\t}\n});` wrapper 尾）；minified 形态止于 `return module.exports`
  // （`}});` 的第一个 `}` 闭 factory 箭头体、第二个闭 load 参数对象——两个闭合
  // 都属 wrapper，切进 body 会让 dispatcher 包装多出一个 `}`（2026-12-12 实录：
  // 初版 minified 分支多切一层，lib/client.js 语法错、client-materialize 红）。
  const bodyEndAnchor = 'return module.exports'
  const factoryEnd = minified
    ? source.lastIndexOf(bodyEndAnchor) + bodyEndAnchor.length
    : source.lastIndexOf(suffix)
  if (factoryEnd <= factoryStart) throw new Error(`${specifier}: cannot isolate factory body`)
  return source.slice(factoryStart, factoryEnd)
}

const extracted = VARIANTS.map((variant) => ({
  ...variant,
  body: readOfficialClient(variant.specifier, variant.clientFile),
}))

const factoryBlocks = extracted.map((variant) => [
  `    // ${variant.label}: official ${variant.specifier} factory; selected only by an explicit host profile.`,
  `    if (profile === ${JSON.stringify(variant.profileId)}) {`,
  '      return ((require) => {' + variant.body + '\n      })(require)',
  '    }',
].join('\n')).join('\n')

const output = `window.__ModuleLoader__.load({\n\tid: ${JSON.stringify(PLUGIN_ID)},\n\tfactory: (require) => {\n\t\tconst profile = globalThis[${JSON.stringify(PROFILE_GLOBAL)}];\n${factoryBlocks}\n\t\t// dormant（desktop/未知 pair）：客户端静默 no-op，绝不 throw——休眠时宿主仍注入\n\t\t// client bundle，global 缺失，throw 会打断客户端启动链并炸宿主（0.3.9 desktop 事故）。\n\t\treturn { inject: [], apply: () => {} };\n\t}\n});\n`

const libDir = join(root, 'lib')
mkdirSync(libDir, { recursive: true })
writeFileSync(join(libDir, 'client.js'), output)

const written = readFileSync(join(libDir, 'client.js'), 'utf8')
if (countOccurrences(written, `id: ${JSON.stringify(PLUGIN_ID)}`) !== 1) {
  throw new Error('generated client must contain exactly one plugin registration id')
}
if (written.includes('id: "@deepseek-ai/dsh-client-connection"')) {
  throw new Error('generated client must not retain an official registration id')
}
if (!written.includes(PROFILE_GLOBAL)) throw new Error('generated client must mention the profile selector global')
console.log(`build-client-variants: ${extracted.map(({ label }) => label).join(', ')} factories generated`)
