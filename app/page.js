'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import apiClient from '../lib/api';
import NavigationTree from '../components/NavigationTree';
import DashboardPanel from '../components/DashboardPanel';
import ShippingStatsTable from '../components/ShippingStatsTable';
import CSRStatsTable from '../components/CSRStatsTable';
import styles from './page.module.css';

export default function Home() {
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();
  const [shippingStats, setShippingStats] = useState([]);
  const [csrStats, setCsrStats] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchShippingStats();
      fetchCSRStats();
    }
  }, [isAuthenticated]);

  const fetchShippingStats = async () => {
    try {
      setDataLoading(true);
      const data = await apiClient.getShippingStats();
      setShippingStats(Array.isArray(data) ? data : []);
      if (data && data.length > 0 && data[0].LastUpdated) {
        setLastUpdated(data[0].LastUpdated);
      }
    } catch (error) {
      console.error('Error fetching shipping stats:', error);
      setShippingStats([]);
    } finally {
      setDataLoading(false);
    }
  };

  const fetchCSRStats = async () => {
    try {
      const data = await apiClient.getCSRStats('MPK');
      setCsrStats(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching CSR stats:', error);
      setCsrStats([]);
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (authLoading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.banner}>
        <span className={styles.bannerText}>
          You can find more features and mobile support in our new version of the website.
        </span>
        <button className={styles.newAccountButton}>New Account Page</button>
      </div>
      <div className={styles.mainContent}>
        <aside className={styles.sidebar}>
          <NavigationTree />
        </aside>
        <main className={styles.content}>
          <DashboardPanel title="2025 Holiday Schedule" link="/holiday-schedule" linkText="Click here to see">
            <p>View the complete holiday schedule for 2025.</p>
          </DashboardPanel>

          <DashboardPanel title="True Serial No" link="#" linkText="Click here to access">
            <p>TRUE Doors that have the life time door warranty</p>
            <p>TTS TM TR TA TG STR STA STG</p>
            <p>Per Abby Alberts - True Warranty Department 11/26/13</p>
          </DashboardPanel>

          <DashboardPanel title="Employee Manager" link="/employee-manager" linkText="Click to View">
            <p>Manage employee information and access.</p>
          </DashboardPanel>

          <DashboardPanel title="Open Orders Report" link="#" linkText="Click here to access report">
            <p>View and manage open orders.</p>
          </DashboardPanel>

          <DashboardPanel title="Shipping Stats">
            {dataLoading ? (
              <p>Loading...</p>
            ) : (
              <ShippingStatsTable data={shippingStats} lastUpdated={lastUpdated} />
            )}
          </DashboardPanel>

          <DashboardPanel title="Today's Top 3 CSRs - MPK">
            <CSRStatsTable data={csrStats} location="MPK" />
          </DashboardPanel>

          <div className={styles.logoutSection}>
            <button onClick={handleLogout} className={styles.logoutButton}>
              Logout
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
