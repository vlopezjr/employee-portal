'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import apiClient from '../../lib/api';
import ShippingStatsTable from '../../components/ShippingStatsTable';
import styles from './page.module.css';

export default function ShippingStatsPage() {
  const { loading: authLoading, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [shippingStats, setShippingStats] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchShippingStats();
    }
  }, [isAuthenticated]);

  const fetchShippingStats = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getShippingStats();
      setShippingStats(Array.isArray(data) ? data : []);
      if (data && data.length > 0 && data[0].LastUpdated) {
        setLastUpdated(data[0].LastUpdated);
      }
    } catch (error) {
      console.error('Error fetching shipping stats:', error);
      setShippingStats([]);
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
        <h1>Shipping Stats</h1>
      </div>
      <div className={styles.content}>
        <ShippingStatsTable data={shippingStats} lastUpdated={lastUpdated} />
      </div>
    </div>
  );
}
