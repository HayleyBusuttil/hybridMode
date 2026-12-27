import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import modeLogo from "../../assets/ModeLogo.png";
import { useCart } from "../../lib/cart";
import { useSession } from "../../lib/session";

import "./Navbar.css";

import { useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  flushInteractions,
  getPendingInteractionCount,
} from "../../lib/interactionLogger";

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, endSession } = useSession();
  const { count, clearCart } = useCart();
  const [isEndingSession, setIsEndingSession] = useState(false);
  const [endSessionError, setEndSessionError] = useState("");

  async function handleEndSession() {
    if (!session || isEndingSession) return;

    const confirmed = window.confirm(
      "Are you sure you want to end your study session?",
    );

    if (!confirmed) return;

    setIsEndingSession(true);
    setEndSessionError("");

    try {
      // Step 1: Upload interactions still waiting in the browser.
      await flushInteractions(session.sessionId);

      // Do not end the session if events are still pending.
      if (getPendingInteractionCount(session.sessionId) > 0) {
        throw new Error(
          "Some interactions have not been uploaded. " +
            "Please check your connection and try again.",
        );
      }

      // Step 2: Retrieve the private session token.
      const sessionToken = sessionStorage.getItem("mode-study-token");

      if (!sessionToken) {
        throw new Error(
          "Session token is missing. The session cannot be submitted.",
        );
      }

      // Step 3: Finalise the session and request the JSON email.
      const { data, error } = await supabase.functions.invoke(
        "end-study-session",
        {
          body: {
            sessionId: session.sessionId,
            sessionToken,
          },
        },
      );

      if (error || data?.success !== true) {
        console.error("End session failed:", error ?? data);

        throw new Error(
          "Your session could not be fully submitted. " + "Please try again.",
        );
      }

      // Step 4: Clear the shopping cart and local session
      // only after the server reports success.
      clearCart();
      endSession();

      // Step 5: Return the participant to the login page.
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Error ending session:", error);

      setEndSessionError(
        error instanceof Error
          ? error.message
          : "Unable to end session. Please try again.",
      );
    } finally {
      setIsEndingSession(false);
    }
  }

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <img src={modeLogo} alt="" />
          <span>Mode</span>
        </Link>

        <nav className="navbar-links">
          <NavLink
            to="/shop"
            end
            className={() =>
              `navbar-link${location.pathname === "/shop" && !location.search ? " is-active" : ""}`
            }
          >
            Shop
          </NavLink>

          <NavLink
            to="/shop?gender=Men"
            className={() =>
              `navbar-link${location.search === "?gender=Men" ? " is-active" : ""}`
            }
          >
            Men
          </NavLink>

          <NavLink
            to="/shop?gender=Women"
            className={() =>
              `navbar-link${location.search === "?gender=Women" ? " is-active" : ""}`
            }
          >
            Women
          </NavLink>

          <NavLink
            to="/shop?category=Accessories"
            className={() =>
              `navbar-link${location.search === "?category=Accessories" ? " is-active" : ""}`
            }
          >
            Accessories
          </NavLink>
        </nav>

        <div className="navbar-actions">
          <Link to="/cart" className="navbar-cart">
            <i className="bi bi-bag"></i>
            <span>Cart ({count})</span>
          </Link>

          {session && (
            <div className="navbar-session">
              <span className="session-participant">
                <i className="bi bi-person-circle"></i>
                {session.participantId}
              </span>

              <button
                type="button"
                className="end-session-button"
                onClick={handleEndSession}
                disabled={isEndingSession}
              >
                {isEndingSession ? "Submitting..." : "End Session"}
              </button>
              {endSessionError && (
                <p className="end-session-error" role="alert">
                  {endSessionError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
