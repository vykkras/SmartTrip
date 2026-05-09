import { useState } from "react";
import { AIRPORTS, TRIP_TYPES } from "../../data/destinations";
import { getNearbyCheaperAirports } from "../../utils/budgetCalculator";
import styles from "./SearchForm.module.css";

const today = new Date().toISOString().split("T")[0];

export default function SearchForm({ onSearch, loading }) {
  const [form, setForm] = useState({
    budget: "",
    nights: "7",
    departureAirport: "MAD",
    startDate: today,
    tripTypes: [],
  });

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function toggleType(type) {
    set(
      "tripTypes",
      form.tripTypes.includes(type)
        ? form.tripTypes.filter((t) => t !== type)
        : [...form.tripTypes, type]
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSearch({
      ...form,
      budget: form.budget ? Number(form.budget) : null,
      nights: Number(form.nights),
    });
  }

  const nearbyCheaper = getNearbyCheaperAirports(form.departureAirport, AIRPORTS);

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.topRow}>
        <div className={styles.field}>
          <label>Total Budget (€)</label>
          <input
            type="number"
            placeholder="e.g. 800 — leave blank to explore all"
            value={form.budget}
            onChange={(e) => set("budget", e.target.value)}
            min="0"
          />
        </div>

        <div className={styles.field}>
          <label>Nights</label>
          <input
            type="number"
            placeholder="7"
            value={form.nights}
            onChange={(e) => set("nights", e.target.value)}
            min="1"
            max="60"
            required
          />
        </div>

        <div className={styles.field}>
          <label>Departure Airport</label>
          <select
            value={form.departureAirport}
            onChange={(e) => set("departureAirport", e.target.value)}
          >
            {Object.entries(AIRPORTS).map(([code, info]) => (
              <option key={code} value={code}>
                {code} — {info.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label>Departure Date</label>
          <input
            type="date"
            value={form.startDate}
            min={today}
            onChange={(e) => set("startDate", e.target.value)}
            required
          />
        </div>
      </div>

      {nearbyCheaper.length > 0 && (
        <div className={styles.nearbyHint}>
          <span className={styles.nearbyLabel}>Nearby & cheaper:</span>
          <div className={styles.nearbyChips}>
            {nearbyCheaper.map(({ code, name, distanceKm, savingsPct }) => (
              <button
                key={code}
                type="button"
                className={styles.nearbyChip}
                onClick={() => set("departureAirport", code)}
              >
                <span className={styles.nearbyCode}>{code}</span>
                <span className={styles.nearbyMeta}>{name} · {distanceKm} km · −{savingsPct}% flights</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={styles.typesSection}>
        <label className={styles.typesLabel}>
          Trip type <span>(optional — filter by vibe)</span>
        </label>
        <div className={styles.typeChips}>
          {TRIP_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`${styles.chip} ${form.tripTypes.includes(type) ? styles.chipActive : ""}`}
              onClick={() => toggleType(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <button type="submit" className={styles.searchBtn} disabled={loading}>
        {loading ? "Finding trips…" : "Find my trips"}
      </button>
    </form>
  );
}
