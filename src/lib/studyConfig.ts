import type { InteractionModel } from "./session";

// Which interaction model this app represents in the study.
// Every session and logged interaction is saved under this value.
export const STUDY_MODEL: InteractionModel = "hybrid";

// When the optional help prompt appears. It can always be dismissed,
// and comes back each time one of these limits is reached again.
export const PROMPT_RULES = {
  // No clicks, typing, scrolling or pointer movement for this long.
  inactivityMs: 30_000,
  // Products opened without adding anything to the bag.
  productViews: 3,
  // Search, filter or sort changes without opening a product.
  filterChanges: 4,
};
