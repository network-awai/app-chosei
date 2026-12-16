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

export namespace deleteCandidateSlot {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<CandidateSlot>;
    };
  };

  /**
   * chosei.slot.delete: delete a removed slot that has no answers left.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<CandidateSlot>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.slot.delete: delete a removed slot that has no answers left.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteCandidateSlot.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteCandidateSlot.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.slot.delete: delete a removed slot that has no answers left.
 * @param {ActionParam.ObjectType<CandidateSlot>} objectToDeleteParameter
 */
export interface deleteCandidateSlot extends ActionDefinition<deleteCandidateSlot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteCandidateSlot';
    description: 'chosei.slot.delete: delete a removed slot that has no answers left.';
    displayName: '候補日時を削除する';
    modifiedEntities: {};
    parameters: deleteCandidateSlot.ParamsDefinition;
    rid: 'ri.action.delete-candidate-slot';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-candidate-slot';

    signatures: deleteCandidateSlot.Signatures;
  };
  apiName: 'deleteCandidateSlot';
  type: 'action';
  unsanitizedApiName: 'delete-candidate-slot';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteCandidateSlot: deleteCandidateSlot = {
  apiName: 'deleteCandidateSlot',
  type: 'action',
  unsanitizedApiName: 'delete-candidate-slot',
  osdkMetadata: $osdkMetadata,
};
