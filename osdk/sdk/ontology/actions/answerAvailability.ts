import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace answerAvailability {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorKind: {
      displayName: 'ActorKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    answer: {
      displayName: 'Answer';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    answeredAt: {
      displayName: 'AnsweredAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    availabilityId: {
      displayName: 'AvailabilityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    participantHandle: {
      displayName: 'ParticipantHandle';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    requestId: {
      displayName: 'RequestId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    slotId: {
      displayName: 'SlotId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * chosei.availability.answer: a participant answers yes / maybe / no for a slot.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly answer: ActionParam.PrimitiveType<'string'>;

    readonly answeredAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly availabilityId: ActionParam.PrimitiveType<'string'>;

    readonly participantHandle: ActionParam.PrimitiveType<'string'>;

    readonly requestId: ActionParam.PrimitiveType<'string'>;

    readonly slotId: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.availability.answer: a participant answers yes / maybe / no for a slot.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: answerAvailability.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<answerAvailability.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.availability.answer: a participant answers yes / maybe / no for a slot.
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.PrimitiveType<"string">} answer
 * @param {ActionParam.PrimitiveType<"timestamp">} answeredAt
 * @param {ActionParam.PrimitiveType<"string">} availabilityId
 * @param {ActionParam.PrimitiveType<"string">} participantHandle
 * @param {ActionParam.PrimitiveType<"string">} requestId
 * @param {ActionParam.PrimitiveType<"string">} slotId
 */
export interface answerAvailability extends ActionDefinition<answerAvailability.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'answerAvailability';
    description: 'chosei.availability.answer: a participant answers yes / maybe / no for a slot.';
    displayName: '都合を回答する';
    modifiedEntities: {
      Availability: {
        created: true;
        modified: false;
      };
    };
    parameters: answerAvailability.ParamsDefinition;
    rid: 'ri.action.answer-availability';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'answer-availability';

    signatures: answerAvailability.Signatures;
  };
  apiName: 'answerAvailability';
  type: 'action';
  unsanitizedApiName: 'answer-availability';
  osdkMetadata: typeof $osdkMetadata;
}

export const answerAvailability: answerAvailability = {
  apiName: 'answerAvailability',
  type: 'action',
  unsanitizedApiName: 'answer-availability',
  osdkMetadata: $osdkMetadata,
};
