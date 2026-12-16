import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { ChoseiRequest } from '../objects/ChoseiRequest.js';

export namespace deleteChoseiRequest {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ChoseiRequest>;
    };
  };

  /**
   * chosei.request.delete: delete a cancelled request with nothing left attached.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<ChoseiRequest>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.request.delete: delete a cancelled request with nothing left attached.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteChoseiRequest.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteChoseiRequest.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.request.delete: delete a cancelled request with nothing left attached.
 * @param {ActionParam.ObjectType<ChoseiRequest>} objectToDeleteParameter
 */
export interface deleteChoseiRequest extends ActionDefinition<deleteChoseiRequest.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteChoseiRequest';
    description: 'chosei.request.delete: delete a cancelled request with nothing left attached.';
    displayName: '日程調整を削除する';
    modifiedEntities: {};
    parameters: deleteChoseiRequest.ParamsDefinition;
    rid: 'ri.action.delete-chosei-request';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-chosei-request';

    signatures: deleteChoseiRequest.Signatures;
  };
  apiName: 'deleteChoseiRequest';
  type: 'action';
  unsanitizedApiName: 'delete-chosei-request';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteChoseiRequest: deleteChoseiRequest = {
  apiName: 'deleteChoseiRequest',
  type: 'action',
  unsanitizedApiName: 'delete-chosei-request',
  osdkMetadata: $osdkMetadata,
};
