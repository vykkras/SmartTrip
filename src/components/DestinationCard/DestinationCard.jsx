import { useState } from "react";
import { CROWD_LABELS, WEATHER_LABELS } from "../../data/destinations";
import { computeValueScore, getCheaperDates } from "../../utils/budgetCalculator";
import PriceBreakdown from "../PriceBreakdown/PriceBreakdown";
import styles from "./DestinationCard.module.css";

export default function DestinationCard({ destination, searchParams, onSave, isSaved }) {
  const [expanded, setExpanded] = useState(false);
  const { costs, crowdLevel, weatherLevel } = destination;
  const valueScore = computeValueScore(destination);
  const crowd = CROWD_LABELS[crowdLevel];
  const weather = WEATHER_LABELS[weatherLevel];
  const cheaperDates = getCheaperDates(destination, searchParams);

  const scoreStyle =
    valueScore >= 8
      ? { background: "rgba(42,90,60,0.88)", color: "#F7F5F2" }
      : valueScore >= 6
      ? { background: "rgba(200,132,26,0.88)", color: "#F7F5F2" }
      : { background: "rgba(184,64,64,0.88)", color: "#F7F5F2" };

  return (
    <div className={`${styles.card} ${isSaved ? styles.cardSaved : ""}`}>
      <div className={styles.imageWrap}>
        <img
          src={destination.image}
          alt={destination.name}
          className={styles.image}
          loading="lazy"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
        <div className={styles.imageBadges}>
          <span className={styles.valueScore} style={scoreStyle}>
            {valueScore.toFixed(1)} ★
          </span>
          {isSaved && <span className={styles.savedBadge}>Saved</span>}
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.header}>
          <div>
            <h3 className={styles.name}>
              {destination.emoji} {destination.name}
            </h3>
            <p className={styles.country}>{destination.country}</p>
          </div>
          <div className={styles.totalPrice}>
            <span className={styles.totalLabel}>est. total</span>
            <span className={styles.totalAmount}>€{costs.total.toLocaleString()}</span>
            <span className={styles.perDay}>€{costs.perDay}/day</span>
          </div>
        </div>

        <p className={styles.tagline}>{destination.tagline}</p>

        {/* Warnings row */}
        <div className={styles.badges}>
          <span
            className={styles.badge}
            style={{ background: crowd.color + "22", color: crowd.color, border: `1px solid ${crowd.color}44` }}
          >
            {crowd.icon} {crowd.label}
          </span>
          <span
            className={styles.badge}
            style={{ background: weather.color + "22", color: weather.color, border: `1px solid ${weather.color}44` }}
          >
            {weather.icon} {weather.label}
          </span>
          {destination.crowds.hurricaneRisk &&
            destination.crowds.hurricaneMonths?.includes(destination.monthIdx + 1) && (
              <span className={`${styles.badge} ${styles.badgeWarning}`}>
                Hurricane risk
              </span>
            )}
        </div>

        {/* Crowd & weather detail warnings */}
        {crowdLevel >= 3 && (
          <div className={styles.warningBox}>
            <span className={styles.warningIcon}>⚠</span>
            {destination.crowds.peakWarning}
          </div>
        )}

        {/* Cheaper dates hint */}
        {cheaperDates.length > 0 && (
          <div className={styles.cheaperDates}>
            <span className={styles.cheaperIcon}>💡</span>
            <span>
              Leaving <strong>{cheaperDates[0].label}</strong> saves ~€{cheaperDates[0].savings} on flights
            </span>
          </div>
        )}

        {/* Price breakdown toggle */}
        <button
          className={styles.expandBtn}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Hide breakdown ▲" : "See price breakdown ▼"}
        </button>

        {expanded && (
          <PriceBreakdown costs={costs} nights={searchParams.nights} />
        )}

        {/* Highlights */}
        {expanded && (
          <div className={styles.highlights}>
            <p className={styles.highlightsTitle}>Top experiences</p>
            <ul>
              {destination.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>
        )}

        {expanded && (
          <p className={styles.visa}>
            <strong>Visa:</strong> {destination.visaInfo}
          </p>
        )}

        <div className={styles.types}>
          {destination.types.slice(0, 4).map((t) => (
            <span key={t} className={styles.typeTag}>{t}</span>
          ))}
        </div>

        <div className={styles.actions}>
          <a
            href={`https://www.skyscanner.net/flights/${searchParams.departureAirport}/${destination.name.replace(/\s/g, "-").toLowerCase()}`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.bookBtn}
          >
            Search flights →
          </a>
          <button
            className={`${styles.saveBtn} ${isSaved ? styles.saveBtnActive : ""}`}
            onClick={() => onSave(destination, costs)}
          >
            {isSaved ? "♥ Saved" : "♡ Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
