import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace sendAnswerReminder {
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
    consentExpiresAt: {
      displayName: 'ConsentExpiresAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    consentRecordDigest: {
      displayName: 'ConsentRecordDigest';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    ownerConfirmed: {
      displayName: 'OwnerConfirmed';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    recipientCount: {
      displayName: 'RecipientCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    reminderId: {
      displayName: 'ReminderId';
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
   * chosei.reminder.send: remind the participants who have not answered every active slot, before the deadline. Consent-gated (osdk/consent.mts).
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly channel: ActionParam.PrimitiveType<'string'>;

    readonly consentExpiresAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly consentRecordDigest?: ActionParam.PrimitiveType<'string'> | null;

    readonly ownerConfirmed: ActionParam.PrimitiveType<'boolean'>;

    readonly recipientCount: ActionParam.PrimitiveType<'integer'>;

    readonly reminderId: ActionParam.PrimitiveType<'string'>;

    readonly requestId: ActionParam.PrimitiveType<'string'>;

    readonly sentAt: ActionParam.PrimitiveType<'timestamp'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.reminder.send: remind the participants who have not answered every active slot, before the deadline. Consent-gated (osdk/consent.mts).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: sendAnswerReminder.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<sendAnswerReminder.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.reminder.send: remind the participants who have not answered every active slot, before the deadline. Consent-gated (osdk/consent.mts).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.PrimitiveType<"string">} channel
 * @param {ActionParam.PrimitiveType<"timestamp">} [consentExpiresAt]
 * @param {ActionParam.PrimitiveType<"string">} [consentRecordDigest]
 * @param {ActionParam.PrimitiveType<"boolean">} ownerConfirmed
 * @param {ActionParam.PrimitiveType<"integer">} recipientCount
 * @param {ActionParam.PrimitiveType<"string">} reminderId
 * @param {ActionParam.PrimitiveType<"string">} requestId
 * @param {ActionParam.PrimitiveType<"timestamp">} sentAt
 */
export interface sendAnswerReminder extends ActionDefinition<sendAnswerReminder.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'sendAnswerReminder';
    description: 'chosei.reminder.send: remind the participants who have not answered every active slot, before the deadline. Consent-gated (osdk/consent.mts).';
    displayName: '未回答者に催促する';
    modifiedEntities: {
      ChoseiReminder: {
        created: true;
        modified: false;
      };
    };
    parameters: sendAnswerReminder.ParamsDefinition;
    rid: 'ri.action.send-answer-reminder';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'send-answer-reminder';

    signatures: sendAnswerReminder.Signatures;
  };
  apiName: 'sendAnswerReminder';
  type: 'action';
  unsanitizedApiName: 'send-answer-reminder';
  osdkMetadata: typeof $osdkMetadata;
}

export const sendAnswerReminder: sendAnswerReminder = {
  apiName: 'sendAnswerReminder',
  type: 'action',
  unsanitizedApiName: 'send-answer-reminder',
  osdkMetadata: $osdkMetadata,
};
