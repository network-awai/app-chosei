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

export namespace extendAnswerDeadline {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorKind: {
      displayName: 'ActorKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    answerDeadlineAt: {
      displayName: 'AnswerDeadlineAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ChoseiRequest>;
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
  };

  /**
   * chosei.request.deadline: move the answer deadline of an open request later.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly answerDeadlineAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly objectToModifyParameter: ActionParam.ObjectType<ChoseiRequest>;

    readonly updatedAt: ActionParam.PrimitiveType<'timestamp'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.request.deadline: move the answer deadline of an open request later.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: extendAnswerDeadline.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<extendAnswerDeadline.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.request.deadline: move the answer deadline of an open request later.
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.PrimitiveType<"timestamp">} answerDeadlineAt
 * @param {ActionParam.ObjectType<ChoseiRequest>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"timestamp">} updatedAt
 */
export interface extendAnswerDeadline extends ActionDefinition<extendAnswerDeadline.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'extendAnswerDeadline';
    description: 'chosei.request.deadline: move the answer deadline of an open request later.';
    displayName: '回答期限を延ばす';
    modifiedEntities: {
      ChoseiRequest: {
        created: false;
        modified: true;
      };
    };
    parameters: extendAnswerDeadline.ParamsDefinition;
    rid: 'ri.action.extend-answer-deadline';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'extend-answer-deadline';

    signatures: extendAnswerDeadline.Signatures;
  };
  apiName: 'extendAnswerDeadline';
  type: 'action';
  unsanitizedApiName: 'extend-answer-deadline';
  osdkMetadata: typeof $osdkMetadata;
}

export const extendAnswerDeadline: extendAnswerDeadline = {
  apiName: 'extendAnswerDeadline',
  type: 'action',
  unsanitizedApiName: 'extend-answer-deadline',
  osdkMetadata: $osdkMetadata,
};
