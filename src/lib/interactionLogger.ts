
import type { StudySession } from "./session";
import { supabase } from "./supabase";

export type InteractionAction =
  | "session_started"
  | "session_ended"
  | "page_view"
  | "product_view"
  | "search"
  | "filter_applied"
  | "filter_removed"
  | "filters_cleared"
  | "sort_changed"
  | "add_to_cart"
  | "remove_from_cart"
  | "quantity_changed"
  | "checkout_started"
  | "checkout_completed"
  | "task_started"
  | "task_completed";

export interface InteractionEvent {
  eventId: string;
  participantId: string;
  sessionId: string;
  interactionModel: string;
  timestamp: string;
  action: InteractionAction;
  page: string;
  productId?: number;
  taskId?: string;
  details: Record<string, string | number | boolean | null>;
}

const LOG_PREFIX = "mode-interactions-";
const QUEUE_PREFIX = "mode-pending-";
const TOKEN_KEY = "mode-study-token";

// Prevent simultaneous uploads of the same session.
const activeUploads = new Set<string>();

function readEvents(key: string): InteractionEvent[] {
  try {
    const value = localStorage.getItem(key);
    const parsed = JSON.parse(value ?? "[]");

    return Array.isArray(parsed)
      ? (parsed as InteractionEvent[])
      : [];
  } catch {
    return [];
  }
}

function saveEvents(
  key: string,
  events: InteractionEvent[]
): void {
  localStorage.setItem(key, JSON.stringify(events));
}

// Create an interaction and add it to the upload queue.
export function logInteraction(
  session: StudySession | null,
  action: InteractionAction,
  options: {
    productId?: number;
    taskId?: string;
    details?: InteractionEvent["details"];
  } = {}
): void {
  if (!session) return;

  const event: InteractionEvent = {
    eventId: crypto.randomUUID(),
    participantId: session.participantId,
    sessionId: session.sessionId,
    interactionModel: session.model,
    timestamp: new Date().toISOString(),
    action,
    page: window.location.pathname + window.location.search,
    ...(options.productId !== undefined
      ? { productId: options.productId }
      : {}),
    ...(options.taskId
      ? { taskId: options.taskId }
      : {}),
    details: options.details ?? {},
  };

  const logKey = `${LOG_PREFIX}${session.sessionId}`;
  const queueKey = `${QUEUE_PREFIX}${session.sessionId}`;

  try {
    // Keep the full local interaction history.
    const history = readEvents(logKey);
    saveEvents(logKey, [...history, event]);

    // Queue the event for upload.
    const pending = readEvents(queueKey);
    saveEvents(queueKey, [...pending, event]);

    if (import.meta.env.DEV) {
      console.log("[MODE Interaction]", event);
    }

    // Upload in the background without blocking shopping.
    void flushInteractions(session.sessionId);
  } catch (error) {
    console.error("Failed to record interaction:", error);
  }
}

// Send pending interactions to Supabase.
export async function flushInteractions(
  sessionId: string
): Promise<boolean> {
  if (activeUploads.has(sessionId)) {
    return false;
  }

  const currentSession = sessionStorage.getItem(
    "mode-study-session"
  );

  const sessionToken = sessionStorage.getItem(TOKEN_KEY);

  if (!currentSession || !sessionToken) {
    return false;
  }

  let parsedSession: StudySession;

  try {
    parsedSession = JSON.parse(currentSession);
  } catch {
    return false;
  }

  // Only submit logs using their own session credentials.
  if (parsedSession.sessionId !== sessionId) {
    return false;
  }

  const queueKey = `${QUEUE_PREFIX}${sessionId}`;

  activeUploads.add(sessionId);

  try {
    while (true) {
      const pending = readEvents(queueKey);

      if (pending.length === 0) {
        return true;
      }

      // Edge Function accepts up to 50 events.
      // Use a smaller batch to avoid oversized requests.
      const batch = pending.slice(0, 20);

      const { data, error } =
        await supabase.functions.invoke(
          "save-interactions",
          {
            body: {
              sessionId,
              sessionToken,
              events: batch,
            },
          }
        );

      if (error || data?.success !== true) {
        console.error(
          "Supabase interaction upload failed:",
          error ?? data
        );

        return false;
      }

      // Remove only the events confirmed by this request.
      // Events added during the upload remain in the queue.
      const uploadedIds = new Set(
        batch.map((event) => event.eventId)
      );

      const remaining = readEvents(queueKey).filter(
        (event) => !uploadedIds.has(event.eventId)
      );

      saveEvents(queueKey, remaining);

      if (import.meta.env.DEV) {
        console.log(
          `[MODE] Uploaded ${batch.length} interactions`
        );
      }
    }
  } catch (error) {
    console.error("Interaction sync error:", error);
    return false;
  } finally {
    activeUploads.delete(sessionId);
  }
}

export function getSessionInteractions(
  sessionId: string
): InteractionEvent[] {
  return readEvents(`${LOG_PREFIX}${sessionId}`);
}

export function getPendingInteractionCount(
  sessionId: string
): number {
  return readEvents(`${QUEUE_PREFIX}${sessionId}`).length;
}
