# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.4] - 2026-12-10

### Fixed

- Vercel adapter step history and budget are initialized for each injection; historical calls after fallback no longer charge the new state.
- Tool names are stored as own properties, including `__proto__`; unconfigured states do not inherit tool lists from the object prototype.
- Synchronous guarded transitions reject if a reentrant transition changed the revision; rejected async guards passed to the synchronous API do not leak unhandled rejections.
- The LangChain wrapper's `onToolCall` type accepts the tool name required by repeated mode.

### Tests

- Cover state transitions and budget enforcement through AI SDK 7 `streamText`.

## [2.0.3] - 2026-11-13

### Fixed

- The Vercel adapter rejects duplicate tool names in the registry before building the `ToolSet`. A name can no longer be active through one entry while resolving to another entry's implementation.
- The fallback path resets the tool budget even if `onTransition` throws. The callback error still propagates; the state remains the fallback state.

### Changed

- CI runs `pnpm typecheck` on Node 20/22, not only during publish.

### Documentation

- `validateWith()` is documented as permissive: a schema without `safeParse` returns `{ ok: true }` without validating.
- `onTransition` is documented as synchronous; async persistence must not rely on it.
- `allowedTools` is documented as returning the configured array; do not mutate it.

### Notes

- No new runtime features.

## [2.0.2] - 2026-11-13

### Added

- VitePress documentation site in `site/` with a guide, native comparison, limitations and FAQ.
- Runnable examples in `examples/ai-sdk-7` and `examples/native-ai-sdk`.
- `SECURITY.md`, `CONTRIBUTING.md`, Dependabot configuration and repository metadata notes.
- Docs and examples workflows for GitHub Pages and package-consuming examples.

### Changed

- README repositioned around state-scoped tool availability, with explicit limits, FAQ and links to the docs and examples.
- GitHub/npm metadata and keywords aligned with the tool-gating niche.
- The Vercel adapter is described as maintained and contract-tested, not “official”; it is not affiliated with Vercel.
- Version references updated to `2.x`; the misleading `toMermaid()` diagram was removed from the README.
- Incomplete provider examples and `prompts` examples were removed or clarified.
- `onTransition` is documented as a post-commit notification, not a veto. Use `guard` to block a transition.
- Added a “Production integration” guide covering per-conversation instances, external persistence, distributed concurrency, authorization, retries and observability.

### Fixed

- `transitionToAsync()` now rejects an invalid state as a promise instead of throwing synchronously. `_setStateAsync()` follows the same contract.

### Notes

- `2.0.2` is published. It includes the `transitionToAsync()` error-delivery fix and documentation/examples changes; no new features.

## [2.0.1] - 2026-11-13

### Fixed

- El adaptador de Vercel ya no contabiliza una tool call del estado anterior dentro del presupuesto del estado nuevo después de `transitionTo()`. La revisión monotónica del FSM permite detectar el cambio y saltar las llamadas históricas.
- Test de regresión con `generateText` + `MockLanguageModelV3`, `loopShield.enabled` y `maxConsecutiveTools: 1`: `validate_dni` transiciona IDENTITY → BOOKING y `check_availability` sigue disponible.
- Test de no-regresión: el presupuesto se sigue aplicando cuando no hay cambio de estado.

### Notes

- `2.0.0` quedó etiquetada pero nunca se publicó en npm. `2.0.1` la reemplaza. El tag público `v2.0.0` no se mueve.

## [2.0.0] - 2026-11-13

### Added

- Auditoría técnica de `1.4.1` y checkpoint P0 en `docs/audits/`.
- `ROADMAP.md`, ADR de alcance y ADR de release 2.0.0.
- Guía de migración `docs/migrations/1.x-to-2.0.0.md`.
- Test de integración con `generateText` y `MockLanguageModelV3` que cruza IDENTITY → BOOKING.
- `pnpm typecheck` con tipos de estado literales y `ai@7`.
- Tests de gating en los cinco adaptadores, concurrencia async y contrato del budget.

### Changed

- `config.tools` es la autoridad del gating; los adaptadores filtran por `allowedTools`, `gates` y `condition`.
- El adaptador de Vercel usa un `ToolSet` estable y `prepareStep` devuelve `activeTools`; ya no muta `tools`.
- Las transiciones async obsoletas se rechazan con una revisión monotónica.
- `createFSM` devuelve `FSMPublic<S>`; `transitionTo` y `transitionToAsync` usan la unión literal de estados.
- El tool budget se documenta como admisión entre pasos; `onLoop` se dispara una vez por episodio; `repeated` exige nombre; el contador se resetea al cambiar de estado.
- El CI y `packageManager` usan pnpm 10.18.0 en Node 20/22.
- El runtime declara Node 20+.

### Fixed

- El adaptador de Vercel respeta `registry.gates` al calcular `activeTools`.
- El fallback resetea el shield y activa las tools del estado de emergencia.
- El job de Node 20 deja de fallar en `actions/setup-node@v4`.
- La suite ya no cuenta un step con varias tool calls como cero.

### Removed

- Los cinco `peerDependencies` de proveedores; el paquete no tiene peers ni dependencias de runtime.
- Soporte declarado de Node 18 (EOL).

### Breaking changes

- `config.tools` ahora manda sobre `registry.gates`.
- El adaptador de Vercel requiere AI SDK 7 y cambia la forma de `inject()`.
- Las transiciones async obsoletas producen error.
- `createFSM` devuelve `FSMPublic<S>` y oculta los métodos internos.
- Node 20+.

Ver `docs/migrations/1.x-to-2.0.0.md`.

## [1.4.1] - 2026-09-26

### Fixed

- Extensiones `.js` en imports relativos para resolución Node16 ESM.
- Validación de paquete con `publint` y `attw`.
- Workflow de CI con build, tests y validación de paquete.

### Documentation

- README actualizado para las features de `1.4.0`.
- Roadmap interno reconstruido.

## [1.4.0] - 2026-09-26

### Added

- Modos de loop shield: `consecutive` y `repeated`.
- Callback `onLoop` con metadata.
- `currentStateGroup` para estados `STATE:substate`.
- `transitionToAsync` y guards asíncronos.
- `createBaseAdapter` compartido por los adaptadores.

## [1.3.0] - 2026-09-26

### Added

- `fallbackState` para transiciones de emergencia.
- Tipos literales de estado con `const` generic.
- `guard` recibe `context` como tercer parámetro.

## [1.2.0] - 2026-09-26

### Added

- `onTransition`, `guard`, `prompts`, `snapshot`, `toMermaid` y `context`.
- `buildToolsForGate` y `validateWith`.
- Validación de snapshot y fallback.

## [1.0.0] - 2026-06-06

### Added

- `createFSM`, `buildToolsForGate`, `createLoopShield`.
- Adaptadores iniciales para Vercel AI SDK y OpenAI.
- Núcleo sin dependencias y licencia MIT.
