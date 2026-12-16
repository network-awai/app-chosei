// Generated from the Maker action metadata.
export const actions = {
  "add-candidate-slot": {
    "displayName": "候補日時を追加する",
    "parameters": [
      {
        "name": "slotId",
        "displayName": "SlotId",
        "required": true
      },
      {
        "name": "requestId",
        "displayName": "RequestId",
        "required": true
      },
      {
        "name": "startsAt",
        "displayName": "StartsAt",
        "required": true
      },
      {
        "name": "durationMinutes",
        "displayName": "DurationMinutes",
        "required": true
      },
      {
        "name": "status",
        "displayName": "Status",
        "required": true
      },
      {
        "name": "actorKind",
        "displayName": "ActorKind",
        "required": true
      }
    ]
  },
  "answer-availability": {
    "displayName": "都合を回答する",
    "parameters": [
      {
        "name": "availabilityId",
        "displayName": "AvailabilityId",
        "required": true
      },
      {
        "name": "requestId",
        "displayName": "RequestId",
        "required": true
      },
      {
        "name": "slotId",
        "displayName": "SlotId",
        "required": true
      },
      {
        "name": "participantHandle",
        "displayName": "ParticipantHandle",
        "required": true
      },
      {
        "name": "answer",
        "displayName": "Answer",
        "required": true
      },
      {
        "name": "answeredAt",
        "displayName": "AnsweredAt",
        "required": true
      },
      {
        "name": "actorKind",
        "displayName": "ActorKind",
        "required": true
      }
    ]
  },
  "cancel-chosei-request": {
    "displayName": "日程調整を取り消す",
    "parameters": [
      {
        "name": "objectToModifyParameter",
        "displayName": "Modify object",
        "required": true
      },
      {
        "name": "status",
        "displayName": "Status",
        "required": true
      },
      {
        "name": "actorKind",
        "displayName": "ActorKind",
        "required": true
      }
    ]
  },
  "create-chosei-request": {
    "displayName": "日程調整を作成する",
    "parameters": [
      {
        "name": "requestId",
        "displayName": "RequestId",
        "required": true
      },
      {
        "name": "title",
        "displayName": "Title",
        "required": true
      },
      {
        "name": "organizerHandle",
        "displayName": "OrganizerHandle",
        "required": true
      },
      {
        "name": "durationMinutes",
        "displayName": "DurationMinutes",
        "required": true
      },
      {
        "name": "status",
        "displayName": "Status",
        "required": true
      },
      {
        "name": "answerDeadlineAt",
        "displayName": "AnswerDeadlineAt",
        "required": true
      },
      {
        "name": "createdAt",
        "displayName": "CreatedAt",
        "required": true
      },
      {
        "name": "actorKind",
        "displayName": "ActorKind",
        "required": true
      }
    ]
  },
  "decide-chosei-slot": {
    "displayName": "日程を確定する",
    "parameters": [
      {
        "name": "decisionId",
        "displayName": "DecisionId",
        "required": true
      },
      {
        "name": "requestId",
        "displayName": "RequestId",
        "required": true
      },
      {
        "name": "slotId",
        "displayName": "SlotId",
        "required": true
      },
      {
        "name": "yoteiEventId",
        "displayName": "YoteiEventId",
        "required": true
      },
      {
        "name": "decidedAt",
        "displayName": "DecidedAt",
        "required": true
      },
      {
        "name": "actorKind",
        "displayName": "ActorKind",
        "required": true
      }
    ]
  },
  "remove-candidate-slot": {
    "displayName": "候補日時を取り下げる",
    "parameters": [
      {
        "name": "objectToModifyParameter",
        "displayName": "Modify object",
        "required": true
      },
      {
        "name": "status",
        "displayName": "Status",
        "required": true
      },
      {
        "name": "actorKind",
        "displayName": "ActorKind",
        "required": true
      }
    ]
  },
  "send-chosei-invitation": {
    "displayName": "参加者に案内する",
    "parameters": [
      {
        "name": "invitationId",
        "displayName": "InvitationId",
        "required": true
      },
      {
        "name": "requestId",
        "displayName": "RequestId",
        "required": true
      },
      {
        "name": "channel",
        "displayName": "Channel",
        "required": true
      },
      {
        "name": "destinationDigest",
        "displayName": "DestinationDigest",
        "required": true
      },
      {
        "name": "consentScope",
        "displayName": "ConsentScope",
        "required": true
      },
      {
        "name": "consentRecordDigest",
        "displayName": "ConsentRecordDigest",
        "required": true
      },
      {
        "name": "sentAt",
        "displayName": "SentAt",
        "required": true
      },
      {
        "name": "actorKind",
        "displayName": "ActorKind",
        "required": true
      }
    ]
  }
} as const;
