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
      nullable: true;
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
      nullable: true;
      type: 'timestamp';
    };
    availabilityId: {
      displayName: 'AvailabilityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    participantId: {
      displayName: 'ParticipantId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    slotId: {
      displayName: 'SlotId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Records a participant's yes, maybe, or no answer for a specific candidate slot.
   */
  export interface Params {
    readonly actorKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly answer: ActionParam.PrimitiveType<'string'>;

    readonly answeredAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly availabilityId: ActionParam.PrimitiveType<'string'>;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly participantId: ActionParam.PrimitiveType<'string'>;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly slotId: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Records a participant's yes, maybe, or no answer for a specific candidate slot.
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
 * Records a participant's yes, maybe, or no answer for a specific candidate slot.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [actorKind]
 * @param {ActionParam.PrimitiveType<"string">} answer
 * @param {ActionParam.PrimitiveType<"timestamp">} [answeredAt]
 * @param {ActionParam.PrimitiveType<"string">} availabilityId
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} participantId
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} slotId
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface answerAvailability extends ActionDefinition<answerAvailability.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'answerAvailability';
    description: "Records a participant's yes, maybe, or no answer for a specific candidate slot.";
    displayName: 'Answer Availability';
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
