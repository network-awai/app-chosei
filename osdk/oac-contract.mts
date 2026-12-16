// GENERATED from ontology/chosei.oac.kotoba by osdk/project-ontology.mts. Do not edit by hand.

export const ONTOLOGY_NAME = "network-awai.app-chosei.ontology" as const;
export const AUTHORITY = "network-awai/app-chosei" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.network-awai-app-chosei-v1" as const;
export const ONTOLOGY_API_NAME = "networkAwaiAppChosei" as const;
export const SDK_PACKAGE_NAME = "@itonami/app-chosei-osdk/1" as const;
export const OBJECT_TYPES = {
  "ChoseiRequest": {
    "primaryKey": "requestId",
    "properties": {
      "requestId": {
        "type": "string",
        "allowedValues": null
      },
      "title": {
        "type": "string",
        "allowedValues": null
      },
      "organizerHandle": {
        "type": "string",
        "allowedValues": null
      },
      "durationMinutes": {
        "type": "integer",
        "allowedValues": null
      },
      "status": {
        "type": "string",
        "allowedValues": [
          "open",
          "decided",
          "cancelled"
        ]
      },
      "answerDeadlineAt": {
        "type": "timestamp",
        "allowedValues": null
      },
      "createdAt": {
        "type": "timestamp",
        "allowedValues": null
      },
      "actorKind": {
        "type": "string",
        "allowedValues": [
          "human",
          "agent"
        ]
      },
      "recurrence": {
        "type": "string",
        "allowedValues": [
          "none",
          "weekly",
          "biweekly",
          "monthly"
        ]
      },
      "recurrenceCount": {
        "type": "integer",
        "allowedValues": null
      },
      "updatedAt": {
        "type": "timestamp",
        "allowedValues": null
      }
    }
  },
  "CandidateSlot": {
    "primaryKey": "slotId",
    "properties": {
      "slotId": {
        "type": "string",
        "allowedValues": null
      },
      "requestId": {
        "type": "string",
        "allowedValues": null
      },
      "startsAt": {
        "type": "timestamp",
        "allowedValues": null
      },
      "durationMinutes": {
        "type": "integer",
        "allowedValues": null
      },
      "status": {
        "type": "string",
        "allowedValues": [
          "active",
          "removed"
        ]
      },
      "actorKind": {
        "type": "string",
        "allowedValues": [
          "human",
          "agent"
        ]
      }
    }
  },
  "Availability": {
    "primaryKey": "availabilityId",
    "properties": {
      "availabilityId": {
        "type": "string",
        "allowedValues": null
      },
      "requestId": {
        "type": "string",
        "allowedValues": null
      },
      "slotId": {
        "type": "string",
        "allowedValues": null
      },
      "participantHandle": {
        "type": "string",
        "allowedValues": null
      },
      "answer": {
        "type": "string",
        "allowedValues": [
          "yes",
          "maybe",
          "no"
        ]
      },
      "answeredAt": {
        "type": "timestamp",
        "allowedValues": null
      },
      "actorKind": {
        "type": "string",
        "allowedValues": [
          "human"
        ]
      }
    }
  },
  "ChoseiDecision": {
    "primaryKey": "decisionId",
    "properties": {
      "decisionId": {
        "type": "string",
        "allowedValues": null
      },
      "requestId": {
        "type": "string",
        "allowedValues": null
      },
      "slotId": {
        "type": "string",
        "allowedValues": null
      },
      "yoteiEventId": {
        "type": "string",
        "allowedValues": null
      },
      "decidedAt": {
        "type": "timestamp",
        "allowedValues": null
      },
      "actorKind": {
        "type": "string",
        "allowedValues": [
          "human"
        ]
      }
    }
  },
  "ChoseiInvitation": {
    "primaryKey": "invitationId",
    "properties": {
      "invitationId": {
        "type": "string",
        "allowedValues": null
      },
      "requestId": {
        "type": "string",
        "allowedValues": null
      },
      "channel": {
        "type": "string",
        "allowedValues": [
          "share-link",
          "external-send"
        ]
      },
      "destinationDigest": {
        "type": "string",
        "allowedValues": null
      },
      "consentScope": {
        "type": "string",
        "allowedValues": [
          "explicit-per-operation",
          "owner-only"
        ]
      },
      "consentRecordDigest": {
        "type": "string",
        "allowedValues": null
      },
      "sentAt": {
        "type": "timestamp",
        "allowedValues": null
      },
      "actorKind": {
        "type": "string",
        "allowedValues": [
          "human"
        ]
      },
      "state": {
        "type": "string",
        "allowedValues": [
          "active",
          "revoked"
        ]
      },
      "revokedAt": {
        "type": "timestamp",
        "allowedValues": null
      }
    }
  },
  "ChoseiParticipant": {
    "primaryKey": "participantId",
    "properties": {
      "participantId": {
        "type": "string",
        "allowedValues": null
      },
      "requestId": {
        "type": "string",
        "allowedValues": null
      },
      "participantHandle": {
        "type": "string",
        "allowedValues": null
      },
      "personId": {
        "type": "string",
        "allowedValues": null
      },
      "status": {
        "type": "string",
        "allowedValues": [
          "invited",
          "removed"
        ]
      },
      "invitedAt": {
        "type": "timestamp",
        "allowedValues": null
      },
      "actorKind": {
        "type": "string",
        "allowedValues": [
          "human",
          "agent"
        ]
      }
    }
  },
  "ChoseiReminder": {
    "primaryKey": "reminderId",
    "properties": {
      "reminderId": {
        "type": "string",
        "allowedValues": null
      },
      "requestId": {
        "type": "string",
        "allowedValues": null
      },
      "channel": {
        "type": "string",
        "allowedValues": [
          "in-app",
          "external-send"
        ]
      },
      "recipientCount": {
        "type": "integer",
        "allowedValues": null
      },
      "consentScope": {
        "type": "string",
        "allowedValues": [
          "notice-record",
          "explicit-per-operation",
          "owner-only"
        ]
      },
      "consentRecordDigest": {
        "type": "string",
        "allowedValues": null
      },
      "consentExpiresAt": {
        "type": "timestamp",
        "allowedValues": null
      },
      "ownerConfirmed": {
        "type": "boolean",
        "allowedValues": null
      },
      "sentAt": {
        "type": "timestamp",
        "allowedValues": null
      },
      "actorKind": {
        "type": "string",
        "allowedValues": [
          "human",
          "agent"
        ]
      }
    }
  }
} as const;
export const ACTIONS = {
  "create-chosei-request": {
    "kind": "create",
    "objectType": "ChoseiRequest",
    "allowedValues": {
      "status": [
        "open"
      ],
      "actorKind": [
        "human",
        "agent"
      ]
    },
    "optional": [
      "recurrence",
      "recurrenceCount"
    ],
    "invokes": null,
    "consentRule": null
  },
  "update-chosei-request": {
    "kind": "modify",
    "objectType": "ChoseiRequest",
    "allowedValues": {},
    "optional": [
      "title",
      "durationMinutes"
    ],
    "invokes": null,
    "consentRule": null
  },
  "extend-answer-deadline": {
    "kind": "modify",
    "objectType": "ChoseiRequest",
    "allowedValues": {},
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "add-candidate-slot": {
    "kind": "create",
    "objectType": "CandidateSlot",
    "allowedValues": {
      "status": [
        "active"
      ],
      "actorKind": [
        "human",
        "agent"
      ]
    },
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "remove-candidate-slot": {
    "kind": "modify",
    "objectType": "CandidateSlot",
    "allowedValues": {
      "status": [
        "removed"
      ],
      "actorKind": [
        "human",
        "agent"
      ]
    },
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "delete-candidate-slot": {
    "kind": "delete",
    "objectType": "CandidateSlot",
    "allowedValues": {},
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "answer-availability": {
    "kind": "create",
    "objectType": "Availability",
    "allowedValues": {
      "answer": [
        "yes",
        "maybe",
        "no"
      ],
      "actorKind": [
        "human"
      ]
    },
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "change-availability": {
    "kind": "modify",
    "objectType": "Availability",
    "allowedValues": {
      "actorKind": [
        "human"
      ]
    },
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "withdraw-availability": {
    "kind": "delete",
    "objectType": "Availability",
    "allowedValues": {},
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "decide-chosei-slot": {
    "kind": "create",
    "objectType": "ChoseiDecision",
    "allowedValues": {
      "actorKind": [
        "human"
      ]
    },
    "optional": [],
    "invokes": "network-awai/app-yotei#save-calendar-event",
    "consentRule": null
  },
  "delete-chosei-decision": {
    "kind": "delete",
    "objectType": "ChoseiDecision",
    "allowedValues": {},
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "cancel-chosei-request": {
    "kind": "modify",
    "objectType": "ChoseiRequest",
    "allowedValues": {
      "status": [
        "cancelled"
      ],
      "actorKind": [
        "human"
      ]
    },
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "delete-chosei-request": {
    "kind": "delete",
    "objectType": "ChoseiRequest",
    "allowedValues": {},
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "send-chosei-invitation": {
    "kind": "create",
    "objectType": "ChoseiInvitation",
    "allowedValues": {
      "channel": [
        "share-link",
        "external-send"
      ],
      "consentScope": [
        "explicit-per-operation",
        "owner-only"
      ],
      "actorKind": [
        "human"
      ]
    },
    "optional": [],
    "invokes": null,
    "consentRule": "KOTOBA-164"
  },
  "revoke-chosei-invitation": {
    "kind": "modify",
    "objectType": "ChoseiInvitation",
    "allowedValues": {
      "state": [
        "revoked"
      ]
    },
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "delete-chosei-invitation": {
    "kind": "delete",
    "objectType": "ChoseiInvitation",
    "allowedValues": {},
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "add-chosei-participant": {
    "kind": "create",
    "objectType": "ChoseiParticipant",
    "allowedValues": {},
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "remove-chosei-participant": {
    "kind": "modify",
    "objectType": "ChoseiParticipant",
    "allowedValues": {
      "status": [
        "removed"
      ]
    },
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "delete-chosei-participant": {
    "kind": "delete",
    "objectType": "ChoseiParticipant",
    "allowedValues": {},
    "optional": [],
    "invokes": null,
    "consentRule": null
  },
  "send-answer-reminder": {
    "kind": "create",
    "objectType": "ChoseiReminder",
    "allowedValues": {},
    "optional": [
      "consentRecordDigest",
      "consentExpiresAt"
    ],
    "invokes": null,
    "consentRule": "KOTOBA-164"
  },
  "delete-answer-reminder": {
    "kind": "delete",
    "objectType": "ChoseiReminder",
    "allowedValues": {},
    "optional": [],
    "invokes": null,
    "consentRule": null
  }
} as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "decision-yotei-event",
    "from": "ChoseiDecision",
    "foreignKey": "yoteiEventId",
    "toOntology": "network-awai/app-yotei",
    "toObjectType": "CalendarEvent",
    "toPrimaryKey": "eventId",
    "linkType": "chosei-decision-yotei-event"
  },
  {
    "apiName": "participant-person",
    "from": "ChoseiParticipant",
    "foreignKey": "personId",
    "toOntology": "network-awai/app-renrakusaki",
    "toObjectType": "Person",
    "toPrimaryKey": "personId",
    "linkType": "chosei-participant-person"
  }
] as const;
