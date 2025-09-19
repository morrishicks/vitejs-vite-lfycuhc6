export interface ProjectMaterial {
  id: string;
  name: string;
  quantityNeeded: number;
  unit: string;
  category?: string;
  estimatedCost?: number;
  notes?: string;
}

export interface Project {
  id: string;
  name: string;
  customerName: string;
  customerContact?: string;
  address?: string;
  startDate?: string;
  endDate?: string;
  status: 'planning' | 'in-progress' | 'completed' | 'on-hold';
  materials: ProjectMaterial[];
  totalEstimatedCost?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaterialAvailability {
  materialId: string;
  name: string;
  quantityNeeded: number;
  quantityAvailable: number;
  quantityToOrder: number;
  unit: string;
  locations: string[];
  estimatedCost?: number;
  status: 'available' | 'partial' | 'unavailable';
}