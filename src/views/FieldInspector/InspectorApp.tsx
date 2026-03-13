import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { Card, CardContent } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { Camera, WifiOff, Wifi, CloudOff, CloudLightning, FileText, CheckCircle, UploadCloud, Map } from 'lucide-react';
import { StatCards, BarChart, ReportTable } from '../../components/DashboardWidgets/DashboardWidgets';
import styles from './InspectorApp.module.css';

export function InspectorApp() {
  const { inventoryBatches, addInspectionReport } = useAppData();
  const [searchParams] = useSearchParams();
  const currentView = searchParams.get('view') || 'overview';
  
  // Fake "Mobile App" State
  const [isOffline, setIsOffline] = useState(false);
  const [hasUnsyncedData, setHasUnsyncedData] = useState(false);
  const [activeTask, setActiveTask] = useState<string | null>(null);
  const [capturedMedia, setCapturedMedia] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Stubs for tasks
  const storedBatches = inventoryBatches.filter(b => b.status === 'Stored');

  // Toggle offline simulation
  const toggleConnection = () => {
    setIsOffline(!isOffline);
  };

  // Auto-sync simulation when connection returns
  useEffect(() => {
    if (!isOffline && hasUnsyncedData) {
      setIsSyncing(true);
      setTimeout(() => {
        setIsSyncing(false);
        setHasUnsyncedData(false);
      }, 2000);
    }
  }, [isOffline, hasUnsyncedData]);

  const handleCaptureMedia = () => {
    setCapturedMedia([...capturedMedia, `stub-photo-${Date.now()}.jpg`]);
  };

  const handleSubmitTask = () => {
    if (!activeTask) return;
    
    // Create the mock report
    addInspectionReport({
      id: `r_${Date.now()}`,
      batchId: activeTask,
      inspectorId: 'u5',
      type: 'Routine Quality Check',
      status: 'Submitted',
      data: {
        'Visual Grade': 'Grade 1',
        'Pests Found': 'None detected',
        'Inspector Notes': 'Stock condition excellent.'
      },
      mediaUrls: capturedMedia,
      createdAt: new Date().toISOString()
    });

    setActiveTask(null);
    setCapturedMedia([]);

    if (isOffline) {
      setHasUnsyncedData(true);
    }
  };

  return (
    <div className={styles.mobileContainer}>
      <div className={styles.mobileFrame}>
        
        {/* Fake Mobile Status Bar */}
        <div className={styles.statusBar}>
          <span>9:41</span>
          <div className={styles.statusIcons}>
            {isOffline ? <WifiOff size={14} className={styles.offlineIcon} /> : <Wifi size={14} />}
            <div className={styles.battery}></div>
          </div>
        </div>

        {/* App Header */}
        <header className={styles.appHeader}>
          <div className={styles.appHeaderInner}>
            <h1 className={styles.appTitle}>DMT Field Ops</h1>
            <button className={styles.connectionToggle} onClick={toggleConnection}>
              {isOffline ? (
                <Badge variant="error" className={styles.syncBadge}><CloudOff size={12}/> Offline Mode</Badge>
              ) : hasUnsyncedData ? (
                <Badge variant="warning" className={styles.syncBadge}><UploadCloud size={12}/> Pending Sync</Badge>
              ) : isSyncing ? (
                <Badge variant="info" className={styles.syncBadge}><CloudLightning size={12}/> Syncing...</Badge>
              ) : (
                <Badge variant="success" className={styles.syncBadge}><CheckCircle size={12}/> Online</Badge>
              )}
            </button>
          </div>
        </header>

        {/* Main App Content */}
        <div className={styles.appContent}>

          {currentView === 'dashboard' && (
            <>
              <StatCards stats={[
                { label: 'Tasks Completed', value: 18, delta: 'This week', trend: 'up' },
                { label: 'Pending Inspections', value: storedBatches.length, delta: 'Assigned', trend: 'flat' },
                { label: 'Photos Captured', value: 47, delta: '+12 today', trend: 'up' },
                { label: 'Offline Submissions', value: 3, delta: 'Awaiting sync', trend: 'flat' },
              ]} />
              <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1.25rem' }}>
                <BarChart title="Daily Completions (This Week)" bars={[
                  { label: 'Mon', value: 4, max: 8, accent: 'accent5' },
                  { label: 'Tue', value: 6, max: 8, accent: 'accent5' },
                  { label: 'Wed', value: 3, max: 8, accent: 'accent2' },
                  { label: 'Thu', value: 5, max: 8, accent: 'accent5' },
                  { label: 'Fri', value: 0, max: 8, accent: 'accent1' },
                ]} />
              </div>
            </>
          )}

          {currentView === 'reports' && (
            <ReportTable
              title="Inspection Submission Log"
              columns={['Batch Ref', 'Commodity', 'Type', 'Photos', 'Status', 'Date']}
              data={storedBatches.map(b => ({
                'Batch Ref': `#${b.id.toUpperCase()}`,
                'Commodity': b.commodity,
                'Type': 'QC Arrival',
                'Photos': '3',
                'Status': 'Submitted',
                'Date': new Date().toLocaleDateString(),
              }))}
            />
          )}
          
          {currentView === 'overview' && !activeTask && (
            <div className={styles.taskList}>
              <div className={styles.sectionTitle}>
                <h3>My Assigned Tasks</h3>
                <span className={styles.taskCount}>{storedBatches.length} Pending</span>
              </div>

              {storedBatches.map(batch => (
                <Card key={batch.id} className={styles.taskCard} onClick={() => setActiveTask(batch.id)}>
                  <CardContent className={styles.taskCardContent}>
                    <div className={styles.taskHeader}>
                      <span className={styles.taskRef}>Batch #{batch.id.toUpperCase()}</span>
                      <Badge variant="default">Routine Check</Badge>
                    </div>
                    <h4 className={styles.taskClient}>{batch.clientName}</h4>
                    <p className={styles.taskDetails}>
                      {batch.quantity.toLocaleString()} {batch.unit} {batch.commodity}
                    </p>
                    <div className={styles.taskMeta}>
                      <Map size={14} /> Zone: {gridZones.find?.(z => z.id === batch.gridZoneId)?.name || 'Unknown'}
                    </div>
                  </CardContent>
                </Card>
              ))}

            </div>
          )}
          
          {currentView === 'overview' && activeTask && (
             <div className={styles.activeTaskView}>
               <button className={styles.backBtn} onClick={() => { setActiveTask(null); setCapturedMedia([]); }}>
                 &larr; Back to Tasks
               </button>
               
               <h2 className={styles.activeTaskTitle}>Inspection: #{activeTask.toUpperCase()}</h2>

               <div className={styles.formSection}>
                 <label>Visual Grade</label>
                 <select className={styles.mobileInput}>
                   <option>Grade 1 (Excellent)</option>
                   <option>Grade 2 (Good)</option>
                   <option>Grade 3 (Fair)</option>
                 </select>
               </div>

               <div className={styles.formSection}>
                 <label>Notes</label>
                 <textarea className={styles.mobileInput} rows={3} placeholder="Add observations..."></textarea>
               </div>

               <div className={styles.mediaSection}>
                 <div className={styles.mediaHeader}>
                   <label>Attachments ({capturedMedia.length})</label>
                   <Button variant="outline" size="sm" onClick={handleCaptureMedia} className={styles.cameraBtn}>
                     <Camera size={16} /> Capture
                   </Button>
                 </div>
                 
                 {capturedMedia.length > 0 && (
                   <div className={styles.mediaGrid}>
                     {capturedMedia.map((_, i) => (
                       <div key={i} className={styles.mediaThumb}>
                         <Camera size={24} className={styles.mediaThumbIcon} />
                       </div>
                     ))}
                   </div>
                 )}
               </div>

               <Button 
                  variant="primary" 
                  className={styles.submitBtn} 
                  onClick={handleSubmitTask}
                  size="lg"
                >
                 <FileText size={18} /> Submit Report
               </Button>
             </div>
          )}

          {currentView === 'sync' && (
             <div className={styles.demoControls}>
               <h4>Connection & Sync Controls</h4>
               <p>Use this toggle to simulate the inspector walking into a warehouse dead-zone.</p>
               <Button 
                  variant={isOffline ? 'primary' : 'outline'} 
                  onClick={toggleConnection}
               >
                 {isOffline ? 'Reconnect to Network' : 'Simulate Connection Drop'}
               </Button>
               <p className={styles.demoHint}>
                 Notice how you can still complete tasks while offline, and the app automatically syncs them when the connection returns.
               </p>
             </div>
          )}
        </div>

        {/* Offline Simulation Banner (For demo purposes only, outside the phone UI) */}
      </div>
    </div>
  );
}

// NOTE: We need to import the gridZones via hook in a real app, adding a small mock locally for the view
const gridZones = [
  { id: 'gz1', name: 'Zone A - Bulk Storage' },
  { id: 'gz2', name: 'Zone B - Pallet Racks' },
  { id: 'gz3', name: 'Zone C - Cold Storage' }
];
