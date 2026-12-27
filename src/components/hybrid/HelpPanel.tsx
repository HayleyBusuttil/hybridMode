import { products, PriceBuckets, type ShopFilters } from "../../data/products";
import { useGuidance, useGuidanceLogger } from "../../lib/guidance";
import "./Guidance.css";

export type HelpAnswers = Pick<ShopFilters, "gender" | "type" | "price">;

type HelpPanelProps = {
  filters: ShopFilters;
  resultCount: number;
  onChange: (answers: HelpAnswers) => void;
};

const AUDIENCES = [
  { value: "Men", label: "Men" },
  { value: "Women", label: "Women" },
  { value: "Boys", label: "Boys" },
  { value: "Girls", label: "Girls" },
  { value: "Unisex", label: "Anyone (unisex)" },
];

function typesFor(gender?: string) {
  return [
    ...new Set(
      products
        .filter((p) => !gender || p.gender === gender)
        .map((p) => p.type),
    ),
  ].sort();
}

// Optional questions that narrow the shop for the participant.
// It only sets normal filters, so they stay free to browse and change them.
export function HelpPanel({ filters, resultCount, onChange }: HelpPanelProps) {
  const { helpOpen, setHelpOpen } = useGuidance();
  const logGuidance = useGuidanceLogger();

  function toggle() {
    logGuidance(
      helpOpen ? "guidance_closed" : "guidance_opened",
      "help_me_choose",
    );
    setHelpOpen(!helpOpen);
  }

  function changeGender(value: string) {
    const gender = value || undefined;

    // Drop the product type if this group doesn't have it.
    const type =
      filters.type && typesFor(gender).includes(filters.type)
        ? filters.type
        : undefined;

    onChange({ gender, type, price: filters.price });
  }

  return (
    <section className="help-panel" id="help-panel">
      <div className="help-panel-bar">
        <button
          type="button"
          className="help-panel-toggle"
          aria-expanded={helpOpen}
          aria-controls="help-panel-content"
          onClick={toggle}
        >
          <i className="bi bi-stars" aria-hidden="true"></i>
          Help me choose
          <i
            className={`bi bi-chevron-${helpOpen ? "up" : "down"}`}
            aria-hidden="true"
          ></i>
        </button>

        {/* The sidebar has no type filter, so keep it visible here */}
        {filters.type && (
          <button
            type="button"
            className="help-panel-chip"
            aria-label={`Remove ${filters.type} filter`}
            onClick={() =>
              onChange({
                gender: filters.gender,
                type: undefined,
                price: filters.price,
              })
            }
          >
            {filters.type}
            <i className="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        )}
      </div>

      <div id="help-panel-content" hidden={!helpOpen}>
        <p className="help-panel-intro">
          Answer any of these to narrow the products below. You can skip
          questions and keep browsing as normal.
        </p>

        <div className="help-panel-questions">
          <label>
            Who is it for?
            <select
              value={filters.gender ?? ""}
              onChange={(e) => changeGender(e.target.value)}
            >
              <option value="">Not sure</option>
              {AUDIENCES.map((audience) => (
                <option key={audience.value} value={audience.value}>
                  {audience.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            What are you looking for?
            <select
              value={filters.type ?? ""}
              onChange={(e) =>
                onChange({
                  gender: filters.gender,
                  type: e.target.value || undefined,
                  price: filters.price,
                })
              }
            >
              <option value="">Not sure</option>
              {typesFor(filters.gender).map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label>
            What is your budget?
            <select
              value={filters.price ?? ""}
              onChange={(e) =>
                onChange({
                  gender: filters.gender,
                  type: filters.type,
                  price: e.target.value || undefined,
                })
              }
            >
              <option value="">Any price</option>
              {PriceBuckets.map((bucket) => (
                <option key={bucket.id} value={bucket.id}>
                  {bucket.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="help-panel-result" role="status">
          {resultCount === 0
            ? "Nothing matches yet. Try a different budget or product."
            : `${resultCount} ${resultCount === 1 ? "product matches" : "products match"}.`}
        </p>
      </div>
    </section>
  );
}
