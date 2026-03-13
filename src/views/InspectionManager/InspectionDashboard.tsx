import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppData } from '../../context/AppDataContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Badge } from '../../components/Badge/Badge';
import { Modal } from '../../components/Modal/Modal';
import { ClipboardList, Sparkles, CheckSquare, FileBadge, CheckCircle, XCircle } from 'lucide-react';
import { StatCards, BarChart, DonutChart, ReportTable } from '../../components/DashboardWidgets/DashboardWidgets';
import styles from './InspectionDashboard.module.css';

export function InspectionDashboard() {
  const { inventoryBatches, inspectionReports, updateInspectionStatus, addInspectionReport } = useAppData();
  const [searchParams] = useSearchParams();
  const currentView = searchParams.get('view') || 'overview';
  
  const [aiCommodity, setAiCommodity] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedChecklist, setGeneratedChecklist] = useState<string[]>([]);
  
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const pendingReports = inspectionReports.filter(r => r.status === 'Submitted');
  const selectedReport = inspectionReports.find(r => r.id === selectedReportId);

  const handleGenerateChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiCommodity) return;

    setIsGenerating(true);
    // Simulate AI generation delay
    setTimeout(() => {
      setGeneratedChecklist([
        `Verify moisture content is below standard threshold for ${aiCommodity}`,
        `Check for visual presence of pests or mold`,
        `Validate weight against stated packing slip`,
        `Inspect underlying pallets for structural integrity`,
        `Record ambient warehouse temperature at Grid Zone`
      ]);
      setIsGenerating(false);
    }, 1500);
  };

  const saveChecklistTemplate = () => {
    alert('Inspection protocol saved to system templates.');
    setAiCommodity('');
    setGeneratedChecklist([]);
  };

  // Pre-seed a dummy report if the array is empty for demo purposes
  if (pendingReports.length === 0 && inventoryBatches.length > 0 && inspectionReports.length === 0) {
    addInspectionReport({
      id: `r_${Date.now()}`,
      batchId: inventoryBatches[0].id,
      inspectorId: 'u5',
      type: 'QC Arrival Check',
      status: 'Submitted',
      data: {
        'Moisture Content': '13.5%',
        'Visual Grade': 'Grade 2',
        'Pests Found': 'None detected',
        'Inspector Notes': 'Pallets show minor wear but safe for storage.'
      },
      mediaUrls: ['stub-photo-1.jpg'],
      createdAt: new Date().toISOString()
    });
  }

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Inspection Management</h1>
          <p className={styles.subtitle}>Protocol creation, field QA, and certificate generation</p>
        </div>
      </header>

      {currentView === 'dashboard' && (
        <>
          <StatCards stats={[
            { label: 'Pending Reviews', value: pendingReports.length, delta: 'Awaiting QC', trend: 'flat' },
            { label: 'Approved This Month', value: 28, delta: '+12% vs last month', trend: 'up' },
            { label: 'Avg Turnaround', value: '4.2h', delta: '-0.8h improvement', trend: 'up' },
            { label: 'Certificates Issued', value: 24, delta: 'This month', trend: 'flat' },
          ]} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1.25rem' }}>
              <BarChart title="Inspections by Type" bars={[
                { label: 'QC Arrival', value: 15, max: 20, accent: 'accent1' },
                { label: 'Routine', value: 12, max: 20, accent: 'accent5' },
                { label: 'Dispatch', value: 5, max: 20, accent: 'accent2' },
              ]} />
            </div>
            <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', padding: '1.25rem' }}>
              <DonutChart segments={[
                { label: 'Approved', value: 24, color: '#10B981' },
                { label: 'Returned', value: 3, color: '#EF4444' },
                { label: 'Submitted', value: pendingReports.length || 1, color: '#F59E0B' },
              ]} />
            </div>
          </div>
        </>
      )}

      {currentView === 'reports' && (
        <ReportTable
          title="Inspection History"
          columns={['Report Ref', 'Batch', 'Type', 'Status', 'Date']}
          data={inspectionReports.map(r => ({
            'Report Ref': `#${r.id.substring(r.id.length - 6)}`,
            'Batch': `#${r.batchId.toUpperCase()}`,
            'Type': r.type,
            'Status': r.status,
            'Date': new Date(r.createdAt).toLocaleDateString(),
          }))}
        />
      )}

      <div className={styles.grid}>
        {/* Story 4.1: AI Workflows */}
        {(currentView === 'overview' || currentView === 'checklists') && (
        <Card className={styles.span1}>
          <CardHeader>
            <CardTitle className={styles.cardTitle}>
              <Sparkles size={20} className={styles.iconAi} />
              AI Protocol Generator
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerateChecklist} className={styles.aiForm}>
              <div className={styles.formGroup}>
                <label>Commodity Type</label>
                <div className={styles.inputWithBtn}>
                  <input 
                    type="text" 
                    placeholder="e.g., Soybeans, Copper"
                    value={aiCommodity}
                    onChange={e => setAiCommodity(e.target.value)}
                    className={styles.input}
                  />
                  <Button type="submit" isLoading={isGenerating}>Gen</Button>
                </div>
              </div>
            </form>

            {generatedChecklist.length > 0 && (
              <div className={styles.generatedResult}>
                <h4>Draft Protocol: {aiCommodity}</h4>
                <ul className={styles.checklistPreview}>
                  {generatedChecklist.map((item, idx) => (
                    <li key={idx}>
                      <CheckSquare size={14} className={styles.checkIcon} />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className={styles.protocolActions}>
                  <Button variant="outline" size="sm" onClick={() => setGeneratedChecklist([])}>Discard</Button>
                  <Button variant="primary" size="sm" onClick={saveChecklistTemplate}>Deploy as Standard</Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        )}

        {/* Story 4.2 & 4.3: QC Review & Auto Certificates */}
        {currentView === 'overview' && (
        <Card className={styles.span2}>
          <CardHeader>
            <CardTitle className={styles.cardTitle}>
              <ClipboardList size={20} className={styles.icon} />
              Field Report Review Queue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Report Ref</th>
                    <th>Batch Ref</th>
                    <th>Type</th>
                    <th>Date Submitted</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingReports.map(report => (
                    <tr key={report.id}>
                      <td className={styles.fontMedium}>#{report.id.substring(report.id.length - 6)}</td>
                      <td>#{report.batchId.toUpperCase()}</td>
                      <td>{report.type}</td>
                      <td className={styles.textMuted}>{new Date(report.createdAt).toLocaleDateString()}</td>
                      <td>
                        <Badge variant="warning">{report.status}</Badge>
                      </td>
                      <td>
                        <Button variant="outline" size="sm" onClick={() => setSelectedReportId(report.id)}>
                          Review & Publish
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {pendingReports.length === 0 && (
                     <tr>
                       <td colSpan={6} className={styles.emptyState}>All field reports have been reviewed.</td>
                     </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        )}
      </div>

      <Modal 
        isOpen={!!selectedReportId} 
        onClose={() => setSelectedReportId(null)}
        title="Review Field Inspection Report"
        size="lg"
      >
        {selectedReport && (
          <div className={styles.reviewModal}>
            <div className={styles.reviewSplit}>
               <div className={styles.reviewData}>
                 <h4 className={styles.sectionTitle}>Recorded Field Data</h4>
                 <div className={styles.dataGrid}>
                    {Object.entries(selectedReport.data).map(([key, val]) => (
                      <div key={key} className={styles.dataItem}>
                        <span className={styles.dataLabel}>{key}</span>
                        <span className={styles.dataValue}>{String(val)}</span>
                      </div>
                    ))}
                 </div>
               </div>
               
               <div className={styles.reviewMedia}>
                 <h4 className={styles.sectionTitle}>Attached Media</h4>
                 <div className={styles.mediaPlaceholder}>
                    <img src="https://images.unsplash.com/photo-1588626577553-739cd1e30ee8?w=400&q=80" alt="Warehouse inspection" className={styles.mediaThumb} />
                 </div>
                 <p className={styles.mediaCaption}>Photo 1 - Verified at {new Date(selectedReport.createdAt).toLocaleTimeString()}</p>
               </div>
            </div>

            <div className={styles.reviewActions}>
              <div className={styles.actionWarning}>
                <FileBadge size={16} /> 
                <span>Approving will irreversibly generate a PDF Certificate and attach it to the Client's portal.</span>
              </div>
              <div className={styles.btnGroup}>
                <Button 
                  variant="danger" 
                  onClick={() => {
                    updateInspectionStatus(selectedReport.id, 'Returned');
                    setSelectedReportId(null);
                  }}
                >
                  <XCircle size={16} /> Return to Inspector
                </Button>
                <Button 
                  variant="primary" 
                  className={styles.approveBtn}
                  onClick={() => {
                    updateInspectionStatus(selectedReport.id, 'Approved');
                    setSelectedReportId(null);
                  }}
                >
                  <CheckCircle size={16} /> Approve & Generate Cert
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
