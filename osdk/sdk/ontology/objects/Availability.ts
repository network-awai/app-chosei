import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ChoseiRequest } from './ChoseiRequest.js';
import type { CandidateSlot } from './CandidateSlot.js';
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

export namespace Availability {
  export type PropertyKeys =
    'actorKind' | 'answer' | 'answeredAt' | 'availabilityId' | 'participantHandle' | 'requestId' | 'slotId';

  export interface Links {
    readonly request: $SingleLinkAccessor<ChoseiRequest>;
    readonly slot: $SingleLinkAccessor<CandidateSlot>;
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
     *   display name: 'Answer'
     */
    readonly answer: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'AnsweredAt'
     */
    readonly answeredAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'AvailabilityId'
     */
    readonly availabilityId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ParticipantHandle'
     */
    readonly participantHandle: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RequestId'
     */
    readonly requestId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SlotId'
     */
    readonly slotId: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<Availability, Availability.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Availability.Props = keyof Availability.Props,
  > = $Osdk.Instance<Availability, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof Availability.Props = keyof Availability.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface Availability extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'Availability';
  primaryKeyApiName: 'availabilityId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: Availability.ObjectSet;
    props: Availability.Props;
    linksType: Availability.Links;
    strictProps: Availability.StrictProps;
    requiredProps: 'availabilityId';
    apiName: 'Availability';
    description: undefined;
    displayName: 'Availability';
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
      slot: $ObjectMetadata.Link<CandidateSlot, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'availabilityId';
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
       *   display name: 'Answer'
       */
      answer: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AnsweredAt'
       */
      answeredAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AvailabilityId'
       */
      availabilityId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ParticipantHandle'
       */
      participantHandle: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RequestId'
       */
      requestId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SlotId'
       */
      slotId: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.Availability';
    status: 'ACTIVE';
    titleProperty: 'availabilityId';
    type: 'object';
    visibility: undefined;
  };
}

export const Availability = {
  type: 'object',
  apiName: 'Availability',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'availabilityId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.Availability',
  },
} satisfies Availability & { internalDoNotUseMetadata: { rid: string } } as Availability;
