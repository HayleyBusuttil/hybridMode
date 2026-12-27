
import { useEffect } from "react";

import { useSession } from "../lib/session";
import { flushInteractions } from "../lib/interactionLogger";

export function InteractionSync() {
  const { session } = useSession();

  useEffect(() => {
    if (!session) return;

    const sessionId = session.sessionId;

    function sync() {
      void flushInteractions(sessionId);
    }

    // Retry immediately after the component mounts.
    sync();

    // Retry every 15 seconds.
    const interval = window.setInterval(sync, 15000);

    // Retry when an internet connection returns.
    window.addEventListener("online", sync);

    // Retry when the participant returns to the tab.
    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        sync();
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("online", sync);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [session?.sessionId]);

  return null;
}
