import { Bell, Search } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import styles from './Header.module.css';

export function Header() {
  const { currentUser, alerts } = useAppData();

  const unreadAlerts = alerts.filter(a => !a.isRead).length;

  return (
    <header className={styles.header}>
      <div className={styles.searchContainer}>
        <Search className={styles.searchIcon} size={18} />
        <input 
          type="text" 
          placeholder="Search batches, grid zones, clients..." 
          className={styles.searchInput}
        />
      </div>

      <div className={styles.actions}>
        <button className={styles.iconButton}>
          <div className={styles.iconWrapper}>
            <Bell size={20} />
            {unreadAlerts > 0 && <span className={styles.badge}>{unreadAlerts}</span>}
          </div>
        </button>
        <div className={styles.profile}>
          <span className={styles.greeting}>
            Welcome back, <strong>{currentUser?.name}</strong>
          </span>
        </div>
      </div>
    </header>
  );
}
