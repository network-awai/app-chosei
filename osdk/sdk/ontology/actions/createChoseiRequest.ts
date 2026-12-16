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
    recurrence: {
      displayName: 'Recurrence';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    recurrenceCount: {
      displayName: 'RecurrenceCount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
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
   * chosei.request.create: open a new request, optionally for a recurring meeting.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly answerDeadlineAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly durationMinutes: ActionParam.PrimitiveType<'integer'>;

    readonly organizerHandle: ActionParam.PrimitiveType<'string'>;

    readonly recurrence?: ActionParam.PrimitiveType<'string'> | null;

    readonly recurrenceCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly requestId: ActionParam.PrimitiveType<'string'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly title: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.request.create: open a new request, optionally for a recurring meeting.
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
 * chosei.request.create: open a new request, optionally for a recurring meeting.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.PrimitiveType<"timestamp">} answerDeadlineAt
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"integer">} durationMinutes
 * @param {ActionParam.PrimitiveType<"string">} organizerHandle
 * @param {ActionParam.PrimitiveType<"string">} [recurrence]
 * @param {ActionParam.PrimitiveType<"integer">} [recurrenceCount]
 * @param {ActionParam.PrimitiveType<"string">} requestId
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} title
 */
export interface createChoseiRequest extends ActionDefinition<createChoseiRequest.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'createChoseiRequest';
    description: 'chosei.request.create: open a new request, optionally for a recurring meeting.';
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
