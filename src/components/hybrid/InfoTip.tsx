import { useId, useState, type ReactNode } from "react";

import { useGuidanceLogger } from "../../lib/guidance";
import "./Guidance.css";

type InfoTipProps = {
  // Short name used in the interaction logs
  name: string;
  // Read by screen readers, e.g. "Help with sizes"
  label: string;
  children: ReactNode;
};

// An information icon that expands a short explanation when clicked.
export function InfoTip({ name, label, children }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const logGuidance = useGuidanceLogger();

  function toggle() {
    logGuidance(open ? "guidance_closed" : "guidance_opened", name);
    setOpen(!open);
  }

  return (
    <>
      <button
        type="button"
        className="info-tip-button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <i className="bi bi-info-circle" aria-hidden="true"></i>
      </button>

      <div id={panelId} className="info-tip-panel" hidden={!open}>
        {children}
      </div>
    </>
  );
}
