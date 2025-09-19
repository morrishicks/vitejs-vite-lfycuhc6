import type { InventoryItem, Van, UsageRecord, TransferRecord, StockAlert } from '../types/inventory';

export const sampleItems: InventoryItem[] = [
  {
    id: 'item-1',
    name: 'Romex 12/2 - 250ft Roll',
    quantity: 3,
    unit: 'rolls',
    location: 'Truck 1',
    minThreshold: 5,
    maxLimit: 20,
    category: 'Wire & Cable',
    cost: 89.99,
    supplier: 'Electrical Supply Co.',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'item-2',
    name: '1/2" EMT Conduit - 10ft',
    quantity: 45,
    unit: 'pieces',
    location: 'Warehouse',
    minThreshold: 10,
    maxLimit: 100,
    category: 'Conduit & Fittings',
    cost: 12.50,
    supplier: 'Metro Electric',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'item-3',
    name: '15A GFCI Outlet - White',
    quantity: 0,
    unit: 'pieces',
    location: 'Truck 2',
    minThreshold: 8,
    maxLimit: 50,
    category: 'Outlets & Switches',
    cost: 18.75,
    supplier: 'Electrical Supply Co.',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'item-4',
    name: '20A Circuit Breaker',
    quantity: 25,
    unit: 'pieces',
    location: 'Warehouse',
    minThreshold: 5,
    maxLimit: 30,
    category: 'Panel Components',
    cost: 24.99,
    supplier: 'Industrial Electric',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'item-5',
    name: 'Wire Nuts - Yellow (100pk)',
    quantity: 8,
    unit: 'packages',
    location: 'Truck 1',
    minThreshold: 3,
    maxLimit: 15,
    category: 'Connectors',
    cost: 15.99,
    supplier: 'Electrical Supply Co.',
    lastUpdated: new Date().toISOString()
  }
];

export const sampleVans: Van[] = [
  { id: 'truck1', name: 'Truck 1', driver: 'John Smith', capacity: 100 },
  { id: 'truck2', name: 'Truck 2', driver: 'Mike Johnson', capacity: 85 },
  { id: 'warehouse', name: 'Main Warehouse', capacity: 1000 }
];

export const sampleUsageRecords: UsageRecord[] = [
  {
    id: 'usage-1',
    itemId: 'item-1',
    quantity: 2,
    technician: 'John Smith',
    date: new Date('2025-01-15').toISOString(),
    jobName: 'Kitchen Remodel - 123 Oak St',
    notes: 'Used 2 rolls for new circuit install.',
    location: 'Truck 1'
  },
  {
    id: 'usage-2',
    itemId: 'item-3',
    quantity: 4,
    technician: 'Mike Johnson',
    date: new Date('2025-01-14').toISOString(),
    jobName: 'Bathroom Upgrade - 456 Pine Ave',
    notes: 'Replaced old outlets with GFCI',
    location: 'Truck 2'
  },
  {
    id: 'usage-3',
    itemId: 'item-5',
    quantity: 1,
    technician: 'John Smith',
    date: new Date('2025-01-13').toISOString(),
    jobName: 'Service Call - 789 Elm St',
    notes: 'Junction box connections',
    location: 'Truck 1'
  }
];

export const sampleTransferRecords: TransferRecord[] = [
  {
    id: 'transfer-1',
    itemId: 'item-2',
    from: 'Warehouse',
    to: 'Truck 1',
    quantity: 10,
    date: new Date('2025-01-15').toISOString(),
    technician: 'Mike Johnson',
    reason: 'Pre-load for Monday morning job.',
    status: 'completed'
  },
  {
    id: 'transfer-2',
    itemId: 'item-4',
    from: 'Warehouse',
    to: 'Truck 2',
    quantity: 5,
    date: new Date('2025-01-16').toISOString(),
    technician: 'John Smith',
    reason: 'Panel upgrade job preparation',
    status: 'pending'
  }
];

export const sampleAlerts: StockAlert[] = [
  {
    id: 'alert-1',
    itemId: 'item-1',
    type: 'low',
    message: 'Romex 12/2 - 250ft Roll is running low (3 remaining, minimum 5)',
    severity: 'warning',
    date: new Date().toISOString()
  },
  {
    id: 'alert-2',
    itemId: 'item-3',
    type: 'out',
    message: '15A GFCI Outlet - White is out of stock',
    severity: 'danger',
    date: new Date().toISOString()
  }
];