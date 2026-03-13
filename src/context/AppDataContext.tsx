import React, { createContext, useContext, useState } from 'react';
import type { 
  User, 
  ClientProfile, 
  Proposal, 
  GridZone, 
  InventoryBatch, 
  InspectionReport, 
  ReleaseRequest, 
  AuditLog, 
  SystemAlert 
} from '../types';

interface AppState {
  currentUser: User | null;
  users: User[];
  clients: ClientProfile[];
  proposals: Proposal[];
  gridZones: GridZone[];
  inventoryBatches: InventoryBatch[];
  inspectionReports: InspectionReport[];
  releaseRequests: ReleaseRequest[];
  auditLogs: AuditLog[];
  alerts: SystemAlert[];
}

interface AppContextType extends AppState {
  setCurrentUser: (user: User | null) => void;
  logout: () => void;
  addProposal: (proposal: Proposal) => void;
  updateProposalStatus: (id: string, status: Proposal['status']) => void;
  updateClientOnboarding: (id: string, status: ClientProfile['onboardingStatus']) => void;
  addInventoryBatch: (batch: InventoryBatch) => void;
  updateBatchStatus: (id: string, status: InventoryBatch['status'], gridZoneId?: string) => void;
  addInspectionReport: (report: InspectionReport) => void;
  updateInspectionStatus: (id: string, status: InspectionReport['status']) => void;
  addReleaseRequest: (request: ReleaseRequest) => void;
  updateReleaseRequestStatus: (id: string, status: ReleaseRequest['status']) => void;
  logAuditAction: (action: string, details: string) => void;
  addAlert: (alert: Omit<SystemAlert, 'id' | 'timestamp' | 'isRead'>) => void;
  markAlertRead: (id: string) => void;
}

const mockUsers: User[] = [
  { id: 'u1', name: 'Sarah Admin', role: 'DMT_ADMIN' },
  { id: 'u2', name: 'Marcus Collateral', role: 'COLLATERAL_MANAGER' },
  { id: 'u3', name: 'Elena Clerk', role: 'INVENTORY_CLERK' },
  { id: 'u4', name: 'David Inspector Mgr', role: 'INSPECTION_MANAGER' },
  { id: 'u5', name: 'John Field', role: 'FIELD_INSPECTOR' },
  { id: 'u6', name: 'Global Trade Bank', role: 'FINANCING_BANK', company: 'Global Trade Bank' },
  { id: 'u7', name: 'AgriCorp Exporters', role: 'CLIENT_DEPOSITOR', company: 'AgriCorp Ltd.' },
];

const initialClients: ClientProfile[] = [
  { id: 'c1', name: 'AgriCorp Ltd.', onboardingStatus: 'Active', financingBanks: ['u6'], warehouses: ['w1', 'w2'] },
  { id: 'c2', name: 'Continental Grains', onboardingStatus: 'Paper-Heavy', financingBanks: ['u6'], warehouses: ['w1'] },
  { id: 'c3', name: 'Future Foods Inc.', onboardingStatus: 'Pending', financingBanks: [], warehouses: [] },
];

const initialGridZones: GridZone[] = [
  { id: 'gz1', name: 'Zone A - Bulk Storage', warehouseId: 'w1', cctvFeedUrl: 'stub-cctv-1', status: 'Secure' },
  { id: 'gz2', name: 'Zone B - Pallet Racks', warehouseId: 'w1', cctvFeedUrl: 'stub-cctv-2', status: 'Secure' },
  { id: 'gz3', name: 'Zone C - Cold Storage', warehouseId: 'w2', cctvFeedUrl: 'stub-cctv-3', status: 'Warning' },
];

const initialInventoryBatches: InventoryBatch[] = [
  { id: 'b1', clientId: 'c1', clientName: 'AgriCorp Ltd.', financingBankId: 'u6', commodity: 'Yellow Maize', quantity: 5000, unit: 'MT', warehouseId: 'w1', gridZoneId: 'gz1', status: 'Stored', lastInspectionDate: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 'b2', clientId: 'c1', clientName: 'AgriCorp Ltd.', financingBankId: 'u6', commodity: 'Soybeans', quantity: 1200, unit: 'MT', warehouseId: 'w2', gridZoneId: 'gz3', status: 'Release Requested' },
  { id: 'b3', clientId: 'c2', clientName: 'Continental Grains', commodity: 'Wheat', quantity: 850, unit: 'MT', warehouseId: 'w1', status: 'Pending Intake', ocrConfidence: 82 },
];

const initialProposals: Proposal[] = [
  { id: 'p1', clientId: 'c3', clientName: 'Future Foods Inc.', status: 'Sent', scope: 'Full Collateral Management', commodities: ['Rice', 'Sugar'], pricingDetails: '$2.50 / MT / Month', createdAt: new Date(Date.now() - 86400000).toISOString(), secureLink: 'https://dmt.com/p/secure/xyz123' },
];

const initialReleaseRequests: ReleaseRequest[] = [
  { id: 'rr1', batchId: 'b2', requestedBy: 'c1', bankId: 'u6', status: 'Pending Bank Approval', createdAt: new Date().toISOString() },
];

const initialAlerts: SystemAlert[] = [
  { id: 'a1', type: 'Security', message: 'Motion detected outside authorized hours in Zone C.', timestamp: new Date(Date.now() - 3600000).toISOString(), relatedEntityId: 'gz3', isRead: false },
  { id: 'a2', type: 'Quality', message: 'Moisture level warning on latest Maize inspection.', timestamp: new Date(Date.now() - 7200000).toISOString(), relatedEntityId: 'b1', isRead: false },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // State initialization
  const [users] = useState<User[]>(mockUsers);
  const [clients, setClients] = useState<ClientProfile[]>(initialClients);
  const [proposals, setProposals] = useState<Proposal[]>(initialProposals);
  const [gridZones] = useState<GridZone[]>(initialGridZones);
  const [inventoryBatches, setInventoryBatches] = useState<InventoryBatch[]>(initialInventoryBatches);
  const [inspectionReports, setInspectionReports] = useState<InspectionReport[]>([]);
  const [releaseRequests, setReleaseRequests] = useState<ReleaseRequest[]>(initialReleaseRequests);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    { id: 'log1', timestamp: new Date(Date.now() - 100000).toISOString(), userId: 'u1', userName: 'Sarah Admin', action: 'Login', details: 'System Admin authenticated successfully.' }
  ]);
  const [alerts, setAlerts] = useState<SystemAlert[]>(initialAlerts);

  const logAuditAction = (action: string, details: string) => {
    if (!currentUser) return;
    const newLog: AuditLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      userName: currentUser.name,
      action,
      details
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const logout = () => {
    if (currentUser) {
      logAuditAction('Logout', `${currentUser.name} signed out of the system.`);
    }
    setCurrentUser(null);
  };

  const addProposal = (proposal: Proposal) => {
    setProposals(prev => [proposal, ...prev]);
    logAuditAction('Draft Proposal', `Created proposal for ${proposal.clientName}`);
  };

  const updateProposalStatus = (id: string, status: Proposal['status']) => {
    setProposals(prev => prev.map(p => p.id === id ? { ...p, status } : p));
    logAuditAction('Update Proposal', `Changed status of proposal ${id} to ${status}`);
  };

  const updateClientOnboarding = (id: string, status: ClientProfile['onboardingStatus']) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, onboardingStatus: status } : c));
    logAuditAction('Update Client Status', `Client ${id} onboarding changed to ${status}`);
  };

  const addInventoryBatch = (batch: InventoryBatch) => {
    setInventoryBatches(prev => [batch, ...prev]);
    logAuditAction('Add Inventory', `Logged new batch of ${batch.commodity}`);
  };

  const updateBatchStatus = (id: string, status: InventoryBatch['status'], gridZoneId?: string) => {
    setInventoryBatches(prev => prev.map(b => b.id === id ? { ...b, status, ...(gridZoneId && { gridZoneId }) } : b));
    logAuditAction('Update Batch', `Batch ${id} status changed to ${status}`);
  };

  const addInspectionReport = (report: InspectionReport) => {
    setInspectionReports(prev => [report, ...prev]);
    logAuditAction('Submit Report', `Submitted inspection for batch ${report.batchId}`);
  };

  const updateInspectionStatus = (id: string, status: InspectionReport['status']) => {
    setInspectionReports(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    logAuditAction('Review Report', `Inspection report ${id} marked as ${status}`);
  };

  const addReleaseRequest = (request: ReleaseRequest) => {
    setReleaseRequests(prev => [request, ...prev]);
    updateBatchStatus(request.batchId, 'Release Requested');
    logAuditAction('Request Release', `Release requested for batch ${request.batchId}`);
  };

  const updateReleaseRequestStatus = (id: string, status: ReleaseRequest['status']) => {
    setReleaseRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    if (status === 'Approved') {
      const req = releaseRequests.find(r => r.id === id);
      if (req) {
         // Auto-dispatch when bank approves for prototype speed
         updateBatchStatus(req.batchId, 'Released');
         addAlert({ type: 'System', message: `Batch ${req.batchId} has been authorized for release.`, relatedEntityId: req.batchId });
      }
    }
    logAuditAction('Process Release', `Release request ${id} ${status}`);
  };

  const addAlert = (alert: Omit<SystemAlert, 'id' | 'timestamp' | 'isRead'>) => {
    setAlerts(prev => [{ ...alert, id: `a_${Date.now()}`, timestamp: new Date().toISOString(), isRead: false }, ...prev]);
  };

  const markAlertRead = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, isRead: true } : a));
  };

  return (
    <Context.Provider value={{
      currentUser, users, clients, proposals, gridZones, inventoryBatches, inspectionReports, releaseRequests, auditLogs, alerts,
      setCurrentUser, addProposal, updateProposalStatus, updateClientOnboarding, addInventoryBatch, updateBatchStatus,
      addInspectionReport, updateInspectionStatus, addReleaseRequest, updateReleaseRequestStatus, logAuditAction,
      addAlert, markAlertRead, logout
    }}>
      {children}
    </Context.Provider>
  );
};

// Aliasing for internal usage inside the file
const Context = AppContext;

export const useAppData = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppProvider');
  }
  return context;
};
