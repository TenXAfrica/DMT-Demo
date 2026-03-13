export type Role = 
  | 'DMT_ADMIN' 
  | 'COLLATERAL_MANAGER' 
  | 'INVENTORY_CLERK' 
  | 'INSPECTION_MANAGER' 
  | 'FIELD_INSPECTOR' 
  | 'FINANCING_BANK' 
  | 'CLIENT_DEPOSITOR';

export interface User {
  id: string;
  name: string;
  role: Role;
  company?: string;
  avatarUrl?: string;
}

export interface ClientProfile {
  id: string;
  name: string;
  onboardingStatus: 'Pending' | 'Paper-Heavy' | 'Digital-Ready' | 'Active';
  financingBanks: string[]; // Bank IDs
  warehouses: string[]; // Warehouse IDs
}

export interface Proposal {
  id: string;
  clientId: string;
  clientName: string;
  status: 'Draft' | 'Sent' | 'Approved' | 'Rejected';
  scope: string;
  commodities: string[];
  pricingDetails: string;
  createdAt: string;
  secureLink?: string;
}

export interface GridZone {
  id: string;
  name: string;
  warehouseId: string;
  cctvFeedUrl: string; 
  status: 'Secure' | 'Warning' | 'Alert';
}

export interface InventoryBatch {
  id: string;
  clientId: string;
  clientName: string;
  financingBankId?: string;
  commodity: string;
  quantity: number;
  unit: string;
  warehouseId: string;
  gridZoneId?: string;
  status: 'Pending Intake' | 'Stored' | 'Release Requested' | 'Released';
  ocrConfidence?: number; // 0-100
  lastInspectionDate?: string;
}

export interface InspectionReport {
  id: string;
  batchId: string;
  inspectorId: string;
  type: string; // e.g., 'Maize QC Check'
  status: 'Draft' | 'Submitted' | 'Approved' | 'Returned';
  data: Record<string, any>; // Flexible checklist data
  mediaUrls: string[]; // Photos/Videos
  createdAt: string;
}

export interface ReleaseRequest {
  id: string;
  batchId: string;
  requestedBy: string; // Client ID
  bankId: string; // Financing Bank ID
  status: 'Pending Bank Approval' | 'Approved' | 'Rejected' | 'Dispatched';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
}

export interface SystemAlert {
  id: string;
  type: 'Security' | 'Quality' | 'System';
  message: string;
  timestamp: string;
  relatedEntityId?: string; // e.g. Batch ID or Grid Zone ID
  isRead: boolean;
}
