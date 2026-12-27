
import {
  allSizes,
  PriceBuckets,
  uniqueValues,
  type ShopFilters,
} from "../../data/products";

import { InfoTip } from "../hybrid/InfoTip";

import "./FilterSidebar.css";

// Defines which filter fields can be changed from the sidebar
type FilterKey =
  | "gender"
  | "category"
  | "sub"
  | "type"
  | "colour"
  | "size"
  | "price";

// Props passed from the parent Shop component to FilterSidebar
type FilterSidebarProps = {
  filters: ShopFilters;
  onFilterChange: (key: FilterKey, value: string) => void;
  onClear: () => void;
};

export function FilterSidebar({
  filters,
  onFilterChange,
  onClear,
}: FilterSidebarProps) {

  // Get available filter values from the product database
  const genders = uniqueValues("gender");
  const categories = uniqueValues("masterCategory");
  const colours = uniqueValues("baseColour");

  // Send the changed filter to Shop.tsx
  // Shop.tsx handles updating the URL and logging the event
  function updateFilter(key: FilterKey, value: string) {
    onFilterChange(key, value);
  }

  return (
    // aside contains controls related to the main product catalogue
    <aside className="filter-sidebar">

      <div className="filter-header">
        <h2>Filters</h2>

        <button
          type="button"
          className="clear-filters"
          onClick={onClear}
        >
          Clear
        </button>
      </div>

      <div className="filter-help">
        How filters work
        <InfoTip name="filter_help" label="Help with filters">
          Each filter narrows the list further, and you can combine as many
          as you like. If too few products are left, set one back to All or
          use Clear to start again.
        </InfoTip>
      </div>

      {/* Gender Filter */}
      <div className="filter-group">
        <label htmlFor="gender">Gender</label>

        <select
          id="gender"
          value={filters.gender ?? ""}
          onChange={(e) =>
            updateFilter("gender", e.target.value)
          }
        >
          <option value="">All</option>

          {genders.map((gender) => (
            <option key={gender} value={gender}>
              {gender}
            </option>
          ))}
        </select>
      </div>

      {/* Category Filter */}
      <div className="filter-group">
        <label htmlFor="category">Category</label>

        <select
          id="category"
          value={filters.category ?? ""}
          onChange={(e) =>
            updateFilter("category", e.target.value)
          }
        >
          <option value="">All</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Colour Filter */}
      <div className="filter-group">
        <label htmlFor="colour">Colour</label>

        <select
          id="colour"
          value={filters.colour ?? ""}
          onChange={(e) =>
            updateFilter("colour", e.target.value)
          }
        >
          <option value="">All</option>

          {colours.map((colour) => (
            <option key={colour} value={colour}>
              {colour}
            </option>
          ))}
        </select>
      </div>

      {/* Size Filter */}
      <div className="filter-group">
        <label htmlFor="size">Size</label>

        <select
          id="size"
          value={filters.size ?? ""}
          onChange={(e) =>
            updateFilter("size", e.target.value)
          }
        >
          <option value="">All</option>

          {allSizes.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>

      {/* Price Filter */}
      <div className="filter-group">
        <label htmlFor="price">Price</label>

        <select
          id="price"
          value={filters.price ?? ""}
          onChange={(e) =>
            updateFilter("price", e.target.value)
          }
        >
          <option value="">All</option>

          {PriceBuckets.map((bucket) => (
            <option key={bucket.id} value={bucket.id}>
              {bucket.label}
            </option>
          ))}
        </select>
      </div>

    </aside>
  );
}
