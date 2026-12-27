// v6（0.4.0-rc.1）代际键形态守卫直调测试（§5.27 adapter 唯一新增 seam）。
//
// 0.4.0 的 ConnectionAuthentication 以冒号键 `connection:authentication` 注册
// （上游 cordis#383）；carrier-neutral-040 在 `new ConnectionAuthentication(ctx)`
// 之后断言该冒号键在位。守卫的可区分边界（诚实边界）：
//   - cordis < 4.3.0（无 .→: 规范化）：0.3.0 模块的点号键不会落成冒号键 →
//     守卫 fail loud（本文件 ① 的场景）；
//   - cordis 4.3.0（0.4.0 宿主捆绑）：规范化兼容会把 0.3.0 模块的点号键落成
//     冒号键 → 键形态在该组合下不可区分（P19 兼容层的已知盲区）；该组合在
//     真实宿主不可达（0.3.0 宿主捆绑 4.2.0），「0.4.0 宿主 + 0.3.0 模块」的
//     混合对由 apply 层 gate backstop 按 manifest 版本对 fail loud 兜底。
//   - 0.1.x/0.2.x 模块：ConnectionAuthentication 导出缺失或 0.2.x 方法在场
//     → 前置结构守卫 fail loud（030 同款）。
// 用真实 npm fixture 模块验证：
//   ① rc30（0.3.0-rc.1）connection 模块 + 仓库 devDep cordis 4.0.4 ⇒ throw
//      冒号键守卫错误；
//   ② rc401（0.4.0-rc.1）connection 模块 + cordis-rc40（4.3.0）⇒ runtime
//      就绪（adapterId/route/fetchHandler/trusted provider 全在位）；
//   ③ 未知版本对 → resolveActiveCompatibilityProfile ⇒ undefined（fail-closed
//      白名单语义不放松；已知负例的 N×N 全交叉由 gate.test.mjs 覆盖）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { Context as Context404 } from '@deepseek-ai/cordis'
import { Context as Context43 } from 'cordis-rc40'
import { createCarrierNeutral040Runtime } from '../../lib/adapters/carrier-neutral-040.js'
import { resolveActiveCompatibilityProfile } from '../../lib/compatibility.js'

const rc30Connection = await import('dsh-client-connection-rc30')
const rc40Connection = await import('dsh-client-connection-rc401')

/** adapter 直调输入：真 Context + waterfall 桩（宿主半区由组合套件覆盖）。 */
function makeInput(ContextCtor, module, trustedHosts = ['app.internal']) {
  // 真 cordis Context 自带 waterfall（守卫仅断言方法在场；不覆盖——cordis 内部
  // 的 internal/get、internal/set 瀑布也走同一方法，覆盖会打断服务访问）。
  const ctx = new ContextCtor()
  return {
    ctx,
    module,
    trustedHosts,
    auth: undefined,
    maxRequestBodyBytes: 300 * 1024 * 1024,
    profileId: 'carrier-neutral-v6',
  }
}

test('040 refuses the 0.3.0 module on a pre-4.3 cordis (dotted key ⇒ colon-form guard fails loud)', async (t) => {
  // 仓库 devDep cordis 4.0.4（≤0.2.0 代际捆绑线）无 .→: 规范化：0.3.0 模块的
  // ConnectionAuthentication 以点号键注册，冒号键缺席 ⇒ 040 守卫确定性报错。
  const input = makeInput(Context404, rc30Connection)
  assert.throws(
    () => createCarrierNeutral040Runtime(input),
    (error) => {
      assert.match(String(error.message), /colon-form "connection:authentication"/)
      assert.match(String(error.message), /0\.3\.0 generation mismatch/)
      return true
    },
    'a 0.3.0 connection module (dotted registry key) must not be silently served by the 0.4.0 adapter',
  )
})

test('040 serves the 0.4.0 module (colon key live, trusted provider registered, route ready)', async (t) => {
  const input = makeInput(Context43, rc40Connection)
  const runtime = createCarrierNeutral040Runtime(input)
  assert.equal(runtime.adapterId, 'carrier-neutral-040')
  assert.equal(runtime.route.kind, 'prefix')
  assert.equal(runtime.route.path, rc40Connection.API_PATH)
  assert.equal(runtime.route.auth, 'required')
  assert.equal(typeof runtime.route.handler, 'function')
  // fetchHandler 是对象形态（requestBodyMode 感知的 shared handler，两代一致）。
  assert.notEqual(runtime.fetchHandler, undefined)
  assert.equal(typeof runtime.fetchHandler, 'object')
  assert.equal(typeof runtime.fetchHandler.requestBodyMode, 'function')
  // trusted provider 就位：经 inject 作用域读冒号键 registry（cordis 访问权限
  // 契约），确认 trusted provider 是唯一凭据权威（直调形态无官方
  // authentication-token 竞争者）。
  await input.ctx.inject(['connection:authentication'], async (scope) => {
    const registry = scope['connection:authentication']
    assert.notEqual(registry, undefined)
    assert.equal(typeof registry.register, 'function')
    // registry 可再次注册（provider set 语义；cordis 4.3.0 的 ctx.effect 返回
    // 对象形态 disposer，生命周期由 ctx 接管——只断言注册动作返回非空值）。
    const dispose = registry.register({ authenticate: () => null })
    assert.notEqual(dispose, undefined)
    assert.notEqual(dispose, null)
  })
  // token 清理与 entry-url listener 已注册（webserver/request、webserver/entry-url）：
  // listener 行为由组合套件（active-generations rc401 全链路）覆盖，直调形态
  // 以 registry/provider 与 route 形态为判定面。
})

test('unknown version pair stays fail-closed (no adapter is offered)', () => {
  assert.equal(resolveActiveCompatibilityProfile('0.9.9-rc.1', '0.9.9-rc.1', 'web'), undefined)
  // 跨代际混合同样无匹配（白名单只认完整精确对）。
  assert.equal(resolveActiveCompatibilityProfile('0.4.0-rc.1', '0.3.0-rc.5', 'web'), undefined)
  assert.equal(resolveActiveCompatibilityProfile('0.3.0-rc.5', '0.4.0-rc.1', 'web'), undefined)
  // 已知 pair 在 v6 上的正例（对照）。
  assert.equal(resolveActiveCompatibilityProfile('0.4.0-rc.1', '0.4.0-rc.1', 'web')?.id, 'carrier-neutral-v6')
})
