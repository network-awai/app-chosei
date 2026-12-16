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

export namespace ChoseiInvitation {
  export type PropertyKeys =
    | 'actorKind'
    | 'channel'
    | 'consentRecordDigest'
    | 'consentScope'
    | 'destinationDigest'
    | 'invitationId'
    | 'requestId'
    | 'revokedAt'
    | 'sentAt'
    | 'state';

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
     *   display name: 'DestinationDigest'
     */
    readonly destinationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'InvitationId'
     */
    readonly invitationId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RequestId'
     */
    readonly requestId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RevokedAt'
     */
    readonly revokedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SentAt'
     */
    readonly sentAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'State'
     */
    readonly state: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ChoseiInvitation, ChoseiInvitation.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChoseiInvitation.Props = keyof ChoseiInvitation.Props,
  > = $Osdk.Instance<ChoseiInvitation, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChoseiInvitation.Props = keyof ChoseiInvitation.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ChoseiInvitation extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ChoseiInvitation';
  primaryKeyApiName: 'invitationId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ChoseiInvitation.ObjectSet;
    props: ChoseiInvitation.Props;
    linksType: ChoseiInvitation.Links;
    strictProps: ChoseiInvitation.StrictProps;
    requiredProps: 'invitationId';
    apiName: 'ChoseiInvitation';
    description: undefined;
    displayName: 'Chosei Invitation';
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
    primaryKeyApiName: 'invitationId';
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
       *   display name: 'DestinationDigest'
       */
      destinationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'InvitationId'
       */
      invitationId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RequestId'
       */
      requestId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RevokedAt'
       */
      revokedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SentAt'
       */
      sentAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'State'
       */
      state: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.ChoseiInvitation';
    status: 'ACTIVE';
    titleProperty: 'invitationId';
    type: 'object';
    visibility: undefined;
  };
}

export const ChoseiInvitation = {
  type: 'object',
  apiName: 'ChoseiInvitation',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'invitationId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ChoseiInvitation',
  },
} satisfies ChoseiInvitation & { internalDoNotUseMetadata: { rid: string } } as ChoseiInvitation;
