import { getBudgetPools } from "../../utils/budgetCalculator";
import styles from "./BudgetPools.module.css";

export default function BudgetPools({ destinations, params }) {
  const pools = getBudgetPools(destinations, params);

  if (!pools.length) return null;

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Trips by budget</h2>
      <div className={styles.pools}>
        {pools.map((pool) => (
          <div key={pool.label} className={styles.pool}>
            <div className={styles.poolHeader}>
              <span className={styles.poolLabel}>{pool.label}</span>
              <span className={styles.poolCount}>{pool.destinations.length} places</span>
            </div>
            <div className={styles.poolDests}>
              {pool.destinations.map((dest) => (
                <div key={dest.id} className={styles.poolDest}>
                  <span className={styles.poolEmoji}>{dest.emoji}</span>
                  <span className={styles.poolName}>{dest.name}</span>
                  <span className={styles.poolPrice}>€{dest.costs.total.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
