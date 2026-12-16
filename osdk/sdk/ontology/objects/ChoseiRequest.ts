import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { CandidateSlot } from './CandidateSlot.js';
import type { Availability } from './Availability.js';
import type { ChoseiDecision } from './ChoseiDecision.js';
import type { ChoseiInvitation } from './ChoseiInvitation.js';
import type { ChoseiParticipant } from './ChoseiParticipant.js';
import type { ChoseiReminder } from './ChoseiReminder.js';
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
    | 'recurrence'
    | 'recurrenceCount'
    | 'requestId'
    | 'status'
    | 'title'
    | 'updatedAt';

  export interface Links {
    readonly availabilities: Availability.ObjectSet;
    readonly decisions: ChoseiDecision.ObjectSet;
    readonly invitations: ChoseiInvitation.ObjectSet;
    readonly participants: ChoseiParticipant.ObjectSet;
    readonly reminders: ChoseiReminder.ObjectSet;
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
     *   display name: 'Recurrence'
     */
    readonly recurrence: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecurrenceCount'
     */
    readonly recurrenceCount: $PropType['integer'] | undefined;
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
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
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
      participants: $ObjectMetadata.Link<ChoseiParticipant, true>;
      reminders: $ObjectMetadata.Link<ChoseiReminder, true>;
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
       *   display name: 'Recurrence'
       */
      recurrence: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecurrenceCount'
       */
      recurrenceCount: $PropertyDef<'integer', 'nullable', 'single'>;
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
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
