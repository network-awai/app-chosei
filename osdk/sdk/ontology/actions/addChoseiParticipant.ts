import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace addChoseiParticipant {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorKind: {
      displayName: 'ActorKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    invitedAt: {
      displayName: 'InvitedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    participantHandle: {
      displayName: 'ParticipantHandle';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    participantId: {
      displayName: 'ParticipantId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    personId: {
      displayName: 'PersonId';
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
  };

  /**
   * chosei.participant.add: expect a renrakusaki Person to answer an open request.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly invitedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly participantHandle: ActionParam.PrimitiveType<'string'>;

    readonly participantId: ActionParam.PrimitiveType<'string'>;

    readonly personId: ActionParam.PrimitiveType<'string'>;

    readonly requestId: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.participant.add: expect a renrakusaki Person to answer an open request.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: addChoseiParticipant.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<addChoseiParticipant.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.participant.add: expect a renrakusaki Person to answer an open request.
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.PrimitiveType<"timestamp">} invitedAt
 * @param {ActionParam.PrimitiveType<"string">} participantHandle
 * @param {ActionParam.PrimitiveType<"string">} participantId
 * @param {ActionParam.PrimitiveType<"string">} personId
 * @param {ActionParam.PrimitiveType<"string">} requestId
 */
export interface addChoseiParticipant extends ActionDefinition<addChoseiParticipant.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'addChoseiParticipant';
    description: 'chosei.participant.add: expect a renrakusaki Person to answer an open request.';
    displayName: '参加者を追加する';
    modifiedEntities: {
      ChoseiParticipant: {
        created: true;
        modified: false;
      };
    };
    parameters: addChoseiParticipant.ParamsDefinition;
    rid: 'ri.action.add-chosei-participant';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'add-chosei-participant';

    signatures: addChoseiParticipant.Signatures;
  };
  apiName: 'addChoseiParticipant';
  type: 'action';
  unsanitizedApiName: 'add-chosei-participant';
  osdkMetadata: typeof $osdkMetadata;
}

export const addChoseiParticipant: addChoseiParticipant = {
  apiName: 'addChoseiParticipant',
  type: 'action',
  unsanitizedApiName: 'add-chosei-participant',
  osdkMetadata: $osdkMetadata,
};
