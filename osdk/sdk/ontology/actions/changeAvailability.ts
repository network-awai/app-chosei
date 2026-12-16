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

export namespace changeAvailability {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorKind: {
      displayName: 'ActorKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    answer: {
      displayName: 'Answer';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    answeredAt: {
      displayName: 'AnsweredAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<Availability>;
    };
  };

  /**
   * chosei.availability.change: a participant changes an answer before the deadline.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly answer: ActionParam.PrimitiveType<'string'>;

    readonly answeredAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly objectToModifyParameter: ActionParam.ObjectType<Availability>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.availability.change: a participant changes an answer before the deadline.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: changeAvailability.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<changeAvailability.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.availability.change: a participant changes an answer before the deadline.
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.PrimitiveType<"string">} answer
 * @param {ActionParam.PrimitiveType<"timestamp">} answeredAt
 * @param {ActionParam.ObjectType<Availability>} objectToModifyParameter
 */
export interface changeAvailability extends ActionDefinition<changeAvailability.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'changeAvailability';
    description: 'chosei.availability.change: a participant changes an answer before the deadline.';
    displayName: '回答を変更する';
    modifiedEntities: {
      Availability: {
        created: false;
        modified: true;
      };
    };
    parameters: changeAvailability.ParamsDefinition;
    rid: 'ri.action.change-availability';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'change-availability';

    signatures: changeAvailability.Signatures;
  };
  apiName: 'changeAvailability';
  type: 'action';
  unsanitizedApiName: 'change-availability';
  osdkMetadata: typeof $osdkMetadata;
}

export const changeAvailability: changeAvailability = {
  apiName: 'changeAvailability',
  type: 'action',
  unsanitizedApiName: 'change-availability',
  osdkMetadata: $osdkMetadata,
};
