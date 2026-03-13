import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { Modal } from '../../components/Modal/Modal';
import { TrendingUp, ShieldCheck, Camera, BellRing, Check, X } from 'lucide-react';
import { StatCards, BarChart, DonutChart, ReportTable } from '../../components/DashboardWidgets/DashboardWidgets';
import styles from './BankDashboard.module.css';

export function BankDashboard() {
  const { currentUser, inventoryBatches, releaseRequests, updateReleaseRequestStatus, alerts } = useAppData();
  const [searchParams] = useSearchParams();
  const currentView = searchParams.get('view') || 'overview';
  
  const [isCctvOpen, setIsCctvOpen] = useState(false);
  const [activeCameraBatch, setActiveCameraBatch] = useState<string | null>(null);

  if (!currentUser) return null;

  // Filter specific to this bank's exposure
  const pledgedBatches = inventoryBatches.filter(b => b.financingBankId === currentUser.id);
  const totalExposureMT = pledgedBatches.reduce((sum, b) => sum + b.quantity, 0);
  
  // Pending authorization requests for this bank
  const pendingRequests = releaseRequests.filter(r => r.bankId === currentUser.id && r.status === 'Pending Bank Approval');

  // Alerts related to pledged assets
  const bankAlerts = alerts.filter(a => {
    const isRelated = pledgedBatches.some(b => b.id === a.relatedEntityId || b.gridZoneId === a.relatedEntityId);
    return isRelated;
  });

  const handleOpenCctv = (batchRef: string) => {
    setActiveCameraBatch(batchRef);
    setIsCctvOpen(true);
  };

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Bank Exposure Portal</h1>
          <p className={styles.subtitle}>Monitor real-time exposure, verify pledged assets, and authorize releases.</p>
        </div>
        <div className={styles.exposureSummary}>
           <span className={styles.exposureLabel}>Total Secured Assets</span>
           <span className={styles.exposureValue}>{totalExposureMT.toLocaleString()} MT</span>
        </div>
      </header>

      {currentView === 'dashboard' && (
        <>
          <StatCards stats={[
            { label: 'Total Exposure', value: `${totalExposureMT.toLocaleString()} MT`, delta: 'Across all pledges', trend: 'flat' },
            { label: 'Active Pledges', value: pledgedBatches.length, delta: 'Under management', trend: 'flat' },
            { label: 'Pending Releases', value: pendingRequests.length, delta: 'Awaiting authorization', trend: 'flat' },
            { label: 'Active Alerts', value: bankAlerts.length, delta: bankAlerts.length > 0 ? 'Requires attention' : 'All clear', trend: bankAlerts.length > 0 ? 'down' : 'up' },
          ]} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1.25rem' }}>
              <BarChart title="Exposure by Commodity" bars={[
                { label: 'Maize', value: 3200, max: 5000, accent: 'accent2' },
                { label: 'Wheat', value: 1800, max: 5000, accent: 'accent1' },
                { label: 'Soybean', value: 950, max: 5000, accent: 'accent5' },
              ]} />
            </div>
            <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1.25rem' }}>
              <DonutChart segments={[
                { label: 'Stored', value: pledgedBatches.filter(b => b.status === 'Stored').length || 3, color: '#10B981' },
                { label: 'Release Pending', value: pendingRequests.length || 1, color: '#F59E0B' },
                { label: 'Released', value: 1, color: '#6B7280' },
              ]} />
            </div>
          </div>
        </>
      )}

      {currentView === 'reports' && (
        <ReportTable
          title="Exposure & Authorization Log"
          columns={['Batch Ref', 'Client', 'Commodity', 'Volume (MT)', 'Status', 'Last Verified']}
          data={pledgedBatches.map(b => ({
            'Batch Ref': `#${b.id.toUpperCase()}`,
            'Client': b.clientName,
            'Commodity': b.commodity,
            'Volume (MT)': b.quantity.toLocaleString(),
            'Status': b.status,
            'Last Verified': new Date().toLocaleDateString(),
          }))}
        />
      )}

      <div className={styles.grid}>
        {/* Story 6.1 & 6.2: Exposure Dashboard & Geofenced Video Gateway */}
        {(currentView === 'overview' || currentView === 'cctv') && (
        <Card className={styles.span2}>
          <CardHeader>
            <CardTitle className={styles.cardTitle}>
              <TrendingUp size={20} className={styles.icon} />
              Pledged Asset Portfolio
            </CardTitle>
          </CardHeader>
          <CardContent>
             <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Batch Ref</th>
                    <th>Depositor</th>
                    <th>Commodity</th>
                    <th>Volume</th>
                    <th>Status</th>
                    <th>Live Verification</th>
                  </tr>
                </thead>
                <tbody>
                  {pledgedBatches.map(batch => (
                    <tr key={batch.id}>
                      <td className={styles.fontMedium}>#{batch.id.toUpperCase()}</td>
                      <td>{batch.clientName}</td>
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
                      <td>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleOpenCctv(batch.id)}
                          disabled={!batch.gridZoneId || batch.status === 'Released'}
                        >
                          <Camera size={14} className={styles.btnIcon} /> View CCTV
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {pledgedBatches.length === 0 && (
                    <tr><td colSpan={6} className={styles.emptyState}>No pledged assets currently associated with your institution.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        )}

        {currentView === 'overview' && (
        <div className={styles.sideCol}>
          {/* Story 6.3: Release Authorization */}
          <Card>
            <CardHeader>
              <CardTitle className={styles.cardTitle}>
                <ShieldCheck size={20} className={styles.icon} />
                Release Authorizations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={styles.requestList}>
                {pendingRequests.map(req => (
                  <div key={req.id} className={styles.requestItem}>
                    <div className={styles.reqHeader}>
                      <strong>Batch #{req.batchId.toUpperCase()}</strong>
                      <span className={styles.reqTime}>{new Date(req.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <p className={styles.reqAction}>Clearance requested for physical dispatch.</p>
                    <div className={styles.reqActions}>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className={styles.rejectBtn}
                        onClick={() => updateReleaseRequestStatus(req.id, 'Rejected')}
                      >
                        <X size={14} /> Reject
                      </Button>
                      <Button 
                        variant="primary" 
                        size="sm"
                        onClick={() => updateReleaseRequestStatus(req.id, 'Approved')}
                      >
                        <Check size={14} /> Approve
                      </Button>
                    </div>
                  </div>
                ))}
                {pendingRequests.length === 0 && (
                  <p className={styles.emptyState}>All release requests processed.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Story 6.4: Anomaly Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className={styles.cardTitle}>
                <BellRing size={20} className={styles.iconAlert} />
                Asset Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={styles.alertList}>
                {bankAlerts.map(alert => (
                  <div key={alert.id} className={`${styles.alertItem} ${!alert.isRead ? styles.unread : ''}`}>
                    <Badge variant={alert.type === 'Security' ? 'error' : 'warning'} className={styles.alertBadge}>
                      {alert.type}
                    </Badge>
                    <p className={styles.alertMsg}>{alert.message}</p>
                    <span className={styles.alertTime}>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
                {bankAlerts.length === 0 && (
                  <p className={styles.emptyState}>No active alerts on pledged assets.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        )}
      </div>

      <Modal 
        isOpen={isCctvOpen} 
        onClose={() => setIsCctvOpen(false)} 
        title={`Geofenced Security Feed: Batch #${activeCameraBatch?.toUpperCase()}`}
        size="lg"
      >
        <div className={styles.videoAlerts}>
           <Badge variant="info">Restricted View</Badge>
           <span className={styles.videoMeta}>Camera angle algorithmically restricted to pledged Grid Zone only.</span>
        </div>
        <div className={styles.videoContainer}>
          <iframe 
             width="100%" 
             height="450" 
             src="https://www.youtube.com/embed/1EiC9bvVGnk?autoplay=1&mute=1&controls=0" 
             title="Geofenced CCTV Stream Stub" 
             frameBorder="0" 
             allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
             allowFullScreen
             className={styles.videoPlayer}
          ></iframe>
          <div className={styles.videoOverlay}>
            <div className={styles.recordingDot}></div>
            <span>BANK AUDIT REC • BATCH {activeCameraBatch?.toUpperCase()}</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
