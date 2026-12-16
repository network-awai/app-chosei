import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ChoseiRequest } from './ChoseiRequest.js';
import type { Availability } from './Availability.js';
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

export namespace CandidateSlot {
  export type PropertyKeys = 'actorKind' | 'durationMinutes' | 'requestId' | 'slotId' | 'startsAt' | 'status';

  export interface Links {
    readonly availabilities: Availability.ObjectSet;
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
     *   display name: 'DurationMinutes'
     */
    readonly durationMinutes: $PropType['integer'] | undefined;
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
    readonly slotId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'StartsAt'
     */
    readonly startsAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<CandidateSlot, CandidateSlot.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CandidateSlot.Props = keyof CandidateSlot.Props,
  > = $Osdk.Instance<CandidateSlot, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CandidateSlot.Props = keyof CandidateSlot.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface CandidateSlot extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'CandidateSlot';
  primaryKeyApiName: 'slotId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CandidateSlot.ObjectSet;
    props: CandidateSlot.Props;
    linksType: CandidateSlot.Links;
    strictProps: CandidateSlot.StrictProps;
    requiredProps: 'slotId';
    apiName: 'CandidateSlot';
    description: undefined;
    displayName: 'Candidate Slot';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      availabilities: $ObjectMetadata.Link<Availability, true>;
      request: $ObjectMetadata.Link<ChoseiRequest, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'slotId';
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
       *   display name: 'DurationMinutes'
       */
      durationMinutes: $PropertyDef<'integer', 'nullable', 'single'>;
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
      slotId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StartsAt'
       */
      startsAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.CandidateSlot';
    status: 'ACTIVE';
    titleProperty: 'slotId';
    type: 'object';
    visibility: undefined;
  };
}

export const CandidateSlot = {
  type: 'object',
  apiName: 'CandidateSlot',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'slotId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CandidateSlot',
  },
} satisfies CandidateSlot & { internalDoNotUseMetadata: { rid: string } } as CandidateSlot;
