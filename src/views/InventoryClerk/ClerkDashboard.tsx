import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { FileText, UploadCloud, AlertTriangle, CheckCircle, Upload } from 'lucide-react';
import { StatCards, BarChart, ReportTable } from '../../components/DashboardWidgets/DashboardWidgets';
import styles from './ClerkDashboard.module.css';
import type { InventoryBatch } from '../../types';

export function ClerkDashboard() {
  const { inventoryBatches, updateBatchStatus } = useAppData();
  
  // Find batches that are pending intake (mocking the OCR flow)
  const pendingIntake = inventoryBatches.filter(b => b.status === 'Pending Intake');

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('view') === 'bulk' ? 'bulk' : 'ocr';
  const currentView = searchParams.get('view') || 'overview';

  const [selectedBatch, setSelectedBatch] = useState<InventoryBatch | null>(pendingIntake[0] || null);

  // Mock form state for OCR validation
  const [ocrCommodity, setOcrCommodity] = useState(selectedBatch?.commodity || '');
  const [ocrQuantity, setOcrQuantity] = useState(selectedBatch?.quantity.toString() || '');
  const [isUploading, setIsUploading] = useState(false);

  // Handle batch selection change
  if (selectedBatch && pendingIntake.length > 0 && !pendingIntake.find(b => b.id === selectedBatch.id)) {
      setSelectedBatch(pendingIntake[0]);
      setOcrCommodity(pendingIntake[0].commodity);
      setOcrQuantity(pendingIntake[0].quantity.toString());
  }

  const handleValidateOcr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;

    // In a real app we'd update the batch data, here we just change status to Stored
    updateBatchStatus(selectedBatch.id, 'Stored');
    setSelectedBatch(null);
  };

  const handleBulkUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      alert('Mock CSV data successfully digitized and imported into the system.');
    }, 1500);
  };

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Inventory Desk</h1>
          <p className={styles.subtitle}>Digitize paper receipts and manage daily intake</p>
        </div>
      </header>

      {currentView === 'dashboard' && (
        <>
          <StatCards stats={[
            { label: 'Pending Scans', value: pendingIntake.length, delta: 'Awaiting validation', trend: 'flat' },
            { label: 'Digitized Today', value: 14, delta: '+6 vs yesterday', trend: 'up' },
            { label: 'Avg OCR Confidence', value: '87.3%', delta: '-1.2%', trend: 'down' },
            { label: 'Bulk Imports', value: 3, delta: 'This month', trend: 'flat' },
          ]} />
          <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1.25rem' }}>
            <BarChart title="Weekly Intake Volume" bars={[
              { label: 'Monday', value: 12, max: 25, accent: 'accent1' },
              { label: 'Tuesday', value: 18, max: 25, accent: 'accent1' },
              { label: 'Wednesday', value: 9, max: 25, accent: 'accent1' },
              { label: 'Thursday', value: 22, max: 25, accent: 'accent5' },
              { label: 'Friday', value: 14, max: 25, accent: 'accent1' },
            ]} />
          </div>
        </>
      )}

      {currentView === 'reports' && (
        <ReportTable
          title="Intake & Digitization Log"
          columns={['Batch Ref', 'Client', 'Commodity', 'Qty (MT)', 'OCR Confidence', 'Status']}
          data={inventoryBatches.map(b => ({
            'Batch Ref': `#${b.id.toUpperCase()}`,
            'Client': b.clientName,
            'Commodity': b.commodity,
            'Qty (MT)': b.quantity.toLocaleString(),
            'OCR Confidence': b.ocrConfidence ? `${b.ocrConfidence}%` : 'N/A',
            'Status': b.status,
          }))}
        />
      )}

      <div className={styles.tabs}>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'ocr' ? styles.activeTab : ''}`}
          onClick={() => setSearchParams({ view: 'overview' })}
        >
          <FileText size={18} /> Receipt OCR Validation
        </button>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'bulk' ? styles.activeTab : ''}`}
          onClick={() => setSearchParams({ view: 'bulk' })}
        >
          <UploadCloud size={18} /> Bulk CSV Import
        </button>
      </div>

      <div className={styles.content}>
        {activeTab === 'ocr' ? (
          <div className={styles.ocrGrid}>
             <Card className={styles.span1}>
              <CardHeader>
                <CardTitle className={styles.cardTitle}>
                  Pending Scans
                </CardTitle>
              </CardHeader>
              <CardContent className={styles.listContainer}>
                {pendingIntake.length === 0 ? (
                  <p className={styles.emptyText}>No pending scans.</p>
                ) : (
                  pendingIntake.map(batch => (
                    <div 
                      key={batch.id} 
                      className={`${styles.queueItem} ${selectedBatch?.id === batch.id ? styles.selectedItem : ''}`}
                      onClick={() => {
                        setSelectedBatch(batch);
                        setOcrCommodity(batch.commodity);
                        setOcrQuantity(batch.quantity.toString());
                      }}
                    >
                      <div className={styles.queueHeader}>
                         <span>#{batch.id.toUpperCase()}</span>
                         {batch.ocrConfidence && batch.ocrConfidence < 90 && (
                            <Badge variant="warning">Low Conf</Badge>
                         )}
                      </div>
                      <p className={styles.clientName}>{batch.clientName}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className={styles.span2}>
              <CardHeader>
                <CardTitle className={styles.cardTitle}>
                  OCR Extraction & Validation
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedBatch ? (
                  <div className={styles.ocrSplit}>
                    {/* Fake Document Viewer */}
                    <div className={styles.docViewer}>
                       <div className={styles.docPlaceholder}>
                          <FileText size={48} className={styles.docIcon} />
                          <p>Scanned Warehouse Receipt Image</p>
                          <span className={styles.docHint}>Click to zoom</span>
                       </div>
                    </div>

                    {/* Extracted Data Form */}
                    <form onSubmit={handleValidateOcr} className={styles.form}>
                      <div className={styles.confidenceAlert}>
                        <AlertTriangle size={16} className={styles.warningIcon} />
                        <span>OCR Confidence: {selectedBatch.ocrConfidence}% - Please verify highlighted fields.</span>
                      </div>

                      <div className={styles.formGroup}>
                        <label>Client Reference</label>
                        <input type="text" value={selectedBatch.clientName} disabled className={styles.inputDisabled} />
                      </div>

                      <div className={styles.formGroup}>
                        <label>Extracted Commodity</label>
                        <input 
                          type="text" 
                          value={ocrCommodity} 
                          onChange={(e) => setOcrCommodity(e.target.value)} 
                          className={styles.input} 
                        />
                      </div>

                      <div className={styles.formGroup}>
                        <label className={styles.lowConfidenceLabel}>Extracted Quantity (MT) *</label>
                        <input 
                          type="number" 
                          value={ocrQuantity} 
                          onChange={(e) => setOcrQuantity(e.target.value)} 
                          className={`${styles.input} ${styles.inputWarning}`} 
                        />
                      </div>

                      <Button type="submit" variant="primary" className={styles.submitBtn}>
                        <CheckCircle size={16} /> Validate & Store
                      </Button>
                    </form>
                  </div>
                ) : (
                  <div className={styles.emptyState}>
                     Select a pending scan from the queue to start validation.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className={styles.spanFull}>
             <CardHeader>
               <CardTitle className={styles.cardTitle}>
                  Legacy Data Ingestion
               </CardTitle>
             </CardHeader>
             <CardContent>
               <div className={styles.dropzone}>
                 <Upload size={48} className={styles.dropIcon} />
                 <h3>Drag & Drop CSV File Here</h3>
                 <p>Upload historical inventory spreadsheets for rapid digitization during client onboarding.</p>
                 <Button 
                   onClick={handleBulkUpload} 
                   isLoading={isUploading} 
                   className={styles.uploadBtn}
                 >
                   Select File
                 </Button>
               </div>
             </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
