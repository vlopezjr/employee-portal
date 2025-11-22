'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import apiClient from '../../lib/api';
import styles from './page.module.css';

export default function HolidaySchedulePage() {
  const { loading: authLoading, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [holidays, setHolidays] = useState([]);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchHolidays();
    }
  }, [isAuthenticated]);

  const fetchHolidays = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getHolidays();
      setHolidays(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching holiday schedule:', error);
      setHolidays([]);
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
        <h1>2025 Holiday Schedule</h1>
      </div>
      <div className={styles.content}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Holiday Name</th>
            </tr>
          </thead>
          <tbody>
            {holidays.length > 0 ? (
              holidays.map((holiday, index) => (
                <tr key={index}>
                  <td>{new Date(holiday.date || holiday.Date || holiday).toLocaleDateString()}</td>
                  <td>{holiday.name || holiday.Name || holiday}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="2" className={styles.noData}>No holiday data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
