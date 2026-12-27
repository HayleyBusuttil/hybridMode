
/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { STUDY_MODEL } from "./studyConfig";
import { supabase } from "./supabase";

export type InteractionModel =
  | "guided"
  | "exploratory"
  | "hybrid";

export interface StudySession {
  participantId: string;
  sessionId: string;
  model: InteractionModel;
  startedAt: string;
}

interface SessionContextType {
  session: StudySession | null;
  startSession: (
    participantId: string,
    model?: InteractionModel
  ) => Promise<void>;
  endSession: () => void;
}

const STORAGE_KEY = "mode-study-session";
const TOKEN_KEY = "mode-study-token";

const SessionContext = createContext<
  SessionContextType | undefined
>(undefined);

function loadSession(): StudySession | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    const token = sessionStorage.getItem(TOKEN_KEY);

    if (!stored || !token) return null;

    const session = JSON.parse(stored) as StudySession;

    // Ignore a session left over from another prototype,
    // so its model label is never reused here.
    return session.model === STUDY_MODEL ? session : null;
  } catch {
    return null;
  }
}

export function SessionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [session, setSession] =
    useState<StudySession | null>(loadSession);

  // Create a new session in Supabase
  async function startSession(
    participantId: string,
    model: InteractionModel = STUDY_MODEL
  ) {
    const id = participantId.trim().toUpperCase();

    if (!/^P\d{3,}$/.test(id)) {
      throw new Error(
        "Enter a valid participant ID, such as P001."
      );
    }

    const sessionId = crypto.randomUUID();
    const startedAt = new Date().toISOString();

    // Call our Supabase Edge Function
    const { data, error } =
      await supabase.functions.invoke(
        "start-study-session",
        {
          body: {
            participantId: id,
            sessionId,
            interactionModel: model,
          },
        }
      );

    if (error) {
      console.error("Session creation failed:", error);

      throw new Error(
        "Could not start the study session. Please try again."
      );
    }

    if (
      !data?.success ||
      data.sessionId !== sessionId ||
      typeof data.sessionToken !== "string"
    ) {
      throw new Error(
        "The server returned an invalid session response."
      );
    }

    const newSession: StudySession = {
      participantId: id,
      sessionId,
      model,
      startedAt,
    };

    // Save the session locally so refreshing keeps it active
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(newSession)
    );

    sessionStorage.setItem(
      TOKEN_KEY,
      data.sessionToken
    );

    setSession(newSession);
  }

  // Local session cleanup only.
  // We will add server-side finalisation later.
  function endSession() {
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    setSession(null);
  }

  return (
    <SessionContext.Provider
      value={{
        session,
        startSession,
        endSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error(
      "useSession must be used inside SessionProvider"
    );
  }

  return context;
}
