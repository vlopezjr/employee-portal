'use client';

import { useState } from 'react';
import styles from './NavigationTree.module.css';

export default function NavigationTree() {
  const [expanded, setExpanded] = useState({
    'it-tools': true,
    'sales': true,
    'benefits': true,
    'tools': true
  });

  const [checked, setChecked] = useState({});

  const toggleExpanded = (key) => {
    setExpanded(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const toggleChecked = (key) => {
    setChecked(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const navigationItems = {
    'it-tools': {
      label: 'IT Tools',
      items: [
        { key: 'wiki', label: 'Wiki' },
        { key: 'paypal', label: 'Paypal Manager' },
        { key: 'office-assistant', label: 'OfficeAssistant Help' },
        { key: 'msdn', label: 'MSDN Subscriptions' },
        { key: 'user-manager', label: 'Unified User Manager' }
      ]
    },
    'sales': {
      label: 'Sales',
      items: [
        { key: 'sales-premium', label: 'Sales Premium' },
        { key: 'yearly-chart', label: 'Yearly Sales Chart' },
        { key: 'historical-chart', label: 'Historical Sales Chart - July 2025' },
        { key: 'sales-forecast', label: 'Sales Forecast' }
      ]
    },
    'benefits': {
      label: 'Benefits',
      items: [
        { key: '401k', label: 'Your 401K Retirement Plan' },
        { key: 'healthcare', label: 'Healthcare' },
        { key: 'lincoln-401k', label: 'Lincoln Financial 401K' },
        { key: 'unum-disability', label: 'Unum Disability Insurance Handbook' },
        { key: 'unum-cpc', label: 'Unum CPC Life' },
        { key: 'unum-voluntary', label: 'Unum Voluntary Life' },
        { key: 'workers-comp', label: 'CA Workers Compensation Claim Kit' },
        { key: 'photo-albums', label: 'Photo Albums' }
      ]
    },
    'tools': {
      label: 'Tools',
      items: [
        { key: 'trivia', label: 'Trivia' },
        { key: 'shipping', label: 'Shipping', hasChildren: true },
        { key: 'unit-conversion', label: 'Unit Conversion Tool' }
      ]
    }
  };

  return (
    <nav className={styles.navigation}>
      <ul className={styles.tree}>
        {Object.entries(navigationItems).map(([categoryKey, category]) => (
          <li key={categoryKey} className={styles.category}>
            <div 
              className={styles.categoryHeader}
              onClick={() => toggleExpanded(categoryKey)}
            >
              <span className={styles.expandIcon}>
                {expanded[categoryKey] ? '▼' : '▶'}
              </span>
              <span className={styles.categoryLabel}>{category.label}</span>
            </div>
            {expanded[categoryKey] && (
              <ul className={styles.items}>
                {category.items.map((item) => (
                  <li key={item.key} className={styles.item}>
                    <label className={styles.itemLabel}>
                      <input
                        type="checkbox"
                        checked={checked[item.key] || false}
                        onChange={() => toggleChecked(item.key)}
                        className={styles.checkbox}
                      />
                      <span>{item.label}</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

