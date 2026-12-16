<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# network-awai/app-chosei — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.network-awai-app-chosei-v1`
- **Display Name**: Chosei Scheduling Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `choseiSchedulingToRepositoryAnchor` -> `gov.RepositoryAnchor`, `choseiSchedulingToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 2 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `ChoseiRequest` (PK: `requestId`) — A request to find a time that suits several participants, including title, organizer handle, duration, answer deadline, and optional recurrence settings.
- `CandidateSlot` (PK: `slotId`) — One candidate time offered within a scheduling request, with a start time, duration, and lifecycle status.
- `Availability` (PK: `availabilityId`) — One participant's yes, maybe, or no answer for one candidate slot.
- `ChoseiParticipant` (PK: `participantId`) — A person expected to answer availability for a scheduling request, linked to a renrakusaki Person by personId behind an opaque handle.
- `ChoseiDecision` (PK: `decisionId`) — The confirmed slot and the id of the Yotei CalendarEvent it created, representing the final outcome of a scheduling request.
- `ChoseiInvitation` (PK: `invitationId`) — A consent-gated share link that invites a person to participate in a scheduling request.
