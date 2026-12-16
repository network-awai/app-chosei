import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ChoseiRequest } from './ChoseiRequest.js';
import type { Person } from './Person.js';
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

export namespace ChoseiParticipant {
  export type PropertyKeys =
    'actorKind' | 'invitedAt' | 'participantHandle' | 'participantId' | 'personId' | 'requestId' | 'status';

  export interface Links {
    readonly person: $SingleLinkAccessor<Person>;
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
     *   display name: 'InvitedAt'
     */
    readonly invitedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ParticipantHandle'
     */
    readonly participantHandle: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ParticipantId'
     */
    readonly participantId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'PersonId'
     */
    readonly personId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RequestId'
     */
    readonly requestId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ChoseiParticipant, ChoseiParticipant.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChoseiParticipant.Props = keyof ChoseiParticipant.Props,
  > = $Osdk.Instance<ChoseiParticipant, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChoseiParticipant.Props = keyof ChoseiParticipant.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ChoseiParticipant extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ChoseiParticipant';
  primaryKeyApiName: 'participantId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ChoseiParticipant.ObjectSet;
    props: ChoseiParticipant.Props;
    linksType: ChoseiParticipant.Links;
    strictProps: ChoseiParticipant.StrictProps;
    requiredProps: 'participantId';
    apiName: 'ChoseiParticipant';
    description: undefined;
    displayName: 'Chosei Participant';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      person: $ObjectMetadata.Link<Person, false>;
      request: $ObjectMetadata.Link<ChoseiRequest, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'participantId';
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
       *   display name: 'InvitedAt'
       */
      invitedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ParticipantHandle'
       */
      participantHandle: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ParticipantId'
       */
      participantId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PersonId'
       */
      personId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RequestId'
       */
      requestId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.ChoseiParticipant';
    status: 'ACTIVE';
    titleProperty: 'participantHandle';
    type: 'object';
    visibility: undefined;
  };
}

export const ChoseiParticipant = {
  type: 'object',
  apiName: 'ChoseiParticipant',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'participantId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ChoseiParticipant',
  },
} satisfies ChoseiParticipant & { internalDoNotUseMetadata: { rid: string } } as ChoseiParticipant;
