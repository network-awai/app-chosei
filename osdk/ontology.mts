// GENERATED from ontology/chosei.oac.kotoba by osdk/project-ontology.mts. Do not edit by hand.

import { defineCreateObjectAction, defineLink, defineModifyObjectAction, defineObject } from "@osdk/maker";

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({ label: value, value: { type: "string" as const, string: value } })),
});

// A request to find a time that suits several participants.
export const choseiRequest = defineObject({
  apiName: "ChoseiRequest",
  displayName: "Chosei Request",
  pluralDisplayName: "Chosei Requests",
  primaryKeyPropertyApiName: "requestId",
  titlePropertyApiName: "title",
  properties: {
    requestId: { type: "string" },
    title: { type: "string" },
    organizerHandle: { type: "string" },
    durationMinutes: { type: "integer" },
    status: { type: "string" },
    answerDeadlineAt: { type: "timestamp" },
    createdAt: { type: "timestamp" },
    actorKind: { type: "string" },
  },
});

// One candidate time offered in a request.
export const candidateSlot = defineObject({
  apiName: "CandidateSlot",
  displayName: "Candidate Slot",
  pluralDisplayName: "Candidate Slots",
  primaryKeyPropertyApiName: "slotId",
  titlePropertyApiName: "slotId",
  properties: {
    slotId: { type: "string" },
    requestId: { type: "string" },
    startsAt: { type: "timestamp" },
    durationMinutes: { type: "integer" },
    status: { type: "string" },
    actorKind: { type: "string" },
  },
});

// One participant's yes / maybe / no answer for one candidate slot.
export const availability = defineObject({
  apiName: "Availability",
  displayName: "Availability",
  pluralDisplayName: "Availabilities",
  primaryKeyPropertyApiName: "availabilityId",
  titlePropertyApiName: "availabilityId",
  properties: {
    availabilityId: { type: "string" },
    requestId: { type: "string" },
    slotId: { type: "string" },
    participantHandle: { type: "string" },
    answer: { type: "string" },
    answeredAt: { type: "timestamp" },
    actorKind: { type: "string" },
  },
});

// The confirmed slot of a request; confirming it creates a Yotei CalendarEvent.
export const choseiDecision = defineObject({
  apiName: "ChoseiDecision",
  displayName: "Chosei Decision",
  pluralDisplayName: "Chosei Decisions",
  primaryKeyPropertyApiName: "decisionId",
  titlePropertyApiName: "decisionId",
  properties: {
    decisionId: { type: "string" },
    requestId: { type: "string" },
    slotId: { type: "string" },
    yoteiEventId: { type: "string" },
    decidedAt: { type: "timestamp" },
    actorKind: { type: "string" },
  },
});

// A consent-gated share link or send to outside participants; records only a destination digest.
export const choseiInvitation = defineObject({
  apiName: "ChoseiInvitation",
  displayName: "Chosei Invitation",
  pluralDisplayName: "Chosei Invitations",
  primaryKeyPropertyApiName: "invitationId",
  titlePropertyApiName: "invitationId",
  properties: {
    invitationId: { type: "string" },
    requestId: { type: "string" },
    channel: { type: "string" },
    destinationDigest: { type: "string" },
    consentScope: { type: "string" },
    consentRecordDigest: { type: "string" },
    sentAt: { type: "timestamp" },
    actorKind: { type: "string" },
  },
});

// Candidate slots of the request.
export const requestSlotsLink = defineLink({
  apiName: "chosei-request-slots",
  one: { object: choseiRequest, metadata: { apiName: "slots" } },
  toMany: { object: candidateSlot, metadata: { apiName: "request" } },
  manyForeignKeyProperty: "requestId",
});

// Answers to the request.
export const requestAvailabilitiesLink = defineLink({
  apiName: "chosei-request-availabilities",
  one: { object: choseiRequest, metadata: { apiName: "availabilities" } },
  toMany: { object: availability, metadata: { apiName: "request" } },
  manyForeignKeyProperty: "requestId",
});

// Answers for the slot.
export const slotAvailabilitiesLink = defineLink({
  apiName: "chosei-slot-availabilities",
  one: { object: candidateSlot, metadata: { apiName: "availabilities" } },
  toMany: { object: availability, metadata: { apiName: "slot" } },
  manyForeignKeyProperty: "slotId",
});

// Decision of the request (at most one is accepted by the rules).
export const requestDecisionsLink = defineLink({
  apiName: "chosei-request-decisions",
  one: { object: choseiRequest, metadata: { apiName: "decisions" } },
  toMany: { object: choseiDecision, metadata: { apiName: "request" } },
  manyForeignKeyProperty: "requestId",
});

// Consent-gated shares of the request.
export const requestInvitationsLink = defineLink({
  apiName: "chosei-request-invitations",
  one: { object: choseiRequest, metadata: { apiName: "invitations" } },
  toMany: { object: choseiInvitation, metadata: { apiName: "request" } },
  manyForeignKeyProperty: "requestId",
});

// decision-yotei-event -> yotei/CalendarEvent lives in network-awai/app-yotei; recorded in oac-contract.mts, not a Maker link.

// chosei.request.create: open a new request.
export const createChoseiRequest = defineCreateObjectAction({
  objectType: choseiRequest,
  apiName: "create-chosei-request",
  displayName: "日程調整を作成する",
  description: "chosei.request.create: open a new request.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    requestId: { customParameterType: "string", required: true },
    title: { customParameterType: "string", required: true },
    organizerHandle: { customParameterType: "string", required: true },
    durationMinutes: { customParameterType: "integer", required: true },
    status: { customParameterType: "string", required: true, allowedValues: oneOf(["open"]) },
    answerDeadlineAt: { customParameterType: "timestamp", required: true },
    createdAt: { customParameterType: "timestamp", required: true },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human","agent"]) },
  },
});

// chosei.slot.add: offer a candidate time while the request is open.
export const addCandidateSlot = defineCreateObjectAction({
  objectType: candidateSlot,
  apiName: "add-candidate-slot",
  displayName: "候補日時を追加する",
  description: "chosei.slot.add: offer a candidate time while the request is open.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    slotId: { customParameterType: "string", required: true },
    requestId: { customParameterType: "string", required: true },
    startsAt: { customParameterType: "timestamp", required: true },
    durationMinutes: { customParameterType: "integer", required: true },
    status: { customParameterType: "string", required: true, allowedValues: oneOf(["active"]) },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human","agent"]) },
  },
});

// chosei.slot.remove: withdraw a candidate time; answers for it stop counting.
export const removeCandidateSlot = defineModifyObjectAction({
  objectType: candidateSlot,
  apiName: "remove-candidate-slot",
  displayName: "候補日時を取り下げる",
  description: "chosei.slot.remove: withdraw a candidate time; answers for it stop counting.",
  excludedProperties: ["requestId", "startsAt", "durationMinutes"],
  parameterConfiguration: {
    status: { customParameterType: "string", required: true, allowedValues: oneOf(["removed"]) },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human","agent"]) },
  },
});

// chosei.availability.answer: a participant answers yes / maybe / no for a slot.
export const answerAvailability = defineCreateObjectAction({
  objectType: availability,
  apiName: "answer-availability",
  displayName: "都合を回答する",
  description: "chosei.availability.answer: a participant answers yes / maybe / no for a slot.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    availabilityId: { customParameterType: "string", required: true },
    requestId: { customParameterType: "string", required: true },
    slotId: { customParameterType: "string", required: true },
    participantHandle: { customParameterType: "string", required: true },
    answer: { customParameterType: "string", required: true, allowedValues: oneOf(["yes","maybe","no"]) },
    answeredAt: { customParameterType: "timestamp", required: true },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human"]) },
  },
});

// chosei.decision.confirm: a person confirms one active slot; this creates the Yotei CalendarEvent.
export const decideChoseiSlot = defineCreateObjectAction({
  objectType: choseiDecision,
  apiName: "decide-chosei-slot",
  displayName: "日程を確定する",
  description: "chosei.decision.confirm: a person confirms one active slot; this creates the Yotei CalendarEvent.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    decisionId: { customParameterType: "string", required: true },
    requestId: { customParameterType: "string", required: true },
    slotId: { customParameterType: "string", required: true },
    yoteiEventId: { customParameterType: "string", required: true },
    decidedAt: { customParameterType: "timestamp", required: true },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human"]) },
  },
});

// chosei.request.cancel: a person cancels an open request.
export const cancelChoseiRequest = defineModifyObjectAction({
  objectType: choseiRequest,
  apiName: "cancel-chosei-request",
  displayName: "日程調整を取り消す",
  description: "chosei.request.cancel: a person cancels an open request.",
  excludedProperties: ["title", "organizerHandle", "durationMinutes", "answerDeadlineAt", "createdAt"],
  parameterConfiguration: {
    status: { customParameterType: "string", required: true, allowedValues: oneOf(["cancelled"]) },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human"]) },
  },
});

// chosei.invitation.send: external transmission, admitted only by the KOTOBA-164 consent-scope evaluation in osdk/consent.mts.
export const sendChoseiInvitation = defineCreateObjectAction({
  objectType: choseiInvitation,
  apiName: "send-chosei-invitation",
  displayName: "参加者に案内する",
  description: "chosei.invitation.send: external transmission, admitted only by the KOTOBA-164 consent-scope evaluation in osdk/consent.mts.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    invitationId: { customParameterType: "string", required: true },
    requestId: { customParameterType: "string", required: true },
    channel: { customParameterType: "string", required: true, allowedValues: oneOf(["share-link","external-send"]) },
    destinationDigest: { customParameterType: "string", required: true },
    consentScope: { customParameterType: "string", required: true, allowedValues: oneOf(["explicit-per-operation","owner-only"]) },
    consentRecordDigest: { customParameterType: "string", required: true },
    sentAt: { customParameterType: "timestamp", required: true },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human"]) },
  },
});
