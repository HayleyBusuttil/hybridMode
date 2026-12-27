import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useInteractionLogger } from "../hooks/useInteractionLogger";

export function InteractionTracker() {
  const location = useLocation();
  const { logEvent } = useInteractionLogger();

  const lastLocation = useRef<string | null>(null);

  useEffect(() => {
    const currentLocation = location.pathname + location.search;

    if (lastLocation.current === currentLocation) {
      return;
    }

    lastLocation.current = currentLocation;

    logEvent("page_view", {
      details: {
        path: location.pathname,
      },
    });
  }, [location.pathname, location.search, logEvent]);

  return null;
}
