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

export namespace updateChoseiRequest {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorKind: {
      displayName: 'ActorKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    durationMinutes: {
      displayName: 'DurationMinutes';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ChoseiRequest>;
    };
    title: {
      displayName: 'Title';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
  };

  /**
   * chosei.request.update: rename an open request or change the meeting length.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly durationMinutes?: ActionParam.PrimitiveType<'integer'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<ChoseiRequest>;

    readonly title?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt: ActionParam.PrimitiveType<'timestamp'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.request.update: rename an open request or change the meeting length.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateChoseiRequest.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateChoseiRequest.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.request.update: rename an open request or change the meeting length.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.PrimitiveType<"integer">} [durationMinutes]
 * @param {ActionParam.ObjectType<ChoseiRequest>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [title]
 * @param {ActionParam.PrimitiveType<"timestamp">} updatedAt
 */
export interface updateChoseiRequest extends ActionDefinition<updateChoseiRequest.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateChoseiRequest';
    description: 'chosei.request.update: rename an open request or change the meeting length.';
    displayName: '日程調整を編集する';
    modifiedEntities: {
      ChoseiRequest: {
        created: false;
        modified: true;
      };
    };
    parameters: updateChoseiRequest.ParamsDefinition;
    rid: 'ri.action.update-chosei-request';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-chosei-request';

    signatures: updateChoseiRequest.Signatures;
  };
  apiName: 'updateChoseiRequest';
  type: 'action';
  unsanitizedApiName: 'update-chosei-request';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateChoseiRequest: updateChoseiRequest = {
  apiName: 'updateChoseiRequest',
  type: 'action',
  unsanitizedApiName: 'update-chosei-request',
  osdkMetadata: $osdkMetadata,
};
