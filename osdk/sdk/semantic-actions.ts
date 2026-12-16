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
  "add-chosei-participant": {
    "displayName": "参加者を追加する",
    "parameters": [
      {
        "name": "participantId",
        "displayName": "ParticipantId",
        "required": true
      },
      {
        "name": "requestId",
        "displayName": "RequestId",
        "required": true
      },
      {
        "name": "participantHandle",
        "displayName": "ParticipantHandle",
        "required": true
      },
      {
        "name": "personId",
        "displayName": "PersonId",
        "required": true
      },
      {
        "name": "invitedAt",
        "displayName": "InvitedAt",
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
  "change-availability": {
    "displayName": "回答を変更する",
    "parameters": [
      {
        "name": "objectToModifyParameter",
        "displayName": "Modify object",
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
      },
      {
        "name": "recurrence",
        "displayName": "Recurrence",
        "required": false
      },
      {
        "name": "recurrenceCount",
        "displayName": "RecurrenceCount",
        "required": false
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
  "delete-answer-reminder": {
    "displayName": "催促記録を削除する",
    "parameters": [
      {
        "name": "objectToDeleteParameter",
        "displayName": "Delete object",
        "required": true
      }
    ]
  },
  "delete-candidate-slot": {
    "displayName": "候補日時を削除する",
    "parameters": [
      {
        "name": "objectToDeleteParameter",
        "displayName": "Delete object",
        "required": true
      }
    ]
  },
  "delete-chosei-decision": {
    "displayName": "確定記録を削除する",
    "parameters": [
      {
        "name": "objectToDeleteParameter",
        "displayName": "Delete object",
        "required": true
      }
    ]
  },
  "delete-chosei-invitation": {
    "displayName": "案内記録を削除する",
    "parameters": [
      {
        "name": "objectToDeleteParameter",
        "displayName": "Delete object",
        "required": true
      }
    ]
  },
  "delete-chosei-participant": {
    "displayName": "参加者記録を削除する",
    "parameters": [
      {
        "name": "objectToDeleteParameter",
        "displayName": "Delete object",
        "required": true
      }
    ]
  },
  "delete-chosei-request": {
    "displayName": "日程調整を削除する",
    "parameters": [
      {
        "name": "objectToDeleteParameter",
        "displayName": "Delete object",
        "required": true
      }
    ]
  },
  "extend-answer-deadline": {
    "displayName": "回答期限を延ばす",
    "parameters": [
      {
        "name": "objectToModifyParameter",
        "displayName": "Modify object",
        "required": true
      },
      {
        "name": "answerDeadlineAt",
        "displayName": "AnswerDeadlineAt",
        "required": true
      },
      {
        "name": "actorKind",
        "displayName": "ActorKind",
        "required": true
      },
      {
        "name": "updatedAt",
        "displayName": "UpdatedAt",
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
  "remove-chosei-participant": {
    "displayName": "参加者を外す",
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
  "revoke-chosei-invitation": {
    "displayName": "案内を取り消す",
    "parameters": [
      {
        "name": "objectToModifyParameter",
        "displayName": "Modify object",
        "required": true
      },
      {
        "name": "state",
        "displayName": "State",
        "required": true
      },
      {
        "name": "revokedAt",
        "displayName": "RevokedAt",
        "required": true
      }
    ]
  },
  "send-answer-reminder": {
    "displayName": "未回答者に催促する",
    "parameters": [
      {
        "name": "reminderId",
        "displayName": "ReminderId",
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
        "name": "recipientCount",
        "displayName": "RecipientCount",
        "required": true
      },
      {
        "name": "consentRecordDigest",
        "displayName": "ConsentRecordDigest",
        "required": false
      },
      {
        "name": "consentExpiresAt",
        "displayName": "ConsentExpiresAt",
        "required": false
      },
      {
        "name": "ownerConfirmed",
        "displayName": "OwnerConfirmed",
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
  },
  "update-chosei-request": {
    "displayName": "日程調整を編集する",
    "parameters": [
      {
        "name": "objectToModifyParameter",
        "displayName": "Modify object",
        "required": true
      },
      {
        "name": "title",
        "displayName": "Title",
        "required": false
      },
      {
        "name": "durationMinutes",
        "displayName": "DurationMinutes",
        "required": false
      },
      {
        "name": "actorKind",
        "displayName": "ActorKind",
        "required": true
      },
      {
        "name": "updatedAt",
        "displayName": "UpdatedAt",
        "required": true
      }
    ]
  },
  "withdraw-availability": {
    "displayName": "回答を取り消す",
    "parameters": [
      {
        "name": "objectToDeleteParameter",
        "displayName": "Delete object",
        "required": true
      }
    ]
  }
} as const;
