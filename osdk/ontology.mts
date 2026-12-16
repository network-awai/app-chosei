// GENERATED from ontology/chosei.oac.kotoba by osdk/project-ontology.mts. Do not edit by hand.

import { defineCreateObjectAction, defineDeleteObjectAction, defineLink, defineModifyObjectAction, defineObject } from "@osdk/maker";
import { foreignObject } from "./maker-kit.mts";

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
    recurrence: { type: "string" },
    recurrenceCount: { type: "integer" },
    updatedAt: { type: "timestamp" },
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
    state: { type: "string" },
    revokedAt: { type: "timestamp" },
  },
});

// Someone expected to answer a request: a renrakusaki Person behind an opaque handle.
export const choseiParticipant = defineObject({
  apiName: "ChoseiParticipant",
  displayName: "Chosei Participant",
  pluralDisplayName: "Chosei Participants",
  primaryKeyPropertyApiName: "participantId",
  titlePropertyApiName: "participantHandle",
  properties: {
    participantId: { type: "string" },
    requestId: { type: "string" },
    participantHandle: { type: "string" },
    personId: { type: "string" },
    status: { type: "string" },
    invitedAt: { type: "timestamp" },
    actorKind: { type: "string" },
  },
});

// A consent-gated reminder to the participants who have not answered yet.
export const choseiReminder = defineObject({
  apiName: "ChoseiReminder",
  displayName: "Chosei Reminder",
  pluralDisplayName: "Chosei Reminders",
  primaryKeyPropertyApiName: "reminderId",
  titlePropertyApiName: "reminderId",
  properties: {
    reminderId: { type: "string" },
    requestId: { type: "string" },
    channel: { type: "string" },
    recipientCount: { type: "integer" },
    consentScope: { type: "string" },
    consentRecordDigest: { type: "string" },
    consentExpiresAt: { type: "timestamp" },
    ownerConfirmed: { type: "boolean" },
    sentAt: { type: "timestamp" },
    actorKind: { type: "string" },
  },
});

// CalendarEvent lives in network-awai/app-yotei: imported by api name and primary key, never copied.
export const calendarEventRef = foreignObject("CalendarEvent", "Calendar Event", "Calendar Events", "eventId");

// Person lives in network-awai/app-renrakusaki: imported by api name and primary key, never copied.
export const personRef = foreignObject("Person", "Person", "People", "personId");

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

// People asked to answer the request.
export const requestParticipantsLink = defineLink({
  apiName: "chosei-request-participants",
  one: { object: choseiRequest, metadata: { apiName: "participants" } },
  toMany: { object: choseiParticipant, metadata: { apiName: "request" } },
  manyForeignKeyProperty: "requestId",
});

// Reminders sent for the request.
export const requestRemindersLink = defineLink({
  apiName: "chosei-request-reminders",
  one: { object: choseiRequest, metadata: { apiName: "reminders" } },
  toMany: { object: choseiReminder, metadata: { apiName: "request" } },
  manyForeignKeyProperty: "requestId",
});

// The Yotei event the decision created. Imported by reference (Maker importOntologyEntity), never copied.
export const decisionYoteiEventLink = defineLink({
  apiName: "chosei-decision-yotei-event",
  one: { object: calendarEventRef, metadata: { apiName: "choseiDecisions" } },
  toMany: { object: choseiDecision, metadata: { apiName: "yoteiEvent" } },
  manyForeignKeyProperty: "yoteiEventId",
} as never);

// The renrakusaki Person behind a participant. Imported by reference, never copied.
export const participantPersonLink = defineLink({
  apiName: "chosei-participant-person",
  one: { object: personRef, metadata: { apiName: "choseiParticipations" } },
  toMany: { object: choseiParticipant, metadata: { apiName: "person" } },
  manyForeignKeyProperty: "personId",
} as never);

// chosei.request.create: open a new request, optionally for a recurring meeting.
export const createChoseiRequest = defineCreateObjectAction({
  objectType: choseiRequest,
  apiName: "create-chosei-request",
  displayName: "日程調整を作成する",
  description: "chosei.request.create: open a new request, optionally for a recurring meeting.",
  primaryKeyOption: "userInput",
  excludedProperties: ["updatedAt"],
  parameterConfiguration: {
    requestId: { customParameterType: "string", required: true },
    title: { customParameterType: "string", required: true },
    organizerHandle: { customParameterType: "string", required: true },
    durationMinutes: { customParameterType: "integer", required: true },
    status: { customParameterType: "string", required: true, allowedValues: oneOf(["open"]) },
    answerDeadlineAt: { customParameterType: "timestamp", required: true },
    createdAt: { customParameterType: "timestamp", required: true },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human","agent"]) },
    recurrence: { customParameterType: "string", required: false, allowedValues: oneOf(["none","weekly","biweekly","monthly"]) },
    recurrenceCount: { customParameterType: "integer", required: false },
  },
});

// chosei.request.update: rename an open request or change the meeting length.
export const updateChoseiRequest = defineModifyObjectAction({
  objectType: choseiRequest,
  apiName: "update-chosei-request",
  displayName: "日程調整を編集する",
  description: "chosei.request.update: rename an open request or change the meeting length.",
  excludedProperties: ["organizerHandle", "status", "answerDeadlineAt", "createdAt", "recurrence", "recurrenceCount"],
  parameterConfiguration: {
    title: { customParameterType: "string", required: false },
    durationMinutes: { customParameterType: "integer", required: false },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human","agent"]) },
    updatedAt: { customParameterType: "timestamp", required: true },
  },
});

// chosei.request.deadline: move the answer deadline of an open request later.
export const extendAnswerDeadline = defineModifyObjectAction({
  objectType: choseiRequest,
  apiName: "extend-answer-deadline",
  displayName: "回答期限を延ばす",
  description: "chosei.request.deadline: move the answer deadline of an open request later.",
  excludedProperties: ["title", "organizerHandle", "durationMinutes", "status", "createdAt", "recurrence", "recurrenceCount"],
  parameterConfiguration: {
    answerDeadlineAt: { customParameterType: "timestamp", required: true },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human","agent"]) },
    updatedAt: { customParameterType: "timestamp", required: true },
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

// chosei.slot.delete: delete a removed slot that has no answers left.
export const deleteCandidateSlot = defineDeleteObjectAction({
  objectType: candidateSlot,
  apiName: "delete-candidate-slot",
  displayName: "候補日時を削除する",
  description: "chosei.slot.delete: delete a removed slot that has no answers left.",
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

// chosei.availability.change: a participant changes an answer before the deadline.
export const changeAvailability = defineModifyObjectAction({
  objectType: availability,
  apiName: "change-availability",
  displayName: "回答を変更する",
  description: "chosei.availability.change: a participant changes an answer before the deadline.",
  excludedProperties: ["requestId", "slotId", "participantHandle"],
  parameterConfiguration: {
    answer: { customParameterType: "string", required: true, allowedValues: oneOf(["yes","maybe","no"]) },
    answeredAt: { customParameterType: "timestamp", required: true },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human"]) },
  },
});

// chosei.availability.withdraw: a participant takes an answer back before the deadline.
export const withdrawAvailability = defineDeleteObjectAction({
  objectType: availability,
  apiName: "withdraw-availability",
  displayName: "回答を取り消す",
  description: "chosei.availability.withdraw: a participant takes an answer back before the deadline.",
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

// chosei.decision.delete: delete the decision of a request that was cancelled afterwards.
export const deleteChoseiDecision = defineDeleteObjectAction({
  objectType: choseiDecision,
  apiName: "delete-chosei-decision",
  displayName: "確定記録を削除する",
  description: "chosei.decision.delete: delete the decision of a request that was cancelled afterwards.",
});

// chosei.request.cancel: a person cancels an open or decided request.
export const cancelChoseiRequest = defineModifyObjectAction({
  objectType: choseiRequest,
  apiName: "cancel-chosei-request",
  displayName: "日程調整を取り消す",
  description: "chosei.request.cancel: a person cancels an open or decided request.",
  excludedProperties: ["title", "organizerHandle", "durationMinutes", "answerDeadlineAt", "createdAt", "recurrence", "recurrenceCount", "updatedAt"],
  parameterConfiguration: {
    status: { customParameterType: "string", required: true, allowedValues: oneOf(["cancelled"]) },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human"]) },
  },
});

// chosei.request.delete: delete a cancelled request with nothing left attached.
export const deleteChoseiRequest = defineDeleteObjectAction({
  objectType: choseiRequest,
  apiName: "delete-chosei-request",
  displayName: "日程調整を削除する",
  description: "chosei.request.delete: delete a cancelled request with nothing left attached.",
});

// chosei.invitation.send: external transmission, admitted only by the KOTOBA-164 consent-scope evaluation in osdk/consent.mts.
export const sendChoseiInvitation = defineCreateObjectAction({
  objectType: choseiInvitation,
  apiName: "send-chosei-invitation",
  displayName: "参加者に案内する",
  description: "chosei.invitation.send: external transmission, admitted only by the KOTOBA-164 consent-scope evaluation in osdk/consent.mts.",
  primaryKeyOption: "userInput",
  excludedProperties: ["state", "revokedAt"],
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

// chosei.invitation.revoke: revoke a share link (a delivered send cannot be recalled).
export const revokeChoseiInvitation = defineModifyObjectAction({
  objectType: choseiInvitation,
  apiName: "revoke-chosei-invitation",
  displayName: "案内を取り消す",
  description: "chosei.invitation.revoke: revoke a share link (a delivered send cannot be recalled).",
  excludedProperties: ["requestId", "channel", "destinationDigest", "consentScope", "consentRecordDigest", "sentAt", "actorKind"],
  parameterConfiguration: {
    state: { customParameterType: "string", required: true, allowedValues: oneOf(["revoked"]) },
    revokedAt: { customParameterType: "timestamp", required: true },
  },
});

// chosei.invitation.delete: delete the record of a revoked link, or of a send to a cancelled request.
export const deleteChoseiInvitation = defineDeleteObjectAction({
  objectType: choseiInvitation,
  apiName: "delete-chosei-invitation",
  displayName: "案内記録を削除する",
  description: "chosei.invitation.delete: delete the record of a revoked link, or of a send to a cancelled request.",
});

// chosei.participant.add: expect a renrakusaki Person to answer an open request.
export const addChoseiParticipant = defineCreateObjectAction({
  objectType: choseiParticipant,
  apiName: "add-chosei-participant",
  displayName: "参加者を追加する",
  description: "chosei.participant.add: expect a renrakusaki Person to answer an open request.",
  primaryKeyOption: "userInput",
  excludedProperties: ["status"],
  parameterConfiguration: {
    participantId: { customParameterType: "string", required: true },
    requestId: { customParameterType: "string", required: true },
    participantHandle: { customParameterType: "string", required: true },
    personId: { customParameterType: "string", required: true },
    invitedAt: { customParameterType: "timestamp", required: true },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human","agent"]) },
  },
});

// chosei.participant.remove: stop expecting an answer from a participant.
export const removeChoseiParticipant = defineModifyObjectAction({
  objectType: choseiParticipant,
  apiName: "remove-chosei-participant",
  displayName: "参加者を外す",
  description: "chosei.participant.remove: stop expecting an answer from a participant.",
  excludedProperties: ["requestId", "participantHandle", "personId", "invitedAt"],
  parameterConfiguration: {
    status: { customParameterType: "string", required: true, allowedValues: oneOf(["removed"]) },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human","agent"]) },
  },
});

// chosei.participant.delete: delete a removed participant who left no answers.
export const deleteChoseiParticipant = defineDeleteObjectAction({
  objectType: choseiParticipant,
  apiName: "delete-chosei-participant",
  displayName: "参加者記録を削除する",
  description: "chosei.participant.delete: delete a removed participant who left no answers.",
});

// chosei.reminder.send: remind the participants who have not answered every active slot, before the deadline. Consent-gated (osdk/consent.mts).
export const sendAnswerReminder = defineCreateObjectAction({
  objectType: choseiReminder,
  apiName: "send-answer-reminder",
  displayName: "未回答者に催促する",
  description: "chosei.reminder.send: remind the participants who have not answered every active slot, before the deadline. Consent-gated (osdk/consent.mts).",
  primaryKeyOption: "userInput",
  excludedProperties: ["consentScope"],
  parameterConfiguration: {
    reminderId: { customParameterType: "string", required: true },
    requestId: { customParameterType: "string", required: true },
    channel: { customParameterType: "string", required: true, allowedValues: oneOf(["in-app","external-send"]) },
    recipientCount: { customParameterType: "integer", required: true },
    consentRecordDigest: { customParameterType: "string", required: false },
    consentExpiresAt: { customParameterType: "timestamp", required: false },
    ownerConfirmed: { customParameterType: "boolean", required: true },
    sentAt: { customParameterType: "timestamp", required: true },
    actorKind: { customParameterType: "string", required: true, allowedValues: oneOf(["human","agent"]) },
  },
});

// chosei.reminder.delete: delete a reminder record.
export const deleteAnswerReminder = defineDeleteObjectAction({
  objectType: choseiReminder,
  apiName: "delete-answer-reminder",
  displayName: "催促記録を削除する",
  description: "chosei.reminder.delete: delete a reminder record.",
});
