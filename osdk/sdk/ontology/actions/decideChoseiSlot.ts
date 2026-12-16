import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace decideChoseiSlot {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorKind: {
      displayName: 'ActorKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    decidedAt: {
      displayName: 'DecidedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    decisionId: {
      displayName: 'DecisionId';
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
    slotId: {
      displayName: 'SlotId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    yoteiEventId: {
      displayName: 'YoteiEventId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * chosei.decision.confirm: a person confirms one active slot; this creates the Yotei CalendarEvent.
   */
  export interface Params {
    readonly actorKind: ActionParam.PrimitiveType<'string'>;

    readonly decidedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly decisionId: ActionParam.PrimitiveType<'string'>;

    readonly requestId: ActionParam.PrimitiveType<'string'>;

    readonly slotId: ActionParam.PrimitiveType<'string'>;

    readonly yoteiEventId: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.decision.confirm: a person confirms one active slot; this creates the Yotei CalendarEvent.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: decideChoseiSlot.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<decideChoseiSlot.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.decision.confirm: a person confirms one active slot; this creates the Yotei CalendarEvent.
 * @param {ActionParam.PrimitiveType<"string">} actorKind
 * @param {ActionParam.PrimitiveType<"timestamp">} decidedAt
 * @param {ActionParam.PrimitiveType<"string">} decisionId
 * @param {ActionParam.PrimitiveType<"string">} requestId
 * @param {ActionParam.PrimitiveType<"string">} slotId
 * @param {ActionParam.PrimitiveType<"string">} yoteiEventId
 */
export interface decideChoseiSlot extends ActionDefinition<decideChoseiSlot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'decideChoseiSlot';
    description: 'chosei.decision.confirm: a person confirms one active slot; this creates the Yotei CalendarEvent.';
    displayName: '日程を確定する';
    modifiedEntities: {
      ChoseiDecision: {
        created: true;
        modified: false;
      };
    };
    parameters: decideChoseiSlot.ParamsDefinition;
    rid: 'ri.action.decide-chosei-slot';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'decide-chosei-slot';

    signatures: decideChoseiSlot.Signatures;
  };
  apiName: 'decideChoseiSlot';
  type: 'action';
  unsanitizedApiName: 'decide-chosei-slot';
  osdkMetadata: typeof $osdkMetadata;
}

export const decideChoseiSlot: decideChoseiSlot = {
  apiName: 'decideChoseiSlot',
  type: 'action',
  unsanitizedApiName: 'decide-chosei-slot',
  osdkMetadata: $osdkMetadata,
};
