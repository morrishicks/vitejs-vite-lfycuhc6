export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  location: string;
  minThreshold?: number;
  maxLimit?: number;
  cost?: number;
  category?: string;
  supplier?: string;
  partNumber?: string;
  tags?: string[];
  lastUpdated?: string;
}

export interface Van {
  id: string;
  name: string;
  driver?: string;
  capacity?: number;
}

export interface UsageRecord {
  id: string;
  itemId: string;
  quantity: number;
  technician: string;
  date: string;
  jobName?: string;
  notes?: string;
  location: string;
}

export interface TransferRecord {
  id: string;
  itemId: string;
  from: string;
  to: string;
  quantity: number;
  date: string;
  technician?: string;
  reason?: string;
  status: 'pending' | 'completed' | 'cancelled';
  location?: string;
}

export interface StockAlert {
  id: string;
  itemId: string;
  type: 'low' | 'out' | 'overstocked';
  message: string;
  severity: 'warning' | 'danger' | 'info';
  date: string;
}