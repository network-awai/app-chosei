import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { CandidateSlot } from '../objects/CandidateSlot.js';

export namespace removeCandidateSlot {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorKind: {
      displayName: 'ActorKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<CandidateSlot>;
    };
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * chosei.slot.remove: withdraw a candidate time; answers for it stop counting.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly objectToModifyParameter: ActionParam.ObjectType<CandidateSlot>;

    readonly status: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.slot.remove: withdraw a candidate time; answers for it stop counting.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: removeCandidateSlot.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<removeCandidateSlot.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.slot.remove: withdraw a candidate time; answers for it stop counting.
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.ObjectType<CandidateSlot>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} status
 */
export interface removeCandidateSlot extends ActionDefinition<removeCandidateSlot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'removeCandidateSlot';
    description: 'chosei.slot.remove: withdraw a candidate time; answers for it stop counting.';
    displayName: '候補日時を取り下げる';
    modifiedEntities: {
      CandidateSlot: {
        created: false;
        modified: true;
      };
    };
    parameters: removeCandidateSlot.ParamsDefinition;
    rid: 'ri.action.remove-candidate-slot';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'remove-candidate-slot';

    signatures: removeCandidateSlot.Signatures;
  };
  apiName: 'removeCandidateSlot';
  type: 'action';
  unsanitizedApiName: 'remove-candidate-slot';
  osdkMetadata: typeof $osdkMetadata;
}

export const removeCandidateSlot: removeCandidateSlot = {
  apiName: 'removeCandidateSlot',
  type: 'action',
  unsanitizedApiName: 'remove-candidate-slot',
  osdkMetadata: $osdkMetadata,
};
