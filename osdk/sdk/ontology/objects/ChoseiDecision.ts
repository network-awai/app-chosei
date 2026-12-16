import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ChoseiRequest } from './ChoseiRequest.js';
import type { CalendarEvent } from './CalendarEvent.js';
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

export namespace ChoseiDecision {
  export type PropertyKeys = 'actorKind' | 'decidedAt' | 'decisionId' | 'requestId' | 'slotId' | 'yoteiEventId';

  export interface Links {
    readonly request: $SingleLinkAccessor<ChoseiRequest>;
    readonly yoteiEvent: $SingleLinkAccessor<CalendarEvent>;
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
     *   display name: 'DecidedAt'
     */
    readonly decidedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DecisionId'
     */
    readonly decisionId: $PropType['string'];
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
    /**
     *   property status: active
     *
     *   display name: 'YoteiEventId'
     */
    readonly yoteiEventId: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<ChoseiDecision, ChoseiDecision.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChoseiDecision.Props = keyof ChoseiDecision.Props,
  > = $Osdk.Instance<ChoseiDecision, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof ChoseiDecision.Props = keyof ChoseiDecision.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface ChoseiDecision extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'ChoseiDecision';
  primaryKeyApiName: 'decisionId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: ChoseiDecision.ObjectSet;
    props: ChoseiDecision.Props;
    linksType: ChoseiDecision.Links;
    strictProps: ChoseiDecision.StrictProps;
    requiredProps: 'decisionId';
    apiName: 'ChoseiDecision';
    description: undefined;
    displayName: 'Chosei Decision';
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
      yoteiEvent: $ObjectMetadata.Link<CalendarEvent, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'decisionId';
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
       *   display name: 'DecidedAt'
       */
      decidedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DecisionId'
       */
      decisionId: $PropertyDef<'string', 'non-nullable', 'single'>;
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
      /**
       *   property status: active
       *
       *   display name: 'YoteiEventId'
       */
      yoteiEventId: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.ChoseiDecision';
    status: 'ACTIVE';
    titleProperty: 'decisionId';
    type: 'object';
    visibility: undefined;
  };
}

export const ChoseiDecision = {
  type: 'object',
  apiName: 'ChoseiDecision',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'decisionId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.ChoseiDecision',
  },
} satisfies ChoseiDecision & { internalDoNotUseMetadata: { rid: string } } as ChoseiDecision;
