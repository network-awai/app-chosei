import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { ChoseiReminder } from '../objects/ChoseiReminder.js';

export namespace deleteAnswerReminder {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ChoseiReminder>;
    };
  };

  /**
   * chosei.reminder.delete: delete a reminder record.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<ChoseiReminder>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.reminder.delete: delete a reminder record.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: deleteAnswerReminder.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<deleteAnswerReminder.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.reminder.delete: delete a reminder record.
 * @param {ActionParam.ObjectType<ChoseiReminder>} objectToDeleteParameter
 */
export interface deleteAnswerReminder extends ActionDefinition<deleteAnswerReminder.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'deleteAnswerReminder';
    description: 'chosei.reminder.delete: delete a reminder record.';
    displayName: '催促記録を削除する';
    modifiedEntities: {};
    parameters: deleteAnswerReminder.ParamsDefinition;
    rid: 'ri.action.delete-answer-reminder';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'delete-answer-reminder';

    signatures: deleteAnswerReminder.Signatures;
  };
  apiName: 'deleteAnswerReminder';
  type: 'action';
  unsanitizedApiName: 'delete-answer-reminder';
  osdkMetadata: typeof $osdkMetadata;
}

export const deleteAnswerReminder: deleteAnswerReminder = {
  apiName: 'deleteAnswerReminder',
  type: 'action',
  unsanitizedApiName: 'delete-answer-reminder',
  osdkMetadata: $osdkMetadata,
};
