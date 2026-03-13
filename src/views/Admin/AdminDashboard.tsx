import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { ShieldCheck, Plus, FileSignature, Settings } from 'lucide-react';
import { StatCards, BarChart, DonutChart, ReportTable } from '../../components/DashboardWidgets/DashboardWidgets';
import styles from './AdminDashboard.module.css';

export function AdminDashboard() {
  const { clients, auditLogs, addProposal, updateClientOnboarding } = useAppData();
  const [searchParams] = useSearchParams();
  const currentView = searchParams.get('view') || 'overview';
  
  // Proposal stub state
  const [proposalClient, setProposalClient] = useState('');
  const [proposalScope, setProposalScope] = useState('Full Collateral Management');

  const handleGenerateProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposalClient) return;
    
    addProposal({
      id: `p_${Date.now()}`,
      clientId: `c_${Date.now()}`,
      clientName: proposalClient,
      status: 'Draft',
      scope: proposalScope,
      commodities: ['To Be Defined'],
      pricingDetails: 'Pending Review',
      createdAt: new Date().toISOString()
    });
    setProposalClient('');
  };

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>System Administration</h1>
          <p className={styles.subtitle}>Manage tenants, platform governance, and system compliance</p>
        </div>
      </header>
      {currentView === 'dashboard' && (
        <>
          <StatCards stats={[
            { label: 'Active Clients', value: clients.length, delta: '+2 this quarter', trend: 'up' },
            { label: 'Platform Users', value: 42, delta: '+5 vs last month', trend: 'up' },
            { label: 'Proposals Sent', value: 12, delta: '3 awaiting signature', trend: 'flat' },
            { label: 'Compliance Score', value: '98.2%', delta: '+0.5%', trend: 'up' },
          ]} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1.25rem' }}>
              <BarChart title="Onboarding Pipeline" bars={[
                { label: 'Digital-Ready', value: 8, max: 15, accent: 'accent5' },
                { label: 'Paper-Heavy', value: 4, max: 15, accent: 'accent2' },
                { label: 'Pending', value: 3, max: 15, accent: 'accent1' },
              ]} />
            </div>
            <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1.25rem' }}>
              <DonutChart segments={[
                { label: 'Active', value: clients.filter(c => c.onboardingStatus === 'Active').length || 5, color: '#10B981' },
                { label: 'Onboarding', value: 3, color: '#F59E0B' },
                { label: 'Pending', value: 2, color: '#6B7280' },
              ]} />
            </div>
          </div>
        </>
      )}

      {currentView === 'reports' && (
        <ReportTable
          title="System Audit Trail"
          columns={['Timestamp', 'User', 'Action', 'Details']}
          data={auditLogs.map(log => ({
            'Timestamp': new Date(log.timestamp).toLocaleString(),
            'User': log.userName,
            'Action': log.action,
            'Details': log.details,
          }))}
        />
      )}

      <div className={styles.grid}>
        {/* Story 1.2: Proposal Generation */}
        {(currentView === 'overview' || currentView === 'proposals') && (
          <Card className={styles.span1}>
            <CardHeader>
              <CardTitle className={styles.cardTitle}>
                <FileSignature size={20} className={styles.icon} />
                Generate Service Proposal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGenerateProposal} className={styles.form}>
                <div className={styles.formGroup}>
                  <label>Prospective Client Name</label>
                  <input 
                    type="text" 
                    value={proposalClient} 
                    onChange={e => setProposalClient(e.target.value)}
                    placeholder="e.g., Nexus Agriculture" 
                    className={styles.input}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Service Scope</label>
                  <select value={proposalScope} onChange={e => setProposalScope(e.target.value)} className={styles.input}>
                    <option>Full Collateral Management</option>
                    <option>Inspection Only</option>
                    <option>Digital Escrow Services</option>
                  </select>
                </div>
                <Button type="submit" className={styles.submitBtn}>
                  <Plus size={16} /> Create Draft Proposal
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Story 1.1 & 1.3: Multi-Tenant Setup & Onboarding */}
        {(currentView === 'overview' || currentView === 'tenants') && (
        <Card className={styles.span2}>
          <CardHeader>
            <CardTitle className={styles.cardTitle}>
              <Settings size={20} className={styles.icon} />
              Tenant & Onboarding Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Client / Tenant</th>
                    <th>Linked Banks</th>
                    <th>Warehouses</th>
                    <th>Operating Model</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map(client => (
                    <tr key={client.id}>
                      <td className={styles.fontMedium}>{client.name}</td>
                      <td>{client.financingBanks.length} Banks</td>
                      <td>{client.warehouses.length} Zones</td>
                      <td>
                        <select 
                          value={client.onboardingStatus === 'Active' ? 'Digital-Ready' : client.onboardingStatus}
                          onChange={(e) => updateClientOnboarding(client.id, e.target.value as any)}
                          className={styles.selectSmall}
                          disabled={client.onboardingStatus === 'Pending'}
                        >
                          <option value="Paper-Heavy">Paper-Heavy (OCR Route)</option>
                          <option value="Digital-Ready">Digital-Ready (API Route)</option>
                        </select>
                      </td>
                      <td>
                        <Badge variant={
                          client.onboardingStatus === 'Active' ? 'success' : 
                          client.onboardingStatus === 'Pending' ? 'warning' : 'info'
                        }>
                          {client.onboardingStatus}
                        </Badge>
                      </td>
                      <td>
                        <Button variant="ghost" size="sm">Configure</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        )}

        {/* Story 1.4: System Compliance */}
        {currentView === 'overview' && (
        <Card className={styles.spanFull}>
          <CardHeader>
            <CardTitle className={styles.cardTitle}>
              <ShieldCheck size={20} className={styles.icon} />
              Platform Compliance Audit Trail
            </CardTitle>
          </CardHeader>
          <CardContent>
             <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.slice(0, 5).map(log => (
                    <tr key={log.id}>
                      <td className={styles.textMuted}>{new Date(log.timestamp).toLocaleString()}</td>
                      <td className={styles.fontMedium}>{log.userName}</td>
                      <td><Badge variant="default">{log.action}</Badge></td>
                      <td className={styles.textMuted}>{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        )}
      </div>
    </div>
  );
}
