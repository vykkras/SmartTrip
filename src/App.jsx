import { useState } from "react";
import { destinations } from "./data/destinations";
import { getAffordableDestinations } from "./utils/budgetCalculator";
import { useSavedTrips } from "./hooks/useSavedTrips";
import SearchForm from "./components/SearchForm/SearchForm";
import DestinationCard from "./components/DestinationCard/DestinationCard";
import BudgetPools from "./components/BudgetPools/BudgetPools";
import SavedTrips from "./components/SavedTrips/SavedTrips";
import styles from "./App.module.css";

export default function App() {
  const [results, setResults] = useState(null);
  const [searchParams, setSearchParams] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState("value");
  const [view, setView] = useState("results"); // "results" | "saved"
  const { saved, saveTrip, removeTrip, isSaved } = useSavedTrips();

  function handleSearch(params) {
    setLoading(true);
    setSearchParams(params);
    setTimeout(() => {
      const found = getAffordableDestinations(destinations, params);
      setResults(found);
      setLoading(false);
      setView("results");
    }, 400);
  }

  function sorted(list) {
    if (!list) return [];
    const copy = [...list];
    if (sortBy === "price-asc") return copy.sort((a, b) => a.costs.total - b.costs.total);
    if (sortBy === "price-desc") return copy.sort((a, b) => b.costs.total - a.costs.total);
    if (sortBy === "weather") return copy.sort((a, b) => b.weatherLevel - a.weatherLevel);
    if (sortBy === "crowd") return copy.sort((a, b) => a.crowdLevel - b.crowdLevel);
    // default: value score (already sorted)
    return copy;
  }

  const displayResults = sorted(results);

  return (
    <div className={styles.app}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>✈</span>
            <div>
              <h1 className={styles.logoTitle}>TripBudget</h1>
              <p className={styles.logoSub}>Find where your budget takes you</p>
            </div>
          </div>
          {saved.length > 0 && (
            <button
              className={`${styles.navBtn} ${view === "saved" ? styles.navBtnActive : ""}`}
              onClick={() => setView(view === "saved" ? "results" : "saved")}
            >
              ♥ Saved trips ({saved.length})
            </button>
          )}
        </div>
      </header>

      <main className={styles.main}>
        {/* Search form */}
        <section className={styles.searchSection}>
          <SearchForm onSearch={handleSearch} loading={loading} />
        </section>

        {/* Saved trips view */}
        {view === "saved" && (
          <SavedTrips saved={saved} onRemove={removeTrip} />
        )}

        {/* Results view */}
        {view === "results" && (
          <>
            {/* Loading state */}
            {loading && (
              <div className={styles.loading}>
                <div className={styles.spinner} />
                <p>Searching the best destinations for your budget…</p>
              </div>
            )}

            {/* Results */}
            {!loading && results !== null && (
              <>
                {/* Results header */}
                <div className={styles.resultsHeader}>
                  <div className={styles.resultsLeft}>
                    <h2 className={styles.resultsTitle}>
                      {results.length > 0 ? (
                        <>
                          {results.length} destinations
                          {searchParams?.budget && (
                            <span className={styles.budgetTag}>
                              under €{searchParams.budget.toLocaleString()}
                            </span>
                          )}
                        </>
                      ) : (
                        "No destinations found"
                      )}
                    </h2>
                    {results.length > 0 && searchParams && (
                      <p className={styles.resultsSub}>
                        {searchParams.nights} nights from{" "}
                        {searchParams.departureAirport}
                        {searchParams.tripTypes?.length > 0 &&
                          ` · ${searchParams.tripTypes.join(", ")}`}
                      </p>
                    )}
                  </div>

                  {results.length > 0 && (
                    <div className={styles.sortRow}>
                      <label className={styles.sortLabel}>Sort by</label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className={styles.sortSelect}
                      >
                        <option value="value">Value score</option>
                        <option value="price-asc">Price: low to high</option>
                        <option value="price-desc">Price: high to low</option>
                        <option value="weather">Best weather</option>
                        <option value="crowd">Least crowded</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* No results message */}
                {results.length === 0 && (
                  <div className={styles.empty}>
                    <p className={styles.emptyIcon}>😔</p>
                    <p>No destinations fit your filters. Try:</p>
                    <ul>
                      <li>Increasing your budget</li>
                      <li>Removing trip type filters</li>
                      <li>Changing your departure airport</li>
                    </ul>
                  </div>
                )}

                {/* Destination cards */}
                {results.length > 0 && (
                  <div className={styles.grid}>
                    {displayResults.map((dest) => (
                      <DestinationCard
                        key={dest.id}
                        destination={dest}
                        searchParams={searchParams}
                        onSave={saveTrip}
                        isSaved={isSaved(dest.id)}
                      />
                    ))}
                  </div>
                )}

                {/* Budget pools */}
                {searchParams && (
                  <BudgetPools destinations={destinations} params={searchParams} />
                )}

                {/* Saved trips below results */}
                {saved.length > 0 && (
                  <SavedTrips saved={saved} onRemove={removeTrip} />
                )}
              </>
            )}

            {/* Landing state — no search yet */}
            {!loading && results === null && (
              <div className={styles.landing}>
                <div className={styles.landingContent}>
                  <p className={styles.landingHero}>
                    Enter your budget above and discover where you can travel.
                  </p>
                  <div className={styles.featureList}>
                    <div className={styles.feature}>
                      <span>💡</span>
                      <span>Leave budget blank to explore all destinations</span>
                    </div>
                    <div className={styles.feature}>
                      <span>⚠️</span>
                      <span>Crowd & hurricane warnings for your travel dates</span>
                    </div>
                    <div className={styles.feature}>
                      <span>🗓</span>
                      <span>See if nearby dates save you money on flights</span>
                    </div>
                    <div className={styles.feature}>
                      <span>★</span>
                      <span>Value scores rank destinations by cost, weather & crowds</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <footer className={styles.footer}>
        <p>All prices are estimates for planning purposes. Check live booking sites for actual fares.</p>
      </footer>
    </div>
  );
}
