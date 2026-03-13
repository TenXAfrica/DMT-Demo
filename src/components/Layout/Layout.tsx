import { useState } from 'react';
import { Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { 
  Building, LayoutDashboard, FileText, Database, Shield, CheckSquare, Camera, ArrowRightLeft, Menu, X, Map, BarChart3, ClipboardList 
} from 'lucide-react';
import { Button } from '../Button/Button';
import styles from './Layout.module.css';

export function Layout() {
  const { currentUser, logout } = useAppData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const currentView = searchParams.get('view') || 'overview';

  if (!currentUser) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getNavItems = () => {
    switch(currentUser.role) {
      case 'DMT_ADMIN': return [
        { label: 'Dashboard', icon: <BarChart3 size={20} />, view: 'dashboard' },
        { label: 'Platform Overview', icon: <Shield size={20} />, view: 'overview' },
        { label: 'Multi-Tenant Setup', icon: <Building size={20} />, view: 'tenants' },
        { label: 'Proposals', icon: <FileText size={20} />, view: 'proposals' },
        { label: 'Reports', icon: <ClipboardList size={20} />, view: 'reports' }
      ];
      case 'COLLATERAL_MANAGER': return [
        { label: 'Dashboard', icon: <BarChart3 size={20} />, view: 'dashboard' },
        { label: 'Grid Tracking', icon: <Map size={20} />, view: 'grid' },
        { label: 'Security Approval', icon: <Shield size={20} />, view: 'security' },
        { label: 'Reports', icon: <ClipboardList size={20} />, view: 'reports' }
      ];
      case 'INVENTORY_CLERK': return [
        { label: 'Dashboard', icon: <BarChart3 size={20} />, view: 'dashboard' },
        { label: 'Intake Desk', icon: <CheckSquare size={20} />, view: 'overview' },
        { label: 'Bulk Imports', icon: <Database size={20} />, view: 'bulk' },
        { label: 'Reports', icon: <ClipboardList size={20} />, view: 'reports' }
      ];
      case 'INSPECTION_MANAGER': return [
        { label: 'Dashboard', icon: <BarChart3 size={20} />, view: 'dashboard' },
        { label: 'QC Review Hub', icon: <CheckSquare size={20} />, view: 'overview' },
        { label: 'AI Checklists', icon: <FileText size={20} />, view: 'checklists' },
        { label: 'Reports', icon: <ClipboardList size={20} />, view: 'reports' }
      ];
      case 'FIELD_INSPECTOR': return [
        { label: 'Dashboard', icon: <BarChart3 size={20} />, view: 'dashboard' },
        { label: 'My Tasks', icon: <CheckSquare size={20} />, view: 'overview' },
        { label: 'Sync Status', icon: <Database size={20} />, view: 'sync' },
        { label: 'Reports', icon: <ClipboardList size={20} />, view: 'reports' }
      ];
      case 'FINANCING_BANK': return [
        { label: 'Dashboard', icon: <BarChart3 size={20} />, view: 'dashboard' },
        { label: 'Exposure Portfolio', icon: <LayoutDashboard size={20} />, view: 'overview' },
        { label: 'Live Gateways', icon: <Camera size={20} />, view: 'cctv' },
        { label: 'Reports', icon: <ClipboardList size={20} />, view: 'reports' }
      ];
      case 'CLIENT_DEPOSITOR': return [
        { label: 'Dashboard', icon: <BarChart3 size={20} />, view: 'dashboard' },
        { label: 'My Portfolio', icon: <LayoutDashboard size={20} />, view: 'overview' },
        { label: 'Agreements', icon: <FileText size={20} />, view: 'agreements' },
        { label: 'Reports', icon: <ClipboardList size={20} />, view: 'reports' }
      ];
      default: return [];
    }
  };

  const navItems = getNavItems();

  const getRoleDisplayName = (role: string) => {
    const map: Record<string, string> = {
      'DMT_ADMIN': 'System Admin',
      'COLLATERAL_MANAGER': 'Collateral Manager',
      'INVENTORY_CLERK': 'Inventory Clerk',
      'INSPECTION_MANAGER': 'Inspection Manager',
      'FIELD_INSPECTOR': 'Field Inspector',
      'FINANCING_BANK': 'Financing Bank',
      'CLIENT_DEPOSITOR': 'Client / Depositor'
    };
    return map[role] || role;
  };

  return (
    <div className={styles.layout}>
      {/* Mobile Backdrop */}
      {sidebarOpen && <div className={styles.backdrop} onClick={() => setSidebarOpen(false)}></div>}
      
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarHeader}>
           <div className={styles.logo}>DMT Platform</div>
           <button className={styles.closeBtn} onClick={() => setSidebarOpen(false)}>
             <X size={24} />
           </button>
        </div>

        <nav className={styles.nav}>
          {navItems.map((item, idx) => (
            <button 
              key={idx} 
              onClick={() => {
                navigate(`/dashboard?view=${item.view}`);
                setSidebarOpen(false);
              }}
              className={`${styles.navItem} ${currentView === item.view ? styles.active : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className={styles.sidebarFooter}>
           <div className={styles.userInfo}>
             <div className={styles.avatar}>{currentUser.name.charAt(0)}</div>
             <div className={styles.userDetails}>
                <span className={styles.userName}>{currentUser.name}</span>
                <span className={styles.userRole}>{getRoleDisplayName(currentUser.role)}</span>
             </div>
           </div>
           
           <div className={styles.footerActions}>
              <Button variant="outline" size="sm" onClick={handleLogout} className={styles.switchBtn}>
                 <ArrowRightLeft size={16} /> Switch Role
              </Button>
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={styles.main}>
        {/* Top Header */}
        <header className={styles.topbar}>
          <button className={styles.menuBtn} onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          
          <div className={styles.topbarRight}>
            <span className={styles.envTag}>Prototype Sandbox</span>
          </div>
        </header>

        {/* Page Content */}
        <div className={styles.content}>
           <Outlet />
        </div>
      </main>
    </div>
  );
}
