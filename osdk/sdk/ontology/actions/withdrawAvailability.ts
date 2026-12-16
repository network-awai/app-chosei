import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { Availability } from '../objects/Availability.js';

export namespace withdrawAvailability {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToDeleteParameter: {
      displayName: 'Delete object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<Availability>;
    };
  };

  /**
   * chosei.availability.withdraw: a participant takes an answer back before the deadline.
   */
  export interface Params {
    readonly objectToDeleteParameter: ActionParam.ObjectType<Availability>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.availability.withdraw: a participant takes an answer back before the deadline.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: withdrawAvailability.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<withdrawAvailability.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.availability.withdraw: a participant takes an answer back before the deadline.
 * @param {ActionParam.ObjectType<Availability>} objectToDeleteParameter
 */
export interface withdrawAvailability extends ActionDefinition<withdrawAvailability.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'withdrawAvailability';
    description: 'chosei.availability.withdraw: a participant takes an answer back before the deadline.';
    displayName: '回答を取り消す';
    modifiedEntities: {};
    parameters: withdrawAvailability.ParamsDefinition;
    rid: 'ri.action.withdraw-availability';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'withdraw-availability';

    signatures: withdrawAvailability.Signatures;
  };
  apiName: 'withdrawAvailability';
  type: 'action';
  unsanitizedApiName: 'withdraw-availability';
  osdkMetadata: typeof $osdkMetadata;
}

export const withdrawAvailability: withdrawAvailability = {
  apiName: 'withdrawAvailability',
  type: 'action',
  unsanitizedApiName: 'withdraw-availability',
  osdkMetadata: $osdkMetadata,
};
