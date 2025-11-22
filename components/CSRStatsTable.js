import styles from './CSRStatsTable.module.css';

export default function CSRStatsTable({ data, location = 'MPK' }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>CSR</th>
            <th>Orders</th>
            <th>Sales</th>
          </tr>
        </thead>
        <tbody>
          {data && data.map((row, index) => (
            <tr key={index}>
              <td>{row.CSR}</td>
              <td>{row.Orders}</td>
              <td>{formatCurrency(row.Sales)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

