'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import apiClient from '../../lib/api';
import CSRStatsTable from '../../components/CSRStatsTable';
import styles from './page.module.css';

export default function CSRStatsPage() {
  const { loading: authLoading, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [csrStats, setCsrStats] = useState([]);
  const [location, setLocation] = useState('MPK');
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCSRStats();
    }
  }, [isAuthenticated, location]);

  const fetchCSRStats = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getCSRStats(location);
      setCsrStats(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching CSR stats:', error);
      setCsrStats([]);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Link href="/" className={styles.backLink}>← Back to Dashboard</Link>
        <h1>CSR Stats</h1>
      </div>
      <div className={styles.content}>
        <div className={styles.filter}>
          <label htmlFor="location">Location: </label>
          <select
            id="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={styles.select}
          >
            <option value="MPK">MPK</option>
            <option value="STL">STL</option>
            <option value="SEA">SEA</option>
          </select>
        </div>
        <div className={styles.tableContainer}>
          <h2>Today's Top 3 CSRs - {location}</h2>
          <CSRStatsTable data={csrStats} location={location} />
        </div>
      </div>
    </div>
  );
}
