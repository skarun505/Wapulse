const WINDOW_MS = 24 * 60 * 60 * 1000;
const EXPIRING_WITHIN_MS = 2 * 60 * 60 * 1000;

export type SessionWindowState = "active" | "expiring" | "expired" | "none";

export interface SessionWindowBadge {
  state: SessionWindowState;
  label: string;
}

/**
 * Computes a compact 24-hour WhatsApp customer-service window badge
 * from `last_inbound_at`. Used in ConversationList rows so agents can
 * spot expiring SLA windows at a glance.
 */
export function getSessionWindowBadge(
  lastInboundAt: string | null | undefined,
  now: number,
): SessionWindowBadge {
  if (!lastInboundAt) {
    return { state: "none", label: "" };
  }

  const closesAt = new Date(lastInboundAt).getTime() + WINDOW_MS;
  const remainingMs = closesAt - now;

  if (remainingMs <= 0) {
    return { state: "expired", label: "24h expired" };
  }

  const hours = Math.floor(remainingMs / (60 * 60 * 1000));
  const mins = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));
  const label = hours > 0 ? `${hours}h left` : `${Math.max(1, mins)}m left`;

  return {
    state: remainingMs <= EXPIRING_WITHIN_MS ? "expiring" : "active",
    label,
  };
}
