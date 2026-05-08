import styles from "./SavedTrips.module.css";

export default function SavedTrips({ saved, onRemove }) {
  if (!saved.length) return null;

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Saved trips ({saved.length})</h2>
      <div className={styles.list}>
        {saved.map((trip) => (
          <div key={trip.id} className={styles.item}>
            <div className={styles.itemLeft}>
              <span className={styles.emoji}>{trip.emoji}</span>
              <div>
                <p className={styles.name}>{trip.name}</p>
                <p className={styles.sub}>{trip.country} · €{trip.costs.total.toLocaleString()} · {trip.params.nights} nights</p>
              </div>
            </div>
            <div className={styles.itemRight}>
              <a
                href={`https://www.skyscanner.net/flights/${trip.params.departureAirport}/${trip.name.replace(/\s/g, "-").toLowerCase()}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.bookBtn}
              >
                Book →
              </a>
              <button
                className={styles.removeBtn}
                onClick={() => onRemove(trip.id)}
                title="Remove from saved"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
