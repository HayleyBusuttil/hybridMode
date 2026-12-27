import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { productById } from "../../data/products";
import { useCart } from "../../lib/cart";
import { useGuidance, useGuidanceLogger } from "../../lib/guidance";
import { PROMPT_RULES } from "../../lib/studyConfig";
import "./Guidance.css";

type Trigger = "inactivity" | "repeated_products" | "repeated_filters";

const MESSAGES: Record<Trigger, string> = {
  inactivity: "Need a hand? We can help you narrow things down.",
  repeated_products: "Still deciding? We can show you similar items together.",
  repeated_filters: "Not finding it? A few quick questions might help.",
};

const ACTIVITY_EVENTS = [
  "pointerdown",
  "pointermove",
  "keydown",
  "scroll",
] as const;

// Offers help when the participant seems stuck. It never blocks the page
// and appears only while they browse, not in the bag or at checkout.
export function AdaptivePrompt() {
  const location = useLocation();
  const navigate = useNavigate();
  const { count } = useCart();
  const { helpOpen, setHelpOpen } = useGuidance();
  const logGuidance = useGuidanceLogger();

  const [prompt, setPrompt] = useState<{
    trigger: Trigger;
    path: string;
  } | null>(null);

  const lastLocation = useRef<string | null>(null);
  const productViews = useRef(0);
  const filterChanges = useRef(0);

  const path = location.pathname;
  const product = path.startsWith("/product/")
    ? productById.get(Number(path.split("/")[2]))
    : undefined;
  const canPrompt = product !== undefined || (path === "/shop" && !helpOpen);

  const visible = prompt !== null;

  // A prompt belongs to the page it appeared on, and isn't needed
  // once the help panel is open.
  if (prompt && (prompt.path !== path || !canPrompt)) setPrompt(null);

  // Start counting again, so the same prompt can come back later.
  const resetCounts = useCallback(() => {
    productViews.current = 0;
    filterChanges.current = 0;
  }, []);

  const show = useCallback(
    (trigger: Trigger) => {
      if (visible) return;

      resetCounts();
      logGuidance("guidance_shown", trigger);
      setPrompt({ trigger, path });
    },
    [logGuidance, path, resetCounts, visible],
  );

  // Adding to the bag means the participant is making progress.
  useEffect(() => {
    resetCounts();
  }, [count, resetCounts]);

  // Repeated navigation and repeated filtering
  useEffect(() => {
    const current = path + location.search;

    if (lastLocation.current === current) return;

    // Changes made through the help panel aren't a sign of being stuck.
    const changedFilters =
      path === "/shop" &&
      !helpOpen &&
      lastLocation.current?.startsWith("/shop");

    lastLocation.current = current;

    if (product) {
      productViews.current += 1;
      filterChanges.current = 0;
    } else if (changedFilters) {
      filterChanges.current += 1;
    }

    if (!canPrompt) return;

    if (product && productViews.current >= PROMPT_RULES.productViews) {
      setTimeout(() => show("repeated_products"), 0);
    } else if (filterChanges.current >= PROMPT_RULES.filterChanges) {
      setTimeout(() => show("repeated_filters"), 0);
    }
  }, [path, location.search, product, canPrompt, helpOpen, show]);

  // Inactivity
  useEffect(() => {
    if (!canPrompt || visible) return;

    let timer: ReturnType<typeof setTimeout>;

    function restart() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        // Being in another tab isn't hesitation.
        if (document.visibilityState === "visible") show("inactivity");
      }, PROMPT_RULES.inactivityMs);
    }

    restart();
    ACTIVITY_EVENTS.forEach((name) =>
      window.addEventListener(name, restart, { passive: true }),
    );
    document.addEventListener("visibilitychange", restart);

    return () => {
      clearTimeout(timer);
      ACTIVITY_EVENTS.forEach((name) =>
        window.removeEventListener(name, restart),
      );
      document.removeEventListener("visibilitychange", restart);
    };
  }, [canPrompt, visible, show]);

  if (!prompt) return null;

  const { trigger } = prompt;

  function accept() {
    logGuidance("guidance_accepted", trigger);
    resetCounts();
    setPrompt(null);

    if (product) {
      const params = new URLSearchParams({
        gender: product.gender,
        type: product.type,
      });

      navigate(`/shop?${params}`);
      return;
    }

    setHelpOpen(true);
    document
      .getElementById("help-panel")
      ?.scrollIntoView({ block: "center" });
  }

  function dismiss() {
    logGuidance("guidance_dismissed", trigger);
    resetCounts();
    setPrompt(null);
  }

  return (
    <aside
      className={`adaptive-prompt${product ? " on-product" : ""}`}
      role="status"
    >
      <p>{MESSAGES[trigger]}</p>

      <div className="adaptive-prompt-actions">
        <button type="button" className="adaptive-accept" onClick={accept}>
          {product ? "Show similar items" : "Help me choose"}
        </button>
        <button type="button" className="adaptive-dismiss" onClick={dismiss}>
          No thanks
        </button>
      </div>
    </aside>
  );
}
