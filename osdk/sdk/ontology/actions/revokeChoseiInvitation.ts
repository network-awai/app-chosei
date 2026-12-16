import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { ChoseiInvitation } from '../objects/ChoseiInvitation.js';

export namespace revokeChoseiInvitation {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<ChoseiInvitation>;
    };
    revokedAt: {
      displayName: 'RevokedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    state: {
      displayName: 'State';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * chosei.invitation.revoke: revoke a share link (a delivered send cannot be recalled).
   */
  export interface Params {
    readonly objectToModifyParameter: ActionParam.ObjectType<ChoseiInvitation>;

    readonly revokedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly state: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * chosei.invitation.revoke: revoke a share link (a delivered send cannot be recalled).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: revokeChoseiInvitation.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<revokeChoseiInvitation.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * chosei.invitation.revoke: revoke a share link (a delivered send cannot be recalled).
 * @param {ActionParam.ObjectType<ChoseiInvitation>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"timestamp">} revokedAt
 * @param {ActionParam.PrimitiveType<"string">} state
 */
export interface revokeChoseiInvitation extends ActionDefinition<revokeChoseiInvitation.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'revokeChoseiInvitation';
    description: 'chosei.invitation.revoke: revoke a share link (a delivered send cannot be recalled).';
    displayName: '案内を取り消す';
    modifiedEntities: {
      ChoseiInvitation: {
        created: false;
        modified: true;
      };
    };
    parameters: revokeChoseiInvitation.ParamsDefinition;
    rid: 'ri.action.revoke-chosei-invitation';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'revoke-chosei-invitation';

    signatures: revokeChoseiInvitation.Signatures;
  };
  apiName: 'revokeChoseiInvitation';
  type: 'action';
  unsanitizedApiName: 'revoke-chosei-invitation';
  osdkMetadata: typeof $osdkMetadata;
}

export const revokeChoseiInvitation: revokeChoseiInvitation = {
  apiName: 'revokeChoseiInvitation',
  type: 'action',
  unsanitizedApiName: 'revoke-chosei-invitation',
  osdkMetadata: $osdkMetadata,
};
