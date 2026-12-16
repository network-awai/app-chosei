// The KOTOBA-164 tier of each Chosei channel, from the app's own rule (osdk/consent.mts and the
// reminder channels in osdk/domain-rules.mts). The UI shows this tier in the consent step.
import { CHANNEL_DIMENSIONS, computeConsentScope, type ConsentDimensions } from "../../osdk/consent.mts";
import { REMINDER_CHANNEL_DIMENSIONS } from "../../osdk/domain-rules.mts";
import type { ConsentTier } from "./awai-osdk/ui.js";

export type InviteChannel = keyof typeof CHANNEL_DIMENSIONS;
export type ReminderChannel = keyof typeof REMINDER_CHANNEL_DIMENSIONS;

function tier(dims: ConsentDimensions | undefined): ConsentTier {
  const t = dims ? computeConsentScope(dims) : null;
  if (!t) throw new Error("CONSENT_UNKNOWN_CHANNEL");
  return t;
}
export const inviteTier = (c: InviteChannel) => tier((CHANNEL_DIMENSIONS as Record<string, ConsentDimensions>)[c]);
export const reminderTier = (c: ReminderChannel) => tier((REMINDER_CHANNEL_DIMENSIONS as Record<string, ConsentDimensions>)[c]);
