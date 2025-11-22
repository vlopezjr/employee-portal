import styles from './ShippingStatsTable.module.css';

export default function ShippingStatsTable({ data, lastUpdated }) {
  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Location</th>
            <th>Quotes</th>
            <th>Orders</th>
            <th>Shipments</th>
          </tr>
        </thead>
        <tbody>
          {data && data.map((row, index) => (
            <tr key={index}>
              <td>{row.Location}</td>
              <td>{row.Quotes}</td>
              <td>{row.Orders}</td>
              <td>{row.Shipments}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {lastUpdated && (
        <div className={styles.footer}>
          <span>Last Updated: {new Date(lastUpdated).toLocaleString()}</span>
          <span className={styles.packageValue}>
            Package Value
            <span className={styles.helpIcon}>?</span>
          </span>
        </div>
      )}
    </div>
  );
}

