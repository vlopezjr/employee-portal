import styles from './DashboardPanel.module.css';
import Link from 'next/link';

export default function DashboardPanel({ title, children, link, linkText }) {
  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>{title}</h3>
      <div className={styles.content}>
        {children}
        {link && (
          <Link href={link} className={styles.link}>
            {linkText || 'Click here to access'}
          </Link>
        )}
      </div>
    </div>
  );
}

