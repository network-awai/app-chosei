import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { ChoseiParticipant } from '../objects/ChoseiParticipant.js';

export namespace deleteChoseiParticipant {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ChoseiParticipant>;
    };
  };

  /**
   * chosei.participant.delete: delete a removed participant who left no answers.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<ChoseiParticipant>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.participant.delete: delete a removed participant who left no answers.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteChoseiParticipant.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteChoseiParticipant.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.participant.delete: delete a removed participant who left no answers.
 * @param {ActionParam.ObjectType<ChoseiParticipant>} objectToDeleteParameter
 */
export interface deleteChoseiParticipant extends ActionDefinition<deleteChoseiParticipant.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteChoseiParticipant';
    description: 'chosei.participant.delete: delete a removed participant who left no answers.';
    displayName: '参加者記録を削除する';
    modifiedEntities: {};
    parameters: deleteChoseiParticipant.ParamsDefinition;
    rid: 'ri.action.delete-chosei-participant';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-chosei-participant';

    signatures: deleteChoseiParticipant.Signatures;
  };
  apiName: 'deleteChoseiParticipant';
  type: 'action';
  unsanitizedApiName: 'delete-chosei-participant';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteChoseiParticipant: deleteChoseiParticipant = {
  apiName: 'deleteChoseiParticipant',
  type: 'action',
  unsanitizedApiName: 'delete-chosei-participant',
  osdkMetadata: $osdkMetadata,
};
