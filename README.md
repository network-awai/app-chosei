# app-chosei — 日程調整

Chosei finds a time that suits several people. The organizer offers candidate slots,
each participant answers yes / maybe / no per slot, and a person confirms one slot.
Confirming creates the event in [Yotei](https://github.com/network-awai/app-yotei)
through Yotei's own `save-calendar-event` action; Chosei never copies the event type.

## Ontology

`ontology/chosei.oac.kotoba` (Pure Kotoba S-form, `kotoba/oac/v1`) is the only source of truth.

| Object type | What it is |
|---|---|
| `ChoseiRequest` | The request: title, organizer handle, length, deadline, `open` / `decided` / `cancelled`. |
| `CandidateSlot` | One candidate time (`active` / `removed`). |
| `Availability` | One participant's `yes` / `maybe` / `no` for one slot. |
| `ChoseiDecision` | The confirmed slot and the id of the Yotei `CalendarEvent` it created. |
| `ChoseiInvitation` | A consent-gated share or send; stores only a SHA-256 of the destination. |

Actions: `create-chosei-request`, `add-candidate-slot`, `remove-candidate-slot`,
`answer-availability`, `decide-chosei-slot` (→ Yotei `save-calendar-event`),
`cancel-chosei-request`, `send-chosei-invitation`.

Generated, never hand-edited: `osdk/ontology.mts` and `osdk/oac-contract.mts`
(by `osdk/project-ontology.mts`), then `osdk/ontology.json` and `osdk/sdk/`
(by `@osdk/maker` and `@osdk/generator` in `osdk/generate-sdk.mts`).

## Privacy and consent

- Records are PII-free: participants are opaque handles (`osdk/chosei-rules.mts`
  rejects anything that looks like an address, phone number or name), and invitation
  destinations are kept only as a digest.
- Sending to outside participants is external transmission and goes through the
  KOTOBA-164 consent-scope rule (`osdk/consent.mts`). A revocable share link is
  `explicit-per-operation` (needs a recorded consent digest that covers the send); an
  external send cannot be recalled, so it is `owner-only` and needs the user's own
  confirmation as well. Agents never send.

## Develop

```
pnpm --dir osdk install
pnpm --dir osdk run generate   # after editing ontology/chosei.oac.kotoba
pnpm --dir osdk run check      # drift checks, typecheck, tests
```
