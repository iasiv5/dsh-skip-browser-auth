/**
 * Compatibility generations for the DSH BrowserAuth replacement.
 *
 * A profile is the unit of compatibility: a complete runtime/connection
 * version pair plus the host/client implementation generation that knows how
 * to serve it. Do not replace this table with independent version `includes`
 * checks: a runtime from one generation and a connection package from another
 * generation must never activate together.
 */

export type CompatibilityStatus = 'active' | 'candidate'
export type HostAdapterKind = 'legacy-web' | 'carrier-neutral' | 'carrier-neutral-017' | 'carrier-neutral-021' | 'carrier-neutral-030' | 'carrier-neutral-040'
export type ClientVariant = 'rc12' | 'rc15' | 'rc17' | 'rc21' | 'rc30' | 'rc40'

/**
 * 运行时宿主形态（host profile）：web = 通用 Web runtime；desktop = 内置
 * `@deepseek-ai/dsh-desktop-host` 的桌面 runtime。当前策略 web-only：desktop 一律
 * dormant（docs/COMPATIBILITY.md §7）。
 */
export type HostProfile = 'web' | 'desktop'

/**
 * BrowserAuth stub semantics consumed by a profile's host generation.
 *
 * - `root`: 0.1.2/0.1.5 generation — the app lives at `/`; the token-clean
 *   redirect targets `/` and `authenticatedUrl` rewrites the pathname to `/`.
 * - `mount-preserving`: 0.1.7 generation — the app may be mounted at a
 *   sub-path; the redirect targets the directory-relative `./` and
 *   `authenticatedUrl` preserves the caller's mount.
 */
export type BrowserAuthSemantics = 'root' | 'mount-preserving'

export interface CompatibilityPair {
  readonly runtime: string
  readonly connection: string
}

export const COMPATIBILITY_PROFILES = [
  {
    id: 'legacy-web-v1',
    pairs: [{ runtime: '0.1.2-rc.1', connection: '0.1.2-rc.1' }],
    hostAdapter: 'legacy-web',
    clientVariant: 'rc12',
    requiresRecoveryGlobal: false,
    browserAuthSemantics: 'root',
    hostProfiles: ['web'],
    status: 'active',
  },
  {
    id: 'carrier-neutral-v2',
    // 0.1.5-rc.2 joined this generation after a byte-level audit: every anchor
    // package the gate probes (@deepseek-ai/dsh, dsh-client-connection,
    // dsh-host-webserver, dsh-web-app) ships rc.1-identical code and only bumps
    // manifest versions/dependency ranges. See docs/COMPATIBILITY.md §6.
    pairs: [
      { runtime: '0.1.5-rc.1', connection: '0.1.5-rc.1' },
      { runtime: '0.1.5-rc.2', connection: '0.1.5-rc.2' },
    ],
    hostAdapter: 'carrier-neutral',
    clientVariant: 'rc15',
    requiresRecoveryGlobal: true,
    browserAuthSemantics: 'root',
    hostProfiles: ['web'],
    // Promoted after the carrier-neutral host/client adapter and fixture path
    // are implemented; real deployment validation remains documented separately.
    status: 'active',
  },
  {
    // 0.1.7 is a real contract change from 0.1.5, not a republish: the shared /api
    // route admits through the new OperatorPeer (`admit()`) and wraps the
    // bridge in the `connection/request` waterfall; BrowserAuth consumption
    // becomes mount-preserving; the browser client bundle is rewritten. Audited
    // package-by-package in docs/COMPATIBILITY.md §5.4.
    //
    // 0.1.7-rc.1 joined this generation after a byte-level audit (§5.5): every
    // package the replacement touches (dsh-client-connection lib/+client/,
    // dsh-host-webserver, dsh-scope, dsh-host-frontend-static) ships rc.2-identical
    // code, the web-app patch's connection row is field-identical, and the runtime
    // diff is chunk-hash renames plus diagnostics-only boot changes. The rc17
    // client variant therefore serves both pairs, selected by this one profile id.
    //
    // 0.2.0-rc.1 joined for the same reason (§5.6): despite the minor bump it is
    // a dependency-alignment republish on every surface the replacement probes
    // or serves — lib/+client/ byte-identical in all anchor packages, the
    // official patch's connection row field-identical, and the only code diffs
    // (dsh-app-boot OPTIONAL_BUNDLES, web-app patch telemetry/schedule rows)
    // never intersect the connection contract. No second 0.1.x-line build input
    // is introduced: the rc17 client variant keeps anchoring at 0.1.7-rc.2.
    //
    // 0.2.0-rc.2 joined for the same reason (§5.7): another dependency-alignment
    // republish on the contract face — lib/+client/ byte-identical in all anchor
    // packages (web-app's whole diff is package.json, so cordis.patch.yml and its
    // connection row are byte-identical too) — plus unrelated Desktop-only
    // plugin-management CLI changes in the runtime (bin.js, lib/types/*.d.ts) and
    // a ModuleLoader chunk-hash rename whose 34 changed lines all sit in that CLI
    // area with resolveSync usage line-identical. rc17 keeps anchoring at
    // 0.1.7-rc.2; no second 0.2.x-line build input is introduced.
    //
    // 0.2.1-rc.1 does NOT join this generation (§5.8): unlike every rc.2-style
    // republish it is a real contract change on the replacement face —
    // OperatorPeer reworked into per-request Peer instances with principals,
    // the shared-route bridge threading admission.peer into fetch, a new
    // /connect exact channel (authorizeConnect), the client bundle split into
    // browser/node entries, and the official patch's connection row moving
    // from the webRuntime to the webStartup service. It therefore starts the
    // carrier-neutral-v4 generation below (docs/COMPATIBILITY.md §5.2/§5.9).
    id: 'carrier-neutral-v3',
    pairs: [
      { runtime: '0.1.7-rc.1', connection: '0.1.7-rc.1' },
      { runtime: '0.1.7-rc.2', connection: '0.1.7-rc.2' },
      { runtime: '0.2.0-rc.1', connection: '0.2.0-rc.1' },
      { runtime: '0.2.0-rc.2', connection: '0.2.0-rc.2' },
    ],
    hostAdapter: 'carrier-neutral-017',
    clientVariant: 'rc17',
    requiresRecoveryGlobal: true,
    browserAuthSemantics: 'mount-preserving',
    hostProfiles: ['web'],
    // Promoted together with the adapter/client implementation; the fixture
    // composition suite and the real 0.1.7-rc.2 deployment checklist are the
    // promotion evidence (docs/COMPATIBILITY.md §5.4, docs/DESIGN.md).
    status: 'active',
  },
  {
    // 0.2.1-rc.1 starts its own generation (§5.8 audit → §5.2 new generation):
    // the official apply wiring it must replicate is admit() → waterfall →
    // bridge(req, res, fetchHandler, admission.peer, maxRequestBodyBytes) plus
    // the new exact /connect route (connection.authorizeConnect). The
    // HostConnectionService constructor (ctx, trustedHosts, browserAuth) is
    // unchanged, but the patch row serving this generation reads trustedHosts
    // from the webStartup service (webRuntime is gone upstream; the official
    // 0.2.1 patch row made the same move and narrows trustedHosts to the
    // explicit invocation authorities). The rc21 client variant anchors at the
    // official browser entry lib/client.browser.js of 0.2.1-rc.1 — no other
    // generation shares this build input.
    //
    // 0.2.1-rc.2 joined this generation after a tarball audit (§5.10): another
    // rc.2-style republish on the contract face — connection/webserver/scope/
    // frontend-static/app-boot/runtime ship manifest-only bumps, invariants
    // remains unpublished on both sides, and web-app's whole patch diff is one
    // ADDED row (ui-deepseek-model-label-1017) with the connection row
    // field-identical. rc21 keeps anchoring at 0.2.1-rc.1; no second 0.2.1-line
    // build input is introduced.
    //
    // 0.2.1-rc.3 joined this generation after a tarball audit (§5.11): another
    // rc.2-style republish on the contract face — connection/webserver/scope/
    // frontend-static/app-boot/runtime ship manifest-only bumps, invariants
    // remains unpublished on both sides, and web-app's whole patch diff is one
    // ADDED row (entry-customization) with the connection row field-identical
    // and presets/ byte-identical. rc21 keeps anchoring at 0.2.1-rc.1; no
    // second 0.2.1-line build input is introduced.
    //
    // 0.2.1-rc.4 joined this generation after a tarball audit (§5.12): a pure
    // rc.2-style republish on the contract face — every anchor package
    // (connection/webserver/scope/frontend-static/app-boot/web-app/runtime)
    // ships manifest-only bumps, invariants remains unpublished on both sides,
    // and web-app's patch diff is empty for the first time in the 0.2.1 line
    // (no ADDED rows at all, connection row field-identical). rc21 keeps
    // anchoring at 0.2.1-rc.1; no second 0.2.1-line build input is introduced.
    //
    // 0.2.1-rc.5 joined this generation after a tarball audit (§5.13): another
    // pure rc.2-style republish on the contract face — every anchor package
    // (connection/webserver/scope/frontend-static/app-boot/web-app/runtime)
    // ships manifest-only bumps, invariants remains unpublished on both sides,
    // and web-app's patch diff stays empty for a second consecutive round
    // (connection row field-identical). rc21 keeps anchoring at 0.2.1-rc.1;
    // no second 0.2.1-line build input is introduced.
    //
    // 0.2.2-rc.1 joined this generation after a per-dimension tarball audit
    // (§5.14): the mechanical grader returned CONTRACT-CHANGED (unpaired locale
    // files plus real webserver/frontend-static/app-boot diffs), but every
    // §5.1 admission condition holds on the replacement face — connection
    // lib/index.js and lib/client.browser.js are byte-identical (client types
    // add an optional resolveAsset? only), the official patch's connection row
    // is field-identical, and the surrounding diffs are additive or
    // internal-only: the webserver keeps handler-route dispatch line-identical
    // (resource routes are a new parallel path), frontend-static still drives
    // the same authorizeIndex(request, res-shim) truthy/falsy contract against
    // the official browserPeer the replacement instantiates, app-boot's new
    // dsh.bundle.platforms field is optional (omission allows every platform),
    // and the runtime diff is chunk-hash renames with the loader resolveSync
    // seam line-identical. The real 0.2.2-rc.1 fixture composition exercises
    // the new webserver/frontend-static packages directly (§5.14 item 5).
    // rc21 keeps anchoring at 0.2.1-rc.1; no second build input is introduced.
    //
    // 0.2.2-rc.2 joined this generation after a packaging-layer tarball audit
    // (§5.15): the mechanical grader returned CONTRACT-CHANGED again, but every
    // block is packaging — rc.2 tarballs ship sourcemaps plus src/ for every
    // anchor package, and client.browser.js / runtime bin.js are minified
    // re-bundles of the same contract. Every §5.1 admission condition holds on
    // the replacement face — connection lib/index.js and lib/client.node.js are
    // byte-identical, the minified client re-bundle instantiates a connection
    // handle structurally equal to rc.1's (vm probe: same export set, inject,
    // ModuleLoader id, __DSH_TRANSPORT__/__DSH_CONNECTION_RECOVERY__ globals and
    // handle keys; multipart binary parsing already existed in rc.1), client
    // types are byte-identical, the official patch's connection row is
    // field-identical, and app-boot's diffs are the wsl bundle-platform
    // admission plus .env endpoint names (review-class; compatibility-preflight
    // pre-existed in rc.1). The runtime diff is the userAgentProfile marker plus
    // content-changed chunk renames with the loader resolveSync seam
    // line-identical (4/4). The real 0.2.2-rc.2 fixture composition exercises
    // the packages directly (§5.15 item 5).
    // rc21 keeps anchoring at 0.2.1-rc.1; no second build input is introduced.
    //
    // 0.2.2-rc.3 joined this generation on a clean RE-PUBLISH grade (§5.16):
    // every anchor package (connection/webserver/scope/frontend-static/app-boot/
    // web-app/runtime) ships manifest/docs-only bumps, invariants remains
    // unpublished on both sides, and web-app's patch diff stays empty for a
    // third consecutive round (connection row field-identical). rc21 keeps
    // anchoring at 0.2.1-rc.1; no second build input is introduced.
    //
    // 0.2.2-rc.4 joined this generation on a REPUBLISH-WITH-REVIEW grade (§5.17):
    // every anchor package ships manifest/docs-only bumps (connection/webserver/
    // scope/frontend-static/app-boot/web-app; invariants unpublished on both
    // sides), web-app's patch stays byte-identical, and the runtime's only
    // non-manifest change is a new upgrade-guide note (streamed content-refusal
    // error code MALFORMED_RESPONSE → CONTENT_REFUSED, LLM error-classification
    // surface, outside the connection/BrowserAuth replacement face). rc21 keeps
    // anchoring at 0.2.1-rc.1; no second build input is introduced.
    //
    // 0.2.2-rc.5 joined this generation on a REPUBLISH-WITH-REVIEW grade (§5.18):
    // every anchor package ships manifest/docs-only bumps (connection/webserver/
    // scope/frontend-static/app-boot/web-app; invariants unpublished on both
    // sides), web-app's patch stays byte-identical, and the runtime's only
    // non-manifest change is a new upgrade-guide note (web-search provider
    // default now routes per model provider instead of pinning
    // deepseek-search-api — composition default face, outside the
    // connection/BrowserAuth replacement face). rc21 keeps anchoring at
    // 0.2.1-rc.1; no second build input is introduced.
    id: 'carrier-neutral-v4',
    pairs: [
      { runtime: '0.2.1-rc.1', connection: '0.2.1-rc.1' },
      { runtime: '0.2.1-rc.2', connection: '0.2.1-rc.2' },
      { runtime: '0.2.1-rc.3', connection: '0.2.1-rc.3' },
      { runtime: '0.2.1-rc.4', connection: '0.2.1-rc.4' },
      { runtime: '0.2.1-rc.5', connection: '0.2.1-rc.5' },
      { runtime: '0.2.2-rc.1', connection: '0.2.2-rc.1' },
      { runtime: '0.2.2-rc.2', connection: '0.2.2-rc.2' },
      { runtime: '0.2.2-rc.3', connection: '0.2.2-rc.3' },
      { runtime: '0.2.2-rc.4', connection: '0.2.2-rc.4' },
      { runtime: '0.2.2-rc.5', connection: '0.2.2-rc.5' },
    ],
    hostAdapter: 'carrier-neutral-021',
    clientVariant: 'rc21',
    requiresRecoveryGlobal: true,
    browserAuthSemantics: 'mount-preserving',
    hostProfiles: ['web'],
    status: 'active',
  },
  {
    // 0.3.0-rc.1 starts its own generation (§5.19 audit → §5.2 new generation):
    // the third real contract change after 0.1.7 and 0.2.1. Upstream moved the
    // entire BrowserAuth implementation out of the connection package into the
    // new @deepseek-ai/dsh-host-authentication-token plugin (the official patch
    // row `authentication-token` right after `connection`), reworked admission
    // into a pluggable pipeline — the webserver now authenticates every route
    // through its `auth` field (default "required") and bails the
    // `webserver/authorize` event, the connection service registers that
    // listener and reads credentials from the new `connection.authentication`
    // service (constructor `(ctx, trustedHosts)`, third browserAuth parameter
    // gone, `inject` shrunk from ["credentials"] to []), and the /connect
    // channel plus authorizeIndex/authenticatedUrl/publishPeer all moved out of
    // the connection package. The browser bundle no longer consumes the
    // __DSH_CONNECTION_RECOVERY__ global (recovery now travels through the
    // host-synced volatile config), so this generation drops the recovery
    // global injection. The carrier-neutral-030 adapter replicates the
    // official 0.3.0 apply wiring — ConnectionAuthentication registry +
    // HostConnectionService two-arg construction + authorize listener +
    // /api route with auth:"required" and a (req, res, peer) handler — and
    // replaces the cookie credential provider with a trusted-network provider
    // that admits the owner browserPeer behind the unchanged request trust
    // fence. The rc30 client variant anchors at the official minified
    // lib/client.browser.js of 0.3.0-rc.1; no other generation shares this
    // build input.
    //
    // 0.3.0-rc.2 joined this generation after a per-file tarball audit
    // (§5.23): the mechanical grader returned CONTRACT-CHANGED, but every
    // block is the computer-use (CUA) feature line or packaging form —
    // client-connection lib/ (including the rc30 build anchor
    // lib/client.browser.js) is byte-identical, webserver/scope/frontend-static
    // ship manifest-only bumps, the web-app main patch is byte-identical with a
    // field-identical connection row (its only new file cua.patch.yml is a
    // separate computer-use preset without connection rows), app-boot swaps the
    // inlined yaml dist for the npm yaml import with parseEntryYaml/!!js
    // customTags line-identical plus a migrate-cua hook that early-returns
    // unless the profile explicitly opted into the retired dsh-cua-bundle, and
    // the runtime ships lib/src untouched with docs-only changes. rc30 keeps
    // anchoring at 0.3.0-rc.1; no second 0.3.0-line build input is introduced.
    //
    // 0.3.0-rc.3 joined this generation after a per-file tarball audit
    // (§5.24): the mechanical grader returned CONTRACT-CHANGED on docs-only
    // drift — the runtime ships lib/ and src/ untouched and its 17 changed
    // files are all docs/images plus the new v0.3.0-rc.2 upgrade-guide tree;
    // client-connection, host-webserver, scope, host-frontend-static and
    // app-boot ship manifest-only bumps (invariants stayed unpublished on
    // both sides); the web-app main patch differs only by two appended preset
    // rows in presets/chat.patch.yml with a field-identical connection row.
    // rc30 keeps anchoring at 0.3.0-rc.1; no second 0.3.0-line build input is
    // introduced.
    //
    // 0.3.0-rc.4 joined this generation after a per-file tarball audit
    // (§5.25): the mechanical grader returned RE-PUBLISH (exit 0) — every
    // anchor package (dsh, client-connection, host-webserver, scope,
    // host-frontend-static, app-boot, web-app) ships package.json/README/docs
    // differences only, with invariants still unpublished on both sides, so
    // the replacement surfaces carry zero code drift. rc30 keeps anchoring at
    // 0.3.0-rc.1; no second 0.3.0-line build input is introduced.
    //
    // 0.3.0-rc.5 joined this generation after a per-file tarball audit
    // (§5.26): the mechanical grader returned RE-PUBLISH (exit 0) again —
    // every anchor package (benchmark 0.3.0-rc.4) ships package.json/README/
    // docs differences only, with invariants still unpublished on both sides.
    // The upstream source compare (dsh-v0.3.0-rc.4...rc.5) touches ui-tool,
    // a webworker-runtime test fixture and an e2e preview test only — none of
    // them on the replacement surfaces (webServer inject, webserver/
    // index-inject, attachments inject). rc30 keeps anchoring at 0.3.0-rc.1;
    // no second 0.3.0-line build input is introduced.
    id: 'carrier-neutral-v5',
    pairs: [
      { runtime: '0.3.0-rc.1', connection: '0.3.0-rc.1' },
      { runtime: '0.3.0-rc.2', connection: '0.3.0-rc.2' },
      { runtime: '0.3.0-rc.3', connection: '0.3.0-rc.3' },
      { runtime: '0.3.0-rc.4', connection: '0.3.0-rc.4' },
      { runtime: '0.3.0-rc.5', connection: '0.3.0-rc.5' },
    ],
    hostAdapter: 'carrier-neutral-030',
    clientVariant: 'rc30',
    requiresRecoveryGlobal: false,
    browserAuthSemantics: 'mount-preserving',
    hostProfiles: ['web'],
    status: 'active',
  },
  {
    // 0.4.0-rc.1 starts its own generation (docs/COMPATIBILITY.md §5.27 audit →
    // §5.2 new generation): the fourth real contract change after 0.1.7/0.2.1/
    // 0.3.0. The replacement face is otherwise identical to 0.3.0 — the
    // connection package ships a 28-line diff of which 6 lines are the Cordis
    // associated-service-key rename (`connection.authentication` →
    // `connection:authentication`, upstream cordis#383) plus a doc-comment
    // rewrite of the fence block, `lib/client.browser.js`/`lib/client.node.js`
    // are byte-identical to 0.3.0-rc.1, host-webserver/host-frontend-static
    // ship comment-only diffs, and host-authentication-token's only code
    // change is the same key rename. The HostConnectionService constructor
    // stays `(ctx, trustedHosts)`, the webserver/authorize listener, the /api
    // route (auth:"required", (req,res,peer) handler), the waterfall bridge
    // call, the ConnectionAuthentication registry and the official web-app
    // patch's connection row (`inject:[webStartup]`, `trustedHosts:
    // !!js ctx.webStartup.trustedHosts`) are field-identical. The
    // carrier-neutral-040 adapter therefore replicates the 0.3.0 apply wiring
    // with one addition: a generation seam guard asserting the
    // `connection:authentication` colon-form registry key is live after
    // `new ConnectionAuthentication(ctx)` — a 0.3.0 module would have
    // registered the legacy dotted key and fails loud instead of silently
    // serving the wrong generation. The rc40 client variant anchors at the
    // official minified lib/client.browser.js of 0.4.0-rc.1 (byte-identical
    // input to rc30, but anchored per the one-build-input-per-generation
    // convention).
    //
    // 0.4.0-rc.2 joined this generation after a per-file tarball audit
    // (§5.28): the mechanical grader returned REPUBLISH-WITH-REVIEW (exit 0)
    // against 0.4.0-rc.1 — six anchor packages (client-connection,
    // host-webserver, scope, host-frontend-static, app-boot, web-app) ship
    // package.json/README/docs differences only (client-connection lib/
    // index.js, client.browser.js, client.node.js are byte-identical),
    // invariants stays unpublished on both sides, and the runtime package
    // carries 0 code file diffs (only adding docs/upgrade-guide/v0.4.0-rc.2/
    // new-text-file-permissions/ markdown guides). rc40 keeps anchoring at
    // 0.4.0-rc.1; no second 0.4.0-line build input is introduced.
    id: 'carrier-neutral-v6',
    pairs: [
      { runtime: '0.4.0-rc.1', connection: '0.4.0-rc.1' },
      { runtime: '0.4.0-rc.2', connection: '0.4.0-rc.2' },
    ],
    hostAdapter: 'carrier-neutral-040',
    clientVariant: 'rc40',
    requiresRecoveryGlobal: false,
    browserAuthSemantics: 'mount-preserving',
    hostProfiles: ['web'],
    // §5.2 step 1: enter as candidate; promoted to active together with the
    // adapter/client implementation and the fixture composition evidence.
    status: 'active',
  },
] as const

export type CompatibilityProfile = typeof COMPATIBILITY_PROFILES[number]
export type CompatibilityProfileId = CompatibilityProfile['id']

/**
 * The §5.9 generation id: the only profile whose bundle patch row injects the
 * `webStartup` service (upstream renamed webRuntime → webStartup in 0.2.1).
 * The row-binding expressions in gate.ts partition the active profile ids by
 * this constant so exactly one inserted row can activate per host generation.
 */
export const CARRIER_NEUTRAL_V4_PROFILE_ID: CompatibilityProfileId = 'carrier-neutral-v4'

/**
 * The §5.20 generation id (0.3.0+): the only profile whose row binding admits
 * the third bundle-patch row `trusted-connection-030`. Its inject face equals
 * the 0.2.1 row (webStartup — the official 0.3.0 connection row still injects
 * `webStartup` and reads `ctx.webStartup.trustedHosts`), so the rows are
 * separated purely by the row-binding profile-id sets in gate.ts.
 */
export const CARRIER_NEUTRAL_V5_PROFILE_ID: CompatibilityProfileId = 'carrier-neutral-v5'

/**
 * The §5.27 generation id (0.4.0+): the profile whose inserted bundle-patch row
 * is `trusted-connection-040`. Its inject face equals the 0.2.1/0.3.0 rows (the
 * official 0.4.0 connection row still injects `webStartup` and reads
 * `ctx.webStartup.trustedHosts`), so the rows are separated purely by the
 * row-binding profile-id sets in gate.ts.
 */
export const CARRIER_NEUTRAL_V6_PROFILE_ID: CompatibilityProfileId = 'carrier-neutral-v6'

/** All exact versions represented by profiles, for diagnostics and fixtures. */
export const GATE_VERSIONS = [...new Set(
  COMPATIBILITY_PROFILES.flatMap((profile) => profile.pairs.flatMap((pair) => [pair.runtime, pair.connection])),
)] as readonly string[]

/** Backward-compatible internal alias for the original 0.1.2 build/test pin. */
export const GATE_VERSION = GATE_VERSIONS[0]

/** Profile ids whose host/client implementations are currently safe to activate. */
export const ACTIVE_COMPATIBILITY_PROFILE_IDS = COMPATIBILITY_PROFILES
  .filter((profile) => profile.status === 'active')
  .map((profile) => profile.id) as readonly CompatibilityProfileId[]

/** Resolve a complete runtime/connection pair, including candidate profiles. */
export function resolveCompatibilityProfile(
  runtimeVersion: unknown,
  connectionVersion: unknown,
): CompatibilityProfile | undefined {
  if (typeof runtimeVersion !== 'string' || typeof connectionVersion !== 'string') return undefined
  return COMPATIBILITY_PROFILES.find((profile) => profile.pairs.some((pair) =>
    pair.runtime === runtimeVersion && pair.connection === connectionVersion))
}

/** Resolve only a profile whose implementation is promoted to active AND whose
 *  hostProfiles admit the given host profile（未知宿主形态一律无匹配，fail-closed）。 */
export function resolveActiveCompatibilityProfile(
  runtimeVersion: unknown,
  connectionVersion: unknown,
  hostProfile: HostProfile,
): CompatibilityProfile | undefined {
  const profile = resolveCompatibilityProfile(runtimeVersion, connectionVersion)
  return profile?.status === 'active' && (profile.hostProfiles as readonly string[]).includes(hostProfile)
    ? profile
    : undefined
}

export function isActiveCompatibilityProfileId(value: unknown): value is CompatibilityProfileId {
  return typeof value === 'string' && (ACTIVE_COMPATIBILITY_PROFILE_IDS as readonly string[]).includes(value)
}

/** Small JSON-safe table embedded into the Loader `!!js` expression. */
export const GATE_PROFILE_TABLE = COMPATIBILITY_PROFILES.map(({ id, pairs, hostProfiles }) => ({ id, pairs, hostProfiles }))
