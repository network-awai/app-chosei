import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { ChoseiDecision } from './ChoseiDecision.js';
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

export namespace CalendarEvent {
  export type PropertyKeys = 'eventId';

  export interface Links {
    readonly choseiDecisions: ChoseiDecision.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     */
    readonly eventId: $PropType['string'];
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<CalendarEvent, CalendarEvent.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CalendarEvent.Props = keyof CalendarEvent.Props,
  > = $Osdk.Instance<CalendarEvent, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CalendarEvent.Props = keyof CalendarEvent.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface CalendarEvent extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'CalendarEvent';
  primaryKeyApiName: 'eventId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CalendarEvent.ObjectSet;
    props: CalendarEvent.Props;
    linksType: CalendarEvent.Links;
    strictProps: CalendarEvent.StrictProps;
    requiredProps: 'eventId';
    apiName: 'CalendarEvent';
    description: undefined;
    displayName: 'Calendar Event';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      choseiDecisions: $ObjectMetadata.Link<ChoseiDecision, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'eventId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       */
      eventId: $PropertyDef<'string', 'non-nullable', 'single'>;
    };
    rid: 'ri.CalendarEvent';
    status: 'ACTIVE';
    titleProperty: 'eventId';
    type: 'object';
    visibility: undefined;
  };
}

export const CalendarEvent = {
  type: 'object',
  apiName: 'CalendarEvent',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'eventId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CalendarEvent',
  },
} satisfies CalendarEvent & { internalDoNotUseMetadata: { rid: string } } as CalendarEvent;
