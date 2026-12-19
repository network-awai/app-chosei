# 調整 (app-chosei) — React screens

The Chosei workspace is a React implementation on the app's own generated OSDK client. It follows the Phase 0 shape: one Vite entry point, `OsdkProvider`, `OsdkThemeProvider`, `@osdk/react` hooks, `@osdk/react-components` primitives, and the `@awai/ui/react` adapter.

## Screens and states

- The workspace reads the generated `ChoseiRequest`, `CandidateSlot`, `Availability`, `ChoseiParticipant`, `ChoseiDecision`, and `ChoseiInvitation` Objects with `useOsdkObjects`; it does not construct a second client or hand-write a fetch.
- The editor and detail controls use `@osdk/react-components` `Dialog`/`ActionButton`/`SkeletonBar` and `@awai/ui/react` `Button`/`Card`/`Container`/`Field`/`Heading`/`Navigation`/`Stack`/`Status`.
- Loading, empty, denied, error, stale, and unknown are distinct states. Unconfirmed states do not display zero as a substitute for a value.
- Stories live beside the screen in `src/*.stories.tsx` for the single awai-os Storybook glob. Each story covers Light and Dark across the six states.
- Actions go through `useAction`, which runs `VALIDATE_ONLY` first and only applies the same parameters after a `VALID` receipt. Sharing is gated by the canonical `kotoba-client-runtime` broker, and no invitation is recorded without approval.
- The Android host compiles `packages/awai-system-bars/android` and calls `SystemBars.applyForUiMode` on creation and configuration changes. `App.tsx` applies `bind_native` once at the application root.

## Develop and test

```sh
pnpm install
pnpm test
pnpm run typecheck
pnpm run build
pnpm run test:osdk
```

The generated client in `../osdk/sdk` is not hand-edited. The local runtime in `../osdk/ontology-runtime.mts` validates and stores the Objects the generated Actions can write.
