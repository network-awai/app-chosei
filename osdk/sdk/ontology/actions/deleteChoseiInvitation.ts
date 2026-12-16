import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { ChoseiInvitation } from '../objects/ChoseiInvitation.js';

export namespace deleteChoseiInvitation {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ChoseiInvitation>;
    };
  };

  /**
   * chosei.invitation.delete: delete the record of a revoked link, or of a send to a cancelled request.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<ChoseiInvitation>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.invitation.delete: delete the record of a revoked link, or of a send to a cancelled request.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteChoseiInvitation.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteChoseiInvitation.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.invitation.delete: delete the record of a revoked link, or of a send to a cancelled request.
 * @param {ActionParam.ObjectType<ChoseiInvitation>} objectToDeleteParameter
 */
export interface deleteChoseiInvitation extends ActionDefinition<deleteChoseiInvitation.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteChoseiInvitation';
    description: 'chosei.invitation.delete: delete the record of a revoked link, or of a send to a cancelled request.';
    displayName: '案内記録を削除する';
    modifiedEntities: {};
    parameters: deleteChoseiInvitation.ParamsDefinition;
    rid: 'ri.action.delete-chosei-invitation';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-chosei-invitation';

    signatures: deleteChoseiInvitation.Signatures;
  };
  apiName: 'deleteChoseiInvitation';
  type: 'action';
  unsanitizedApiName: 'delete-chosei-invitation';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteChoseiInvitation: deleteChoseiInvitation = {
  apiName: 'deleteChoseiInvitation',
  type: 'action',
  unsanitizedApiName: 'delete-chosei-invitation',
  osdkMetadata: $osdkMetadata,
};
