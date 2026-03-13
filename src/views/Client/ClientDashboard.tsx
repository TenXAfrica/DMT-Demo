import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { Modal } from '../../components/Modal/Modal';
import { Box, FileSignature, FileBadge, ArrowRight, UserCheck, Shield } from 'lucide-react';
import { StatCards, BarChart, DonutChart, ReportTable } from '../../components/DashboardWidgets/DashboardWidgets';
import styles from './ClientDashboard.module.css';

export function ClientDashboard() {
  const { currentUser, inventoryBatches, inspectionReports, proposals, updateProposalStatus } = useAppData();
  const [searchParams] = useSearchParams();
  const currentView = searchParams.get('view') || 'overview';
  
  const [isProposalOpen, setIsProposalOpen] = useState(false);
  const [activeProposalId, setActiveProposalId] = useState<string | null>(null);

  if (!currentUser) return null;

  // Real-time inventory visibility stub (Story 7.2)
  const clientBatches = inventoryBatches.filter(b => b.clientId === currentUser.id || b.clientName === currentUser.company);
  const totalVolume = clientBatches.reduce((acc, b) => acc + b.quantity, 0);

  // Proposal stubs (Story 7.1)
  const clientProposals = proposals.filter(p => p.clientName === currentUser.company && p.status !== 'Draft');

  // Completed inspections attached to client inventory
  const completedInspections = inspectionReports.filter(r => 
    r.status === 'Approved' && clientBatches.some(b => b.id === r.batchId)
  );

  const handleReviewProposal = (id: string) => {
    setActiveProposalId(id);
    setIsProposalOpen(true);
  };

  const activeProposal = proposals.find(p => p.id === activeProposalId);

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{currentUser.company} Portal</h1>
          <p className={styles.subtitle}>Total supply chain visibility and service management.</p>
        </div>
      </header>

      {currentView === 'dashboard' && (
        <>
          <StatCards stats={[
            { label: 'Total Volume', value: `${totalVolume.toLocaleString()} MT`, delta: 'Under management', trend: 'flat' },
            { label: 'Active Batches', value: clientBatches.length, delta: 'Across all sites', trend: 'flat' },
            { label: 'Pending Agreements', value: clientProposals.filter(p => p.status !== 'Approved').length, delta: 'Awaiting signature', trend: 'flat' },
            { label: 'Certificates', value: completedInspections.length, delta: 'Available for download', trend: 'up' },
          ]} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1.25rem' }}>
              <BarChart title="Volume by Commodity" bars={clientBatches.map((b, i) => ({
                label: b.commodity,
                value: b.quantity,
                max: 5000,
                accent: `accent${(i % 5) + 1}`,
              }))} />
            </div>
            <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1.25rem' }}>
              <DonutChart segments={[
                { label: 'Stored', value: clientBatches.filter(b => b.status === 'Stored').length || 3, color: '#10B981' },
                { label: 'In Transit', value: 1, color: '#3B82F6' },
                { label: 'Released', value: 1, color: '#6B7280' },
              ]} />
            </div>
          </div>
        </>
      )}

      {currentView === 'reports' && (
        <ReportTable
          title="Inventory Activity Report"
          columns={['Batch Ref', 'Commodity', 'Volume (MT)', 'Status', 'Certificate', 'Date']}
          data={clientBatches.map(b => ({
            'Batch Ref': `#${b.id.toUpperCase()}`,
            'Commodity': b.commodity,
            'Volume (MT)': b.quantity.toLocaleString(),
            'Status': b.status,
            'Certificate': completedInspections.some(r => r.batchId === b.id) ? 'Available' : 'Pending',
            'Date': new Date().toLocaleDateString(),
          }))}
        />
      )}

      <div className={styles.grid}>
        {/* Story 7.1: Proposal Approval */}
        {clientProposals.length > 0 && (currentView === 'overview' || currentView === 'agreements') && (
          <Card className={styles.spanFull}>
            <CardHeader>
              <CardTitle className={styles.cardTitle}>
                <FileSignature size={20} className={styles.iconInfo} />
                Pending Service Agreements
              </CardTitle>
            </CardHeader>
            <CardContent>
               <div className={styles.proposalList}>
                 {clientProposals.map(prop => (
                   <div key={prop.id} className={styles.proposalItem}>
                     <div className={styles.propDetails}>
                       <h4>DMT Platform Integration Proposal</h4>
                       <p>Scope: {prop.scope}</p>
                       <span className={styles.propDate}>Sent: {new Date(prop.createdAt).toLocaleDateString()}</span>
                     </div>
                     <div className={styles.propActions}>
                       <Badge variant={prop.status === 'Approved' ? 'success' : 'warning'}>{prop.status}</Badge>
                       {prop.status !== 'Approved' && (
                         <Button onClick={() => handleReviewProposal(prop.id)}>Review & Sign</Button>
                       )}
                     </div>
                   </div>
                 ))}
               </div>
            </CardContent>
          </Card>
        )}

        {/* Story 7.2: Inventory Visibility */}
        {currentView === 'overview' && (
        <Card className={styles.span2}>
          <CardHeader>
            <CardTitle className={styles.cardTitle}>
              <Box size={20} className={styles.icon} />
              Real-Time Stock Portfolio
            </CardTitle>
          </CardHeader>
          <CardContent>
             <div className={styles.summaryStats}>
               <div className={styles.statBox}>
                 <span className={styles.statLabel}>Total Volume Active</span>
                 <span className={styles.statLarge}>{totalVolume.toLocaleString()} MT</span>
               </div>
               <div className={styles.statBox}>
                 <span className={styles.statLabel}>Active Batches</span>
                 <span className={styles.statLarge}>{clientBatches.length}</span>
               </div>
             </div>

             <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Batch Ref</th>
                    <th>Commodity</th>
                    <th>Volume</th>
                    <th>Status</th>
                    <th>Location / Zone</th>
                  </tr>
                </thead>
                <tbody>
                  {clientBatches.map(batch => (
                    <tr key={batch.id}>
                      <td className={styles.fontMedium}>#{batch.id.toUpperCase()}</td>
                      <td>{batch.commodity}</td>
                      <td className={styles.fontMedium}>{batch.quantity.toLocaleString()} {batch.unit}</td>
                      <td>
                        <Badge variant={
                          batch.status === 'Stored' ? 'success' : 
                          batch.status === 'Release Requested' ? 'warning' : 'default'
                        }>
                          {batch.status}
                        </Badge>
                      </td>
                      <td className={styles.textMuted}>{batch.gridZoneId ? 'Zone Mapped' : 'Processing Intake'}</td>
                    </tr>
                  ))}
                  {clientBatches.length === 0 && (
                    <tr><td colSpan={5} className={styles.emptyState}>No inventory currently under management.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        )}

        {currentView === 'overview' && (
        <div className={styles.sideCol}>
          <Card>
            <CardHeader>
              <CardTitle className={styles.cardTitle}>
                <FileBadge size={20} className={styles.icon} />
                Recent Certificates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={styles.certList}>
                {completedInspections.slice(0, 5).map(cert => (
                  <div key={cert.id} className={styles.certItem}>
                     <div className={styles.certIcon}><Shield size={20} /></div>
                     <div className={styles.certData}>
                       <strong>Batch #{cert.batchId.toUpperCase()}</strong>
                       <span>{new Date(cert.createdAt).toLocaleDateString()}</span>
                     </div>
                     <button className={styles.downloadBtn} title="Download PDF Certificate stub">
                       <ArrowRight size={16} />
                     </button>
                  </div>
                ))}
                {completedInspections.length === 0 && (
                  <p className={styles.emptyState}>No completed certificates available.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        )}
      </div>

      {/* Contract Approval Modal */}
      <Modal 
        isOpen={isProposalOpen} 
        onClose={() => setIsProposalOpen(false)} 
        title="DMT Service Agreement"
        size="lg"
      >
        {activeProposal && (
          <div className={styles.proposalModal}>
             <div className={styles.contractDocument}>
               <h3>Master Services Agreement</h3>
               <p><strong>Prepared For:</strong> {activeProposal.clientName}</p>
               <p><strong>Scope of Work:</strong> {activeProposal.scope}</p>
               <p><strong>Covered Commodities:</strong> {activeProposal.commodities.join(', ')}</p>
               <p className={styles.pricingSection}><strong>Fee Structure:</strong> {activeProposal.pricingDetails}</p>
               
               <div className={styles.legalese}>
                 <p>By signing this document cryptographically below, {activeProposal.clientName} agrees to the terms and conditions outlined in the DMT Platform Terms of Service. Upon execution, your tenant workspace and physical warehousing zones will be automatically provisioned via API.</p>
               </div>
             </div>

             <div className={styles.signatureBlock}>
               <div className={styles.digitalSignatureInfo}>
                 <UserCheck size={20} className={styles.sigIcon} />
                 <span>Authenticated as: <strong>{currentUser.name}</strong></span>
               </div>
               <Button 
                variant="primary" 
                size="lg" 
                className={styles.signBtn}
                onClick={() => {
                  updateProposalStatus(activeProposal.id, 'Approved');
                  setIsProposalOpen(false);
                }}
              >
                 <FileSignature size={18} /> Cryptographically Sign & Approve
               </Button>
             </div>
          </div>
        )}
      </Modal>

    </div>
  );
}
