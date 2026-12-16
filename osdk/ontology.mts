import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objChoseiRequest = defineObject({
  apiName: "ChoseiRequest",
  displayName: "Chosei Request",
  pluralDisplayName: "Chosei Requests",
  description: "A request to find a time that suits several participants, including title, organizer handle, duration, answer deadline, and optional recurrence settings.",
  primaryKeyPropertyApiName: "requestId",
  titlePropertyApiName: "requestId",
  implementsInterfaces: interfaceMapping,
  properties: {
    requestId: str(),
    title: str(),
    organizerHandle: str(),
    durationMinutes: int(),
    status: str(),
    answerDeadlineAt: ts(),
    actorKind: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCandidateSlot = defineObject({
  apiName: "CandidateSlot",
  displayName: "Candidate Slot",
  pluralDisplayName: "Candidate Slots",
  description: "One candidate time offered within a scheduling request, with a start time, duration, and lifecycle status.",
  primaryKeyPropertyApiName: "slotId",
  titlePropertyApiName: "slotId",
  implementsInterfaces: interfaceMapping,
  properties: {
    slotId: str(),
    requestId: str(),
    startsAt: ts(),
    durationMinutes: int(),
    status: str(),
    actorKind: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objAvailability = defineObject({
  apiName: "Availability",
  displayName: "Availability Answer",
  pluralDisplayName: "Availability Answers",
  description: "One participant's yes, maybe, or no answer for one candidate slot.",
  primaryKeyPropertyApiName: "availabilityId",
  titlePropertyApiName: "availabilityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    availabilityId: str(),
    participantId: str(),
    slotId: str(),
    answer: str(),
    answeredAt: ts(),
    actorKind: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objChoseiParticipant = defineObject({
  apiName: "ChoseiParticipant",
  displayName: "Chosei Participant",
  pluralDisplayName: "Chosei Participants",
  description: "A person expected to answer availability for a scheduling request, linked to a renrakusaki Person by personId behind an opaque handle.",
  primaryKeyPropertyApiName: "participantId",
  titlePropertyApiName: "participantId",
  implementsInterfaces: interfaceMapping,
  properties: {
    participantId: str(),
    requestId: str(),
    personId: str(),
    handle: str(),
    invitedAt: ts(),
    actorKind: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objChoseiDecision = defineObject({
  apiName: "ChoseiDecision",
  displayName: "Chosei Decision",
  pluralDisplayName: "Chosei Decisions",
  description: "The confirmed slot and the id of the Yotei CalendarEvent it created, representing the final outcome of a scheduling request.",
  primaryKeyPropertyApiName: "decisionId",
  titlePropertyApiName: "decisionId",
  implementsInterfaces: interfaceMapping,
  properties: {
    decisionId: str(),
    requestId: str(),
    slotId: str(),
    calendarEventId: str(),
    decidedAt: ts(),
    actorKind: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objChoseiInvitation = defineObject({
  apiName: "ChoseiInvitation",
  displayName: "Chosei Invitation",
  pluralDisplayName: "Chosei Invitations",
  description: "A consent-gated share link that invites a person to participate in a scheduling request.",
  primaryKeyPropertyApiName: "invitationId",
  titlePropertyApiName: "invitationId",
  implementsInterfaces: interfaceMapping,
  properties: {
    invitationId: str(),
    requestId: str(),
    shareToken: str(),
    sentAt: ts(),
    revokedAt: ts(),
    actorKind: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkRequestHasCandidateSlots = defineLink({
  apiName: "requestHasCandidateSlots",
  one: {
    object: objChoseiRequest,
    metadata: {
      apiName: "candidateSlots",
      displayName: "candidateSlots",
      pluralDisplayName: "candidateSlots",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objCandidateSlot,
    metadata: {
      apiName: "parentRequest",
      displayName: "parentRequest",
      pluralDisplayName: "parentRequest",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "requestId",
});

export const linkRequestHasParticipants = defineLink({
  apiName: "requestHasParticipants",
  one: {
    object: objChoseiRequest,
    metadata: {
      apiName: "participants",
      displayName: "participants",
      pluralDisplayName: "participants",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objChoseiParticipant,
    metadata: {
      apiName: "parentRequest",
      displayName: "parentRequest",
      pluralDisplayName: "parentRequest",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "requestId",
});

export const linkParticipantHasAvailability = defineLink({
  apiName: "participantHasAvailability",
  one: {
    object: objChoseiParticipant,
    metadata: {
      apiName: "availabilityRecords",
      displayName: "availabilityRecords",
      pluralDisplayName: "availabilityRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objAvailability,
    metadata: {
      apiName: "participant",
      displayName: "participant",
      pluralDisplayName: "participant",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "participantId",
});

export const linkSlotHasAvailability = defineLink({
  apiName: "slotHasAvailability",
  one: {
    object: objCandidateSlot,
    metadata: {
      apiName: "availabilityRecords",
      displayName: "availabilityRecords",
      pluralDisplayName: "availabilityRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objAvailability,
    metadata: {
      apiName: "candidateSlot",
      displayName: "candidateSlot",
      pluralDisplayName: "candidateSlot",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "slotId",
});

export const linkRequestHasDecision = defineLink({
  apiName: "requestHasDecision",
  one: {
    object: objChoseiRequest,
    metadata: {
      apiName: "decision",
      displayName: "decision",
      pluralDisplayName: "decision",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objChoseiDecision,
    metadata: {
      apiName: "parentRequest",
      displayName: "parentRequest",
      pluralDisplayName: "parentRequest",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "requestId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "choseiSchedulingToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "choseiSchedulingGovernedRecords",
      displayName: "choseiSchedulingGovernedRecords",
      pluralDisplayName: "choseiSchedulingGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objChoseiRequest,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "choseiSchedulingToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "choseiSchedulingDomainItems",
      displayName: "choseiSchedulingDomainItems",
      pluralDisplayName: "choseiSchedulingDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objChoseiRequest,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionCreateChoseiRequest = defineCreateObjectAction({
  objectType: objChoseiRequest,
  apiName: "create-chosei-request",
  displayName: "Create Chosei Request",
  description: "Creates a new scheduling request with title, organizer handle, duration, answer deadline, and optional recurrence settings.",
  status: "active",
  parameterConfiguration: {
    requestId: reqStr(),
    title: reqStr(),
    organizerHandle: reqStr(),
    durationMinutes: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionAddCandidateSlot = defineCreateObjectAction({
  objectType: objCandidateSlot,
  apiName: "add-candidate-slot",
  displayName: "Add Candidate Slot",
  description: "Adds a new candidate time slot to an existing scheduling request.",
  status: "active",
  parameterConfiguration: {
    slotId: reqStr(),
    requestId: reqStr(),
    startsAt: reqTs(),
    durationMinutes: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionAnswerAvailability = defineCreateObjectAction({
  objectType: objAvailability,
  apiName: "answer-availability",
  displayName: "Answer Availability",
  description: "Records a participant's yes, maybe, or no answer for a specific candidate slot.",
  status: "active",
  parameterConfiguration: {
    availabilityId: reqStr(),
    participantId: reqStr(),
    slotId: reqStr(),
    answer: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionDecideChoseiSlot = defineCreateObjectAction({
  objectType: objChoseiDecision,
  apiName: "decide-chosei-slot",
  displayName: "Decide Chosei Slot",
  description: "Confirms a candidate slot as the chosen time and triggers creation of a Yotei CalendarEvent.",
  status: "active",
  parameterConfiguration: {
    decisionId: reqStr(),
    requestId: reqStr(),
    slotId: reqStr(),
    calendarEventId: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionSendChoseiInvitation = defineCreateObjectAction({
  objectType: objChoseiInvitation,
  apiName: "send-chosei-invitation",
  displayName: "Send Chosei Invitation",
  description: "Sends a consent-gated invitation link to a person for a scheduling request.",
  status: "active",
  parameterConfiguration: {
    invitationId: reqStr(),
    requestId: reqStr(),
    shareToken: reqStr(),
    sentAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionCancelChoseiRequest = defineCreateObjectAction({
  objectType: objChoseiRequest,
  apiName: "cancel-chosei-request",
  displayName: "Cancel Chosei Request",
  description: "Cancels an open scheduling request, preventing further availability answers.",
  status: "active",
  parameterConfiguration: {
    requestId: reqStr(),
    title: reqStr(),
    organizerHandle: reqStr(),
    durationMinutes: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
