import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace createChoseiRequest {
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
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    durationMinutes: {
      displayName: 'DurationMinutes';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    organizerHandle: {
      displayName: 'OrganizerHandle';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    requestId: {
      displayName: 'RequestId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    title: {
      displayName: 'Title';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * chosei.request.create: open a new request.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly answerDeadlineAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly durationMinutes: ActionParam.PrimitiveType<'integer'>;

    readonly organizerHandle: ActionParam.PrimitiveType<'string'>;

    readonly requestId: ActionParam.PrimitiveType<'string'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly title: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.request.create: open a new request.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: createChoseiRequest.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<createChoseiRequest.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.request.create: open a new request.
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.PrimitiveType<"timestamp">} answerDeadlineAt
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"integer">} durationMinutes
 * @param {ActionParam.PrimitiveType<"string">} organizerHandle
 * @param {ActionParam.PrimitiveType<"string">} requestId
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} title
 */
export interface createChoseiRequest extends ActionDefinition<createChoseiRequest.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createChoseiRequest';
    description: 'chosei.request.create: open a new request.';
    displayName: '日程調整を作成する';
    modifiedEntities: {
      ChoseiRequest: {
        created: true;
        modified: false;
      };
    };
    parameters: createChoseiRequest.ParamsDefinition;
    rid: 'ri.action.create-chosei-request';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'create-chosei-request';

    signatures: createChoseiRequest.Signatures;
  };
  apiName: 'createChoseiRequest';
  type: 'action';
  unsanitizedApiName: 'create-chosei-request';
  osdkMetadata: typeof $osdkMetadata;
}

export const createChoseiRequest: createChoseiRequest = {
  apiName: 'createChoseiRequest',
  type: 'action',
  unsanitizedApiName: 'create-chosei-request',
  osdkMetadata: $osdkMetadata,
};
