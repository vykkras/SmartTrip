import styles from "./PriceBreakdown.module.css";

const rows = [
  { key: "flight", label: "✈ Flights (round-trip)", note: "estimated" },
  { key: "hotel", label: "🏨 Hotel", note: "per stay" },
  { key: "food", label: "🍽 Food & drinks", note: "per stay" },
  { key: "transport", label: "🚌 Local transport", note: "per stay" },
  { key: "activities", label: "🎟 Activities", note: "est." },
];

export default function PriceBreakdown({ costs, nights }) {
  const pct = (val) => Math.round((val / costs.total) * 100);

  return (
    <div className={styles.breakdown}>
      <p className={styles.title}>Price breakdown · {nights} nights</p>
      {rows.map(({ key, label, note }) => (
        <div key={key} className={styles.row}>
          <div className={styles.rowMeta}>
            <span className={styles.rowLabel}>{label}</span>
            <span className={styles.rowNote}>{note}</span>
          </div>
          <div className={styles.barWrap}>
            <div className={styles.bar} style={{ width: `${pct(costs[key])}%` }} />
          </div>
          <span className={styles.rowAmount}>€{costs[key].toLocaleString()}</span>
        </div>
      ))}
      <div className={styles.total}>
        <span>Total estimate</span>
        <span className={styles.totalVal}>€{costs.total.toLocaleString()}</span>
      </div>
      <p className={styles.disclaimer}>
        Estimates based on typical mid-range travel. Actual prices vary — always check live booking sites.
      </p>
    </div>
  );
}
