import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { Modal } from '../../components/Modal/Modal';
import { Map, Camera, ShieldAlert, CheckCircle } from 'lucide-react';
import styles from './CollateralDashboard.module.css';

export function CollateralDashboard() {
  const { gridZones, inventoryBatches, releaseRequests, updateReleaseRequestStatus } = useAppData();
  const [searchParams] = useSearchParams();
  const currentView = searchParams.get('view') || 'overview';
  
  const [isCctvOpen, setIsCctvOpen] = useState(false);
  const [activeCameraZone, setActiveCameraZone] = useState('');

  const handleOpenCctv = (zoneName: string) => {
    setActiveCameraZone(zoneName);
    setIsCctvOpen(true);
  };

  // Filter requests that are pending bank approval (or approved and waiting dispatch)
  const activeRequests = releaseRequests;

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Collateral Management</h1>
          <p className={styles.subtitle}>Inventory integrity, grid mapping, and security orchestration</p>
        </div>
      </header>

      <div className={styles.grid}>
        {/* Story 2.1 & 2.2: Grid Mapping & Security Monitoring */}
        {(currentView === 'overview' || currentView === 'grid') && (
        <Card className={styles.span2}>
          <CardHeader>
            <CardTitle className={styles.cardTitle}>
              <Map size={20} className={styles.icon} />
              Warehouse Grid Mapping & CCTV
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={styles.gridMap}>
              {gridZones.map(zone => {
                const batchesInZone = inventoryBatches.filter(b => b.gridZoneId === zone.id);
                const totalQty = batchesInZone.reduce((sum, b) => sum + b.quantity, 0);
                
                return (
                  <div key={zone.id} className={styles.gridCell}>
                    <div className={styles.cellHeader}>
                      <span className={styles.zoneName}>{zone.name}</span>
                      <Badge variant={zone.status === 'Secure' ? 'success' : 'warning'}>
                        {zone.status}
                      </Badge>
                    </div>
                    <div className={styles.cellBody}>
                      <div className={styles.stat}>
                        <span className={styles.statLabel}>Batches</span>
                        <span className={styles.statValue}>{batchesInZone.length}</span>
                      </div>
                      <div className={styles.stat}>
                        <span className={styles.statLabel}>Total Volume</span>
                        <span className={styles.statValue}>{totalQty.toLocaleString()} MT</span>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className={styles.cameraBtn}
                      onClick={() => handleOpenCctv(zone.name)}
                    >
                      <Camera size={16} /> View Live Feed
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        )}

        {/* Story 2.3: Multi-Party Release Approvals */}
        {(currentView === 'overview' || currentView === 'security') && (
        <Card className={styles.span1}>
          <CardHeader>
            <CardTitle className={styles.cardTitle}>
              <ShieldAlert size={20} className={styles.icon} />
              Release Authorization Queue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={styles.releaseList}>
              {activeRequests.map(request => {
                const batch = inventoryBatches.find(b => b.id === request.batchId);
                if (!batch) return null;

                return (
                  <div key={request.id} className={styles.releaseItem}>
                    <div className={styles.releaseHeader}>
                      <span className={styles.batchRef}>Batch #{batch.id.toUpperCase()}</span>
                      <Badge variant={
                        request.status === 'Approved' ? 'success' : 
                        request.status === 'Pending Bank Approval' ? 'warning' : 'info'
                      }>
                        {request.status}
                      </Badge>
                    </div>
                    <div className={styles.releaseDetails}>
                      <p><strong>Client:</strong> {batch.clientName}</p>
                      <p><strong>Commodity:</strong> {batch.quantity.toLocaleString()} {batch.unit} {batch.commodity}</p>
                    </div>
                    {request.status === 'Approved' && (
                      <Button 
                        variant="primary" 
                        size="sm" 
                        className={styles.dispatchBtn}
                        onClick={() => updateReleaseRequestStatus(request.id, 'Dispatched')}
                      >
                        <CheckCircle size={16} /> Authorize Physical Dispatch
                      </Button>
                    )}
                  </div>
                );
              })}
              {activeRequests.length === 0 && (
                <div className={styles.emptyState}>No active release requests.</div>
              )}
            </div>
          </CardContent>
        </Card>
        )}
      </div>

      <Modal 
        isOpen={isCctvOpen} 
        onClose={() => setIsCctvOpen(false)} 
        title={`Live CCTV Feed: ${activeCameraZone}`}
        size="lg"
      >
        <div className={styles.videoContainer}>
          {/* Using a public earthcam or similar stub stream for the demo */}
          <iframe 
             width="100%" 
             height="450" 
             src="https://www.youtube.com/embed/1EiC9bvVGnk?autoplay=1&mute=1&controls=0" 
             title="CCTV Stream Stub" 
             frameBorder="0" 
             allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
             allowFullScreen
             className={styles.videoPlayer}
          ></iframe>
          <div className={styles.videoOverlay}>
            <div className={styles.recordingDot}></div>
            <span>LIVE REC • {activeCameraZone.toUpperCase()}</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
