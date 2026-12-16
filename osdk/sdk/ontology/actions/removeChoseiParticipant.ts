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

export namespace removeChoseiParticipant {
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
      type: ActionMetadata.DataType.Object<ChoseiParticipant>;
    };
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * chosei.participant.remove: stop expecting an answer from a participant.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly objectToModifyParameter: ActionParam.ObjectType<ChoseiParticipant>;

    readonly status: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.participant.remove: stop expecting an answer from a participant.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: removeChoseiParticipant.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<removeChoseiParticipant.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.participant.remove: stop expecting an answer from a participant.
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.ObjectType<ChoseiParticipant>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} status
 */
export interface removeChoseiParticipant extends ActionDefinition<removeChoseiParticipant.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'removeChoseiParticipant';
    description: 'chosei.participant.remove: stop expecting an answer from a participant.';
    displayName: '参加者を外す';
    modifiedEntities: {
      ChoseiParticipant: {
        created: false;
        modified: true;
      };
    };
    parameters: removeChoseiParticipant.ParamsDefinition;
    rid: 'ri.action.remove-chosei-participant';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'remove-chosei-participant';

    signatures: removeChoseiParticipant.Signatures;
  };
  apiName: 'removeChoseiParticipant';
  type: 'action';
  unsanitizedApiName: 'remove-chosei-participant';
  osdkMetadata: typeof $osdkMetadata;
}

export const removeChoseiParticipant: removeChoseiParticipant = {
  apiName: 'removeChoseiParticipant',
  type: 'action',
  unsanitizedApiName: 'remove-chosei-participant',
  osdkMetadata: $osdkMetadata,
};
