/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { useInteractionLogger } from "../hooks/useInteractionLogger";

type GuidanceEvent =
  | "guidance_shown"
  | "guidance_opened"
  | "guidance_closed"
  | "guidance_accepted"
  | "guidance_dismissed";

interface GuidanceContextType {
  helpOpen: boolean;
  setHelpOpen: (open: boolean) => void;
}

const GuidanceContext = createContext<GuidanceContextType | undefined>(
  undefined,
);

// Remembers whether the shop's help panel is open.
export function GuidanceProvider({ children }: { children: ReactNode }) {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <GuidanceContext.Provider value={{ helpOpen, setHelpOpen }}>
      {children}
    </GuidanceContext.Provider>
  );
}

export function useGuidance() {
  const context = useContext(GuidanceContext);

  if (!context) {
    throw new Error("useGuidance must be used inside GuidanceProvider");
  }

  return context;
}

// Records how participants use the optional help.
// These are sent as page_view events with an "event" detail, because
// the save-interactions function may reject action names it doesn't know.
export function useGuidanceLogger() {
  const { logEvent } = useInteractionLogger();

  return useCallback(
    (event: GuidanceEvent, guidance: string) => {
      logEvent("page_view", {
        details: { path: window.location.pathname, event, guidance },
      });
    },
    [logEvent],
  );
}
