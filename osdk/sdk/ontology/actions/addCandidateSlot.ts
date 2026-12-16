import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace addCandidateSlot {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorKind: {
      displayName: 'ActorKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    durationMinutes: {
      displayName: 'DurationMinutes';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
    startsAt: {
      displayName: 'StartsAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * chosei.slot.add: offer a candidate time while the request is open.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly durationMinutes: ActionParam.PrimitiveType<'integer'>;

    readonly requestId: ActionParam.PrimitiveType<'string'>;

    readonly slotId: ActionParam.PrimitiveType<'string'>;

    readonly startsAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly status: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.slot.add: offer a candidate time while the request is open.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: addCandidateSlot.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<addCandidateSlot.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.slot.add: offer a candidate time while the request is open.
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.PrimitiveType<"integer">} durationMinutes
 * @param {ActionParam.PrimitiveType<"string">} requestId
 * @param {ActionParam.PrimitiveType<"string">} slotId
 * @param {ActionParam.PrimitiveType<"timestamp">} startsAt
 * @param {ActionParam.PrimitiveType<"string">} status
 */
export interface addCandidateSlot extends ActionDefinition<addCandidateSlot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'addCandidateSlot';
    description: 'chosei.slot.add: offer a candidate time while the request is open.';
    displayName: '候補日時を追加する';
    modifiedEntities: {
      CandidateSlot: {
        created: true;
        modified: false;
      };
    };
    parameters: addCandidateSlot.ParamsDefinition;
    rid: 'ri.action.add-candidate-slot';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'add-candidate-slot';

    signatures: addCandidateSlot.Signatures;
  };
  apiName: 'addCandidateSlot';
  type: 'action';
  unsanitizedApiName: 'add-candidate-slot';
  osdkMetadata: typeof $osdkMetadata;
}

export const addCandidateSlot: addCandidateSlot = {
  apiName: 'addCandidateSlot',
  type: 'action',
  unsanitizedApiName: 'add-candidate-slot',
  osdkMetadata: $osdkMetadata,
};
