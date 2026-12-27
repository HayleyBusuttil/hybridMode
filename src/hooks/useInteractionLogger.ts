import { useCallback } from "react";
import { useSession } from "../lib/session";

import {
  logInteraction,
  type InteractionAction,
  type InteractionEvent,
} from "../lib/interactionLogger";

export function useInteractionLogger() {
  const { session } = useSession();

  const logEvent = useCallback(
    (
      action: InteractionAction,
      options?: {
        productId?: number;
        taskId?: string;
        details?: InteractionEvent["details"];
      },
    ) => {
      logInteraction(session, action, options);
    },
    [session],
  );

  return { logEvent };
}
