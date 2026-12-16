import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ChoseiRequest } from './ChoseiRequest.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace ChoseiReminder {
  export type PropertyKeys =
    | 'actorKind'
    | 'channel'
    | 'consentExpiresAt'
    | 'consentRecordDigest'
    | 'consentScope'
    | 'ownerConfirmed'
    | 'recipientCount'
    | 'reminderId'
    | 'requestId'
    | 'sentAt';

  export interface Links {
    readonly request: $SingleLinkAccessor<ChoseiRequest>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ActorKind'
     */
    readonly actorKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Channel'
     */
    readonly channel: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ConsentExpiresAt'
     */
    readonly consentExpiresAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ConsentRecordDigest'
     */
    readonly consentRecordDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ConsentScope'
     */
    readonly consentScope: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OwnerConfirmed'
     */
    readonly ownerConfirmed: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecipientCount'
     */
    readonly recipientCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReminderId'
     */
    readonly reminderId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RequestId'
     */
    readonly requestId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SentAt'
     */
    readonly sentAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ChoseiReminder, ChoseiReminder.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChoseiReminder.Props = keyof ChoseiReminder.Props,
  > = $Osdk.Instance<ChoseiReminder, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChoseiReminder.Props = keyof ChoseiReminder.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ChoseiReminder extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ChoseiReminder';
  primaryKeyApiName: 'reminderId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ChoseiReminder.ObjectSet;
    props: ChoseiReminder.Props;
    linksType: ChoseiReminder.Links;
    strictProps: ChoseiReminder.StrictProps;
    requiredProps: 'reminderId';
    apiName: 'ChoseiReminder';
    description: undefined;
    displayName: 'Chosei Reminder';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      request: $ObjectMetadata.Link<ChoseiRequest, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'reminderId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ActorKind'
       */
      actorKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Channel'
       */
      channel: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ConsentExpiresAt'
       */
      consentExpiresAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ConsentRecordDigest'
       */
      consentRecordDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ConsentScope'
       */
      consentScope: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OwnerConfirmed'
       */
      ownerConfirmed: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecipientCount'
       */
      recipientCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReminderId'
       */
      reminderId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RequestId'
       */
      requestId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SentAt'
       */
      sentAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.ChoseiReminder';
    status: 'ACTIVE';
    titleProperty: 'reminderId';
    type: 'object';
    visibility: undefined;
  };
}

export const ChoseiReminder = {
  type: 'object',
  apiName: 'ChoseiReminder',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'reminderId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ChoseiReminder',
  },
} satisfies ChoseiReminder & { internalDoNotUseMetadata: { rid: string } } as ChoseiReminder;
