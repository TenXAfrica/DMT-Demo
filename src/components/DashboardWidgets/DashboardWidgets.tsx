import { TrendingUp, TrendingDown, Minus, Download } from 'lucide-react';
import ds from '../../styles/shared-dashboard.module.css';

interface StatItem {
  label: string;
  value: string | number;
  delta?: string;
  trend?: 'up' | 'down' | 'flat';
  color?: string;
}

interface BarItem {
  label: string;
  value: number;
  max: number;
  accent?: string;
}

interface ReportRow {
  [key: string]: string | number;
}

interface RoleDashboardViewProps {
  stats: StatItem[];
  chartTitle: string;
  bars: BarItem[];
  donut?: { segments: { label: string; value: number; color: string }[] };
  reportTitle: string;
  reportColumns: string[];
  reportData: ReportRow[];
}

export function _RoleDashboardView(_props: RoleDashboardViewProps) {
  return null;
}

/* ─── Stat Cards ─── */
export function StatCards({ stats }: { stats: StatItem[] }) {
  return (
    <div className={ds.statsGrid}>
      {stats.map((s, i) => (
        <div key={i} className={ds.statCard}>
          <span className={ds.statCardLabel}>{s.label}</span>
          <span className={ds.statCardValue}>{s.value}</span>
          {s.delta && (
            <span className={`${ds.statCardDelta} ${s.trend === 'up' ? ds.positive : s.trend === 'down' ? ds.negative : ds.neutral}`}>
              {s.trend === 'up' ? <TrendingUp size={14} /> : s.trend === 'down' ? <TrendingDown size={14} /> : <Minus size={14} />}
              {s.delta}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/* ─── Bar Chart ─── */
export function BarChart({ title, bars }: { title: string; bars: BarItem[] }) {
  const accents = ['', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5'];
  return (
    <div className={ds.chartSection}>
      <div className={ds.chartTitle}>{title}</div>
      <div className={ds.barChart}>
        {bars.map((b, i) => (
          <div key={i} className={ds.barRow}>
            <span className={ds.barLabel}>{b.label}</span>
            <div className={ds.barTrack}>
              <div
                className={`${ds.barFill} ${b.accent ? ds[b.accent] : ds[accents[i % accents.length]] || ''}`}
                style={{ width: `${Math.min((b.value / b.max) * 100, 100)}%` }}
              />
            </div>
            <span className={ds.barValue}>{b.value.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Donut Chart ─── */
export function DonutChart({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  let cumulative = 0;
  const gradientParts = segments.map(s => {
    const start = (cumulative / total) * 360;
    cumulative += s.value;
    const end = (cumulative / total) * 360;
    return `${s.color} ${start}deg ${end}deg`;
  });

  return (
    <div className={ds.donutRow}>
      <div className={ds.donutChart} style={{ background: `conic-gradient(${gradientParts.join(', ')})` }}>
        <div className={ds.donutCenter}>
          <span className={ds.donutCenterValue}>{total}</span>
          <span className={ds.donutCenterLabel}>Total</span>
        </div>
      </div>
      <div className={ds.donutLegend}>
        {segments.map((s, i) => (
          <div key={i} className={ds.legendItem}>
            <span className={ds.legendDot} style={{ backgroundColor: s.color }} />
            <span>{s.label}: {s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Report Table ─── */
export function ReportTable({ title, columns, data }: { title: string; columns: string[]; data: ReportRow[] }) {
  const handleExport = () => {
    alert(`Mock export: "${title}" report downloaded as CSV.`);
  };

  return (
    <div className={ds.reportSection}>
      <div className={ds.reportHeader}>
        <span className={ds.reportTitle}>{title}</span>
        <div className={ds.reportActions}>
          <button className={ds.exportBtn} onClick={handleExport}>
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className={ds.reportTable}>
          <thead>
            <tr>
              {columns.map((col, i) => <th key={i}>{col}</th>)}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
                {columns.map((col, j) => <td key={j}>{row[col] ?? '—'}</td>)}
              </tr>
            ))}
            {data.length === 0 && (
              <tr><td colSpan={columns.length} style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>No report data available.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
