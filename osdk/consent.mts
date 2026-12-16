// Consent gate for sending a Chosei request to outside participants (external transmission).
//
// computeConsentScope is copied verbatim from the KOTOBA-164 consent-scope rule
// (com-junkawasaki/west-manifest docs/process-cycle/ontology/owner-gates-policy.mts, rule 4):
// the tier is the maximum of reversibility, impact scope, external transmission and personal data.
// evaluateInvitation applies it to the two Chosei channels and fails closed.
import { createHash } from "node:crypto";

export type ConsentScopeTier = "none" | "notice-record" | "explicit-per-operation" | "owner-only";
export interface ConsentDimensions {
  reversibility: "reversible" | "reversible-with-cost" | "irreversible";
  impactScope: "self-sandbox" | "owned-org" | "third-party" | "public";
  externalTransmission: "none" | "owned-destinations" | "external";
  personalData: "none" | "pseudonymous" | "identifiable";
}

const REVERSIBILITY = ["reversible", "reversible-with-cost", "irreversible"] as const;
const IMPACT = ["self-sandbox", "owned-org", "third-party", "public"] as const;
const TRANSMISSION = ["none", "owned-destinations", "external"] as const;
const PERSONAL = ["none", "pseudonymous", "identifiable"] as const;

/** Deterministic consent tier: max of the four risk dimensions (KOTOBA-164). */
export function computeConsentScope(i: ConsentDimensions): ConsentScopeTier | null {
  const r = REVERSIBILITY.indexOf(i.reversibility as never);
  const s = IMPACT.indexOf(i.impactScope as never);
  const t = TRANSMISSION.indexOf(i.externalTransmission as never);
  const p = PERSONAL.indexOf(i.personalData as never);
  if (r < 0 || s < 0 || t < 0 || p < 0) return null;
  // Irreversible effects on other people, or identifiable data leaving owned systems: owner only.
  if ((r === 2 && s >= 2) || (p === 2 && t === 2)) return "owner-only";
  if (r === 2 || p === 2 || s >= 2 || (p === 1 && t === 2)) return "explicit-per-operation";
  if (r === 1 || t >= 1 || s === 1 || p === 1) return "notice-record";
  return "none";
}

/**
 * The fixed dimensions of each channel. A share link is served from owned hosts and can be
 * revoked; an external send (mail, messenger) cannot be recalled once delivered. Both reach
 * people outside the organizer's own sandbox and carry only pseudonymous data (title, times,
 * opaque handles), so neither is ever below explicit-per-operation.
 */
export const CHANNEL_DIMENSIONS = {
  "share-link": { reversibility: "reversible", impactScope: "third-party", externalTransmission: "owned-destinations", personalData: "pseudonymous" },
  "external-send": { reversibility: "irreversible", impactScope: "third-party", externalTransmission: "external", personalData: "pseudonymous" },
} as const satisfies Record<string, ConsentDimensions>;
export type InvitationChannel = keyof typeof CHANNEL_DIMENSIONS;

const SHA256 = /^[0-9a-f]{64}$/;
const ISO_TZ = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;

export interface InvitationRequest {
  invitationId: string;
  requestId: string;
  channel: InvitationChannel;
  /** The real destination (address or share audience). Used only to compute the digest; never returned or stored. */
  destination: string;
  actorKind: "human" | "agent";
  /** The human user confirmed this exact send in the app (needed for owner-only sends). */
  humanConfirmed: boolean;
  consentRecordDigest?: string;
  consentCoversOperation?: boolean;
  consentExpiresAt?: string;
}

export type InvitationDecision =
  | { decision: "fail-closed-block"; reasons: string[] }
  | {
      decision: "execute";
      consentScope: "explicit-per-operation" | "owner-only";
      /** Parameters for the send-chosei-invitation action: PII-free by construction. */
      record: {
        invitationId: string;
        requestId: string;
        channel: InvitationChannel;
        destinationDigest: string;
        consentScope: "explicit-per-operation" | "owner-only";
        consentRecordDigest: string;
        sentAt: string;
        actorKind: "human";
      };
    };

export const destinationDigest = (destination: string) =>
  createHash("sha256").update(destination.trim().toLowerCase(), "utf8").digest("hex");

/** Fail-closed KOTOBA-164 evaluation of one invitation. */
export function evaluateInvitation(req: InvitationRequest, now: Date): InvitationDecision {
  const reasons: string[] = [];
  const dims = (CHANNEL_DIMENSIONS as Record<string, ConsentDimensions>)[req.channel];
  const tier = dims ? computeConsentScope(dims) : null;
  if (tier === null) reasons.push("unknown channel (fail-closed)");
  if (req.actorKind !== "human") reasons.push("only a person sends to outside participants");
  if (typeof req.destination !== "string" || req.destination.trim() === "") reasons.push("destination missing");
  if (!SHA256.test(req.consentRecordDigest ?? "")) reasons.push("consent record digest missing");
  if (req.consentCoversOperation !== true) reasons.push("consent record does not cover this send");
  const exp = req.consentExpiresAt;
  if (typeof exp !== "string" || !ISO_TZ.test(exp) || Date.parse(exp) <= now.getTime()) reasons.push("consent expired or expiry missing");
  if (tier === "owner-only" && req.humanConfirmed !== true) reasons.push("owner-only send needs the user's own confirmation");
  if (tier === "none" || tier === "notice-record") reasons.push("unexpected tier below explicit-per-operation (fail-closed)");
  if (reasons.length || (tier !== "explicit-per-operation" && tier !== "owner-only")) return { decision: "fail-closed-block", reasons };
  return {
    decision: "execute",
    consentScope: tier,
    record: {
      invitationId: req.invitationId,
      requestId: req.requestId,
      channel: req.channel,
      destinationDigest: destinationDigest(req.destination),
      consentScope: tier,
      consentRecordDigest: req.consentRecordDigest!,
      sentAt: now.toISOString(),
      actorKind: "human",
    },
  };
}
