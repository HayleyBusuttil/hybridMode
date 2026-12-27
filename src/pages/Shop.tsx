
import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";

import {
  filterProducts,
  SORT_OPTIONS,
  type ShopFilters,
  type SortKey,
} from "../data/products";

import { ProductCard } from "../components/shop/ProductCard";
import { FilterSidebar } from "../components/shop/FilterSidebar";
import {
  HelpPanel,
  type HelpAnswers,
} from "../components/hybrid/HelpPanel";
import { useInteractionLogger } from "../hooks/useInteractionLogger";

import "./Shop.css";

type FilterKey =
  | "gender"
  | "category"
  | "sub"
  | "type"
  | "colour"
  | "size"
  | "price";

export function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { logEvent } = useInteractionLogger();

  // Read the current filters from the URL
  const filters: ShopFilters = {
    q: searchParams.get("q") || undefined,
    gender: searchParams.get("gender") || undefined,
    category: searchParams.get("category") || undefined,
    sub: searchParams.get("sub") || undefined,
    type: searchParams.get("type") || undefined,
    colour: searchParams.get("colour") || undefined,
    size: searchParams.get("size") || undefined,
    price: searchParams.get("price") || undefined,
    sort:
      (searchParams.get("sort") as SortKey) ||
      "recommended",
  };

  // Separate input text from submitted search queries
  const [searchInput, setSearchInput] = useState(filters.q ?? "");

  const filteredProducts = filterProducts(filters);

  // Update URL parameters without losing active filters
  function updateFilters(newFilters: ShopFilters) {
    const params = new URLSearchParams();

    if (newFilters.q) {
      params.set("q", newFilters.q);
    }

    if (newFilters.gender) {
      params.set("gender", newFilters.gender);
    }

    if (newFilters.category) {
      params.set("category", newFilters.category);
    }

    if (newFilters.sub) {
      params.set("sub", newFilters.sub);
    }

    if (newFilters.type) {
      params.set("type", newFilters.type);
    }

    if (newFilters.colour) {
      params.set("colour", newFilters.colour);
    }

    if (newFilters.size) {
      params.set("size", newFilters.size);
    }

    if (newFilters.price) {
      params.set("price", newFilters.price);
    }

    if (
      newFilters.sort &&
      newFilters.sort !== "recommended"
    ) {
      params.set("sort", newFilters.sort);
    }

    setSearchParams(params);
  }

  // Search is logged when submitted, not per keystroke
  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = searchInput.trim();

    const newFilters: ShopFilters = {
      ...filters,
      q: query || undefined,
    };

    updateFilters(newFilters);

    const results = filterProducts(newFilters);

    logEvent("search", {
      details: {
        query,
        resultCount: results.length,
      },
    });
  }

  // Record the exact filter changed
  function changeFilter(key: FilterKey, value: string) {
    const newValue = value || undefined;
    const previousValue = filters[key];

    if (previousValue === newValue) return;

    updateFilters({
      ...filters,
      [key]: newValue,
    });

    logEvent(
      newValue ? "filter_applied" : "filter_removed",
      {
        details: {
          filter: key,
          value: newValue ?? "",
          previousValue: previousValue ?? "",
        },
      }
    );
  }

  // Apply answers from the optional "Help me choose" questions
  function applyHelp(answers: HelpAnswers) {
    updateFilters({ ...filters, ...answers });

    for (const key of ["gender", "type", "price"] as const) {
      if (answers[key] === filters[key]) continue;

      logEvent(answers[key] ? "filter_applied" : "filter_removed", {
        details: {
          source: "help_me_choose",
          filter: key,
          value: answers[key] ?? "",
          previousValue: filters[key] ?? "",
        },
      });
    }
  }

  // Handle sorting
  function handleSortChange(value: SortKey) {
    if (filters.sort === value) return;

    updateFilters({
      ...filters,
      sort: value,
    });

    logEvent("sort_changed", {
      details: {
        sort: value,
      },
    });
  }

  // Clear all filters and the current search
  function clearFilters() {
    setSearchInput("");
    setSearchParams({});

    logEvent("filters_cleared", {
      details: {
        previousSearch: filters.q ?? "",
      },
    });
  }

  // Dynamic heading depending on navigation
  const pageTitle = filters.gender
    ? `${filters.gender}'s Products`
    : filters.category
      ? filters.category
      : "All Products";

  return (
    <main className="shop-page">
      {/* Page heading and controls */}
      <section className="shop-topbar">
        <div>
          <p className="shop-label">SHOP</p>
          <h1>{pageTitle}</h1>
        </div>

        <div className="shop-top-controls">
          {/* Search */}
          <form
            onSubmit={handleSearchSubmit}
            className="shop-search-form"
            role="search"
          >
            <input
              type="search"
              placeholder="Search products..."
              className="shop-search"
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              aria-label="Search products"
            />

            <button
              type="submit"
              className="shop-search-button"
              aria-label="Submit search"
            >
              <i className="bi bi-search"></i>
            </button>
          </form>

          {/* Sorting */}
          <select
            className="shop-sort"
            value={filters.sort ?? "recommended"}
            onChange={(event) =>
              handleSortChange(
                event.target.value as SortKey
              )
            }
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Number of matching products */}
      <p className="shop-result-count">
        {filteredProducts.length} products
      </p>

      <HelpPanel
        filters={filters}
        resultCount={filteredProducts.length}
        onChange={applyHelp}
      />

      <section className="shop-layout">
        {/* Filters */}
        <FilterSidebar
          filters={filters}
          onFilterChange={changeFilter}
          onClear={clearFilters}
        />

        {/* Product grid */}
        <div className="shop-products">
          {filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          ) : (
            <div className="empty-results">
              <i className="bi bi-search"></i>

              <h2>No products found</h2>

              <p>
                Try changing your search or filters.
              </p>

              <button
                type="button"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
