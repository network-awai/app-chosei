# app-chosei — 日程調整

Chosei finds a time that suits several people. The organizer offers candidate slots,
each participant answers yes / maybe / no per slot, and a person confirms one slot.
Confirming creates the event in [Yotei](https://github.com/network-awai/app-yotei)
through Yotei's own `save-calendar-event` action; Chosei never copies the event type.

## Ontology

`ontology/chosei.oac.kotoba` (Pure Kotoba S-form, `kotoba/oac/v1`) is the only source of truth.

| Object type | What it is |
|---|---|
| `ChoseiRequest` | The request: title, organizer handle, length, answer deadline, optional recurrence (`weekly` / `biweekly` / `monthly`, 2–52 meetings), `open` / `decided` / `cancelled`. |
| `CandidateSlot` | One candidate time (`active` / `removed`). |
| `Availability` | One participant's `yes` / `maybe` / `no` for one slot. |
| `ChoseiParticipant` | Someone expected to answer: a renrakusaki `Person` (by `personId`) behind an opaque handle. |
| `ChoseiDecision` | The confirmed slot and the id of the Yotei `CalendarEvent` it created. |
| `ChoseiInvitation` | A consent-gated share link or send; stores only a SHA-256 of the destination. |
| `ChoseiReminder` | A consent-gated reminder to the participants who have not answered; stores only how many. |

Every type has create, change and delete actions, and every action has validation rules
(`osdk/domain-rules.mts`, fail-closed). Deciding a slot calls Yotei's `save-calendar-event`.
For a recurring request it also calls Yotei's `set-recurrence-rule`.
Answers close at the deadline, which can only move later. Reminders go only to
non-answerers, before the deadline, at most once a day.

Yotei `CalendarEvent` and renrakusaki `Person` are imported by api name and primary key
(Maker `importOntologyEntity`) and linked, never copied. The Functions
(`osdk/functions.mts`) are `bestSlot`, `slotTally`, `nonAnswerers` and
`requestsAwaitingAnswer`.

Generated, never hand-edited: `osdk/ontology.json`, `osdk/ontology-metadata.json`,
`osdk/sdk-manifest.json`, and `osdk/sdk/` (by `@osdk/maker` and `@osdk/generator`
in `osdk/generate-sdk.mts` from `osdk/ontology.mts`).

## Privacy and consent

- Records are PII-free: participants are opaque handles (`osdk/domain-rules.mts`
  rejects anything that looks like an address, phone number or name), and invitation
  destinations are kept only as a digest.
- Sending to outside participants is external transmission and goes through the
  canonical consent broker (`ui/src/consent.ts` and
  `ui/vendor/awai-ui/kotoba-client-runtime.js`). A revocable share link is
  `explicit-per-operation` and needs an approved consent record before it is sent.
  Agents never send outside.

## Develop

```
pnpm --dir ui install
pnpm --dir osdk run check      # SDK drift check, typecheck, and OSDK tests
```

The same checks run on the Awai CI (`awai-vm/osdk-check`, gad sandbox).
