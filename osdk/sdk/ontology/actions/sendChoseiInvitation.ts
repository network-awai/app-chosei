import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace sendChoseiInvitation {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorKind: {
      displayName: 'ActorKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    channel: {
      displayName: 'Channel';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    consentRecordDigest: {
      displayName: 'ConsentRecordDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    consentScope: {
      displayName: 'ConsentScope';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    destinationDigest: {
      displayName: 'DestinationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    invitationId: {
      displayName: 'InvitationId';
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
    sentAt: {
      displayName: 'SentAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
  };

  /**
   * chosei.invitation.send: external transmission, admitted only by the KOTOBA-164 consent-scope evaluation in osdk/consent.mts.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly channel: ActionParam.PrimitiveType<'string'>;

    readonly consentRecordDigest: ActionParam.PrimitiveType<'string'>;

    readonly consentScope: ActionParam.PrimitiveType<'string'>;

    readonly destinationDigest: ActionParam.PrimitiveType<'string'>;

    readonly invitationId: ActionParam.PrimitiveType<'string'>;

    readonly requestId: ActionParam.PrimitiveType<'string'>;

    readonly sentAt: ActionParam.PrimitiveType<'timestamp'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.invitation.send: external transmission, admitted only by the KOTOBA-164 consent-scope evaluation in osdk/consent.mts.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: sendChoseiInvitation.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<sendChoseiInvitation.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.invitation.send: external transmission, admitted only by the KOTOBA-164 consent-scope evaluation in osdk/consent.mts.
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.PrimitiveType<"string">} channel
 * @param {ActionParam.PrimitiveType<"string">} consentRecordDigest
 * @param {ActionParam.PrimitiveType<"string">} consentScope
 * @param {ActionParam.PrimitiveType<"string">} destinationDigest
 * @param {ActionParam.PrimitiveType<"string">} invitationId
 * @param {ActionParam.PrimitiveType<"string">} requestId
 * @param {ActionParam.PrimitiveType<"timestamp">} sentAt
 */
export interface sendChoseiInvitation extends ActionDefinition<sendChoseiInvitation.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'sendChoseiInvitation';
    description: 'chosei.invitation.send: external transmission, admitted only by the KOTOBA-164 consent-scope evaluation in osdk/consent.mts.';
    displayName: '参加者に案内する';
    modifiedEntities: {
      ChoseiInvitation: {
        created: true;
        modified: false;
      };
    };
    parameters: sendChoseiInvitation.ParamsDefinition;
    rid: 'ri.action.send-chosei-invitation';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'send-chosei-invitation';

    signatures: sendChoseiInvitation.Signatures;
  };
  apiName: 'sendChoseiInvitation';
  type: 'action';
  unsanitizedApiName: 'send-chosei-invitation';
  osdkMetadata: typeof $osdkMetadata;
}

export const sendChoseiInvitation: sendChoseiInvitation = {
  apiName: 'sendChoseiInvitation',
  type: 'action',
  unsanitizedApiName: 'send-chosei-invitation',
  osdkMetadata: $osdkMetadata,
};
