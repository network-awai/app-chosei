import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { ChoseiDecision } from '../objects/ChoseiDecision.js';

export namespace deleteChoseiDecision {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ChoseiDecision>;
    };
  };

  /**
   * chosei.decision.delete: delete the decision of a request that was cancelled afterwards.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<ChoseiDecision>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.decision.delete: delete the decision of a request that was cancelled afterwards.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteChoseiDecision.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteChoseiDecision.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.decision.delete: delete the decision of a request that was cancelled afterwards.
 * @param {ActionParam.ObjectType<ChoseiDecision>} objectToDeleteParameter
 */
export interface deleteChoseiDecision extends ActionDefinition<deleteChoseiDecision.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteChoseiDecision';
    description: 'chosei.decision.delete: delete the decision of a request that was cancelled afterwards.';
    displayName: '確定記録を削除する';
    modifiedEntities: {};
    parameters: deleteChoseiDecision.ParamsDefinition;
    rid: 'ri.action.delete-chosei-decision';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-chosei-decision';

    signatures: deleteChoseiDecision.Signatures;
  };
  apiName: 'deleteChoseiDecision';
  type: 'action';
  unsanitizedApiName: 'delete-chosei-decision';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteChoseiDecision: deleteChoseiDecision = {
  apiName: 'deleteChoseiDecision',
  type: 'action',
  unsanitizedApiName: 'delete-chosei-decision',
  osdkMetadata: $osdkMetadata,
};
