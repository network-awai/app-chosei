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

export namespace cancelChoseiRequest {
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
      type: ActionMetadata.DataType.Object<ChoseiRequest>;
    };
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * chosei.request.cancel: a person cancels an open or decided request.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly objectToModifyParameter: ActionParam.ObjectType<ChoseiRequest>;

    readonly status: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.request.cancel: a person cancels an open or decided request.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: cancelChoseiRequest.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<cancelChoseiRequest.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.request.cancel: a person cancels an open or decided request.
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.ObjectType<ChoseiRequest>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} status
 */
export interface cancelChoseiRequest extends ActionDefinition<cancelChoseiRequest.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'cancelChoseiRequest';
    description: 'chosei.request.cancel: a person cancels an open or decided request.';
    displayName: '日程調整を取り消す';
    modifiedEntities: {
      ChoseiRequest: {
        created: false;
        modified: true;
      };
    };
    parameters: cancelChoseiRequest.ParamsDefinition;
    rid: 'ri.action.cancel-chosei-request';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'cancel-chosei-request';

    signatures: cancelChoseiRequest.Signatures;
  };
  apiName: 'cancelChoseiRequest';
  type: 'action';
  unsanitizedApiName: 'cancel-chosei-request';
  osdkMetadata: typeof $osdkMetadata;
}

export const cancelChoseiRequest: cancelChoseiRequest = {
  apiName: 'cancelChoseiRequest',
  type: 'action',
  unsanitizedApiName: 'cancel-chosei-request',
  osdkMetadata: $osdkMetadata,
};
