import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { CandidateSlot } from './CandidateSlot.js';
import type { Availability } from './Availability.js';
import type { ChoseiDecision } from './ChoseiDecision.js';
import type { ChoseiInvitation } from './ChoseiInvitation.js';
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

export namespace ChoseiRequest {
  export type PropertyKeys =
    | 'actorKind'
    | 'answerDeadlineAt'
    | 'createdAt'
    | 'durationMinutes'
    | 'organizerHandle'
    | 'requestId'
    | 'status'
    | 'title';

  export interface Links {
    readonly availabilities: Availability.ObjectSet;
    readonly decisions: ChoseiDecision.ObjectSet;
    readonly invitations: ChoseiInvitation.ObjectSet;
    readonly slots: CandidateSlot.ObjectSet;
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
     *   display name: 'AnswerDeadlineAt'
     */
    readonly answerDeadlineAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DurationMinutes'
     */
    readonly durationMinutes: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OrganizerHandle'
     */
    readonly organizerHandle: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RequestId'
     */
    readonly requestId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Title'
     */
    readonly title: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ChoseiRequest, ChoseiRequest.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChoseiRequest.Props = keyof ChoseiRequest.Props,
  > = $Osdk.Instance<ChoseiRequest, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChoseiRequest.Props = keyof ChoseiRequest.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ChoseiRequest extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ChoseiRequest';
  primaryKeyApiName: 'requestId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ChoseiRequest.ObjectSet;
    props: ChoseiRequest.Props;
    linksType: ChoseiRequest.Links;
    strictProps: ChoseiRequest.StrictProps;
    requiredProps: 'requestId';
    apiName: 'ChoseiRequest';
    description: undefined;
    displayName: 'Chosei Request';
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
      decisions: $ObjectMetadata.Link<ChoseiDecision, true>;
      invitations: $ObjectMetadata.Link<ChoseiInvitation, true>;
      slots: $ObjectMetadata.Link<CandidateSlot, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'requestId';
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
       *   display name: 'AnswerDeadlineAt'
       */
      answerDeadlineAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DurationMinutes'
       */
      durationMinutes: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OrganizerHandle'
       */
      organizerHandle: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RequestId'
       */
      requestId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Title'
       */
      title: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.ChoseiRequest';
    status: 'ACTIVE';
    titleProperty: 'title';
    type: 'object';
    visibility: undefined;
  };
}

export const ChoseiRequest = {
  type: 'object',
  apiName: 'ChoseiRequest',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'requestId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ChoseiRequest',
  },
} satisfies ChoseiRequest & { internalDoNotUseMetadata: { rid: string } } as ChoseiRequest;
