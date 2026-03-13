import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Map, 
  FileText, 
  Camera, 
  ShieldCheck, 
  Building, 
  LogOut,
  Users
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import styles from './Sidebar.module.css';
import type { Role } from '../../types';

export function Sidebar() {
  const { currentUser, setCurrentUser } = useAppData();

  if (!currentUser) return null;

  const getNavItems = (role: Role) => {
    // A simplified map of which nav items are available to which roles
    // In a real app, this would match router paths exactly.
    switch (role) {
      case 'DMT_ADMIN':
        return [
          { label: 'Platform Overview', icon: <LayoutDashboard size={20} />, path: '/' },
          { label: 'Clients & Onboarding', icon: <Users size={20} />, path: '/' },
          { label: 'Compliance Audit', icon: <ShieldCheck size={20} />, path: '/' },
        ];
      case 'COLLATERAL_MANAGER':
        return [
          { label: 'Inventory Overview', icon: <LayoutDashboard size={20} />, path: '/' },
          { label: 'Grid Mapping', icon: <Map size={20} />, path: '/' },
          { label: 'Security & CCTV', icon: <Camera size={20} />, path: '/' },
        ];
      case 'INVENTORY_CLERK':
        return [
          { label: 'Intake Desk', icon: <LayoutDashboard size={20} />, path: '/' },
          { label: 'Receipt Scanning', icon: <FileText size={20} />, path: '/' },
        ];
      case 'INSPECTION_MANAGER':
        return [
          { label: 'QA Dashboard', icon: <ShieldCheck size={20} />, path: '/' },
          { label: 'Reporting & Certs', icon: <FileText size={20} />, path: '/' },
        ];
      case 'FIELD_INSPECTOR':
        return [
          { label: 'Tasks', icon: <LayoutDashboard size={20} />, path: '/' },
          { label: 'Offline Sync', icon: <FileText size={20} />, path: '/' },
        ];
      case 'FINANCING_BANK':
        return [
          { label: 'Exposure Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
          { label: 'Live Gateways', icon: <Camera size={20} />, path: '/' },
        ];
      case 'CLIENT_DEPOSITOR':
        return [
          { label: 'My Inventory', icon: <Building size={20} />, path: '/' },
          { label: 'Proposals', icon: <FileText size={20} />, path: '/' },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems(currentUser.role);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logoContainer}>
        <div className={styles.logoLogo}>DMT</div>
        <div className={styles.logoText}>Platform</div>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item, idx) => {
          // Mock active state for demo purposes based on index 0
          const isActive = idx === 0; 
          return (
            <Link
              key={item.label}
              to={item.path}
              className={`${styles.navItem} ${isActive ? styles.active : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <div className={styles.userInfo}>
          <div className={styles.avatar}>
            {currentUser.name.charAt(0)}
          </div>
          <div className={styles.userDetails}>
            <span className={styles.userName}>{currentUser.name}</span>
            <span className={styles.userRole}>{currentUser.role.replace('_', ' ')}</span>
          </div>
        </div>
        <button 
          className={styles.logoutBtn}
          onClick={() => setCurrentUser(null)}
          title="Switch Role"
        >
          <LogOut size={18} />
          <span>Switch Role</span>
        </button>
      </div>
    </aside>
  );
}
