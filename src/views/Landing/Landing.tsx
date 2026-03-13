import { useNavigate } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { ShieldCheck, Map, FileText, Camera, Building, LayoutDashboard, Users } from 'lucide-react';
import styles from './Landing.module.css';

const roleDetails = [
  { id: 'u1', role: 'DMT_ADMIN', title: 'System Admin', desc: 'Platform governance, multi-tenant setup, and system compliance.', icon: ShieldCheck, color: '#10B981' },
  { id: 'u2', role: 'COLLATERAL_MANAGER', title: 'Collateral Manager', desc: 'Inventory integrity, warehouse security orchestration, and releases.', icon: Map, color: '#3B82F6' },
  { id: 'u3', role: 'INVENTORY_CLERK', title: 'Inventory Clerk', desc: 'Digitizing legacy data, managing paper receipts, daily data entry.', icon: FileText, color: '#F59E0B' },
  { id: 'u4', role: 'INSPECTION_MANAGER', title: 'Inspection Manager', desc: 'Protocol creation, quality control, and client reporting.', icon: LayoutDashboard, color: '#8B5CF6' },
  { id: 'u5', role: 'FIELD_INSPECTOR', title: 'Field Inspector', desc: 'On-site task execution in low-connectivity environments.', icon: Camera, color: '#EC4899' },
  { id: 'u6', role: 'FINANCING_BANK', title: 'Financing Bank', desc: 'Exposure monitoring, security verification, and release authorization.', icon: Building, color: '#15351D' },
  { id: 'u7', role: 'CLIENT_DEPOSITOR', title: 'Client / Depositor', desc: 'Contract approval and total supply chain visibility.', icon: Users, color: '#0F766E' },
];

export function LandingPage() {
  const { users, setCurrentUser } = useAppData();
  const navigate = useNavigate();

  const handleSelectRole = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      navigate('/dashboard'); // generic redirect based on mock logic
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoLogo}>DMT</span> Platform Prototype
        </div>
        <p className={styles.subtitle}>Select a role to explore the interactive demo</p>
      </header>
      
      <main className={styles.grid}>
        {roleDetails.map(({ id, title, desc, icon: Icon, color }) => (
          <button 
            key={id}
            className={styles.roleCard}
            onClick={() => handleSelectRole(id)}
          >
            <div className={styles.iconWrapper} style={{ backgroundColor: `${color}15`, color }}>
              <Icon size={32} />
            </div>
            <div className={styles.content}>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
            <div className={styles.arrow}>&rarr;</div>
          </button>
        ))}
      </main>

      <footer className={styles.footer}>
        <p>This is an interactable mock frontend prototype for presentation purposes.</p>
      </footer>
    </div>
  );
}
