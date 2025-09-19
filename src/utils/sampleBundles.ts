import type { MaterialBundle } from '../types/MaterialBundle';

export const sampleBundles: MaterialBundle[] = [
  {
    id: 'bundle-1',
    name: 'Basic Outlet Installation',
    items: [
      { id: 'item-1', name: 'Duplex Outlet', quantity: 1, unit: 'pieces' },
      { id: 'item-2', name: 'Wire Nuts', quantity: 3, unit: 'pieces' },
      { id: 'item-3', name: 'Electrical Box', quantity: 1, unit: 'pieces' }
    ]
  },
  {
    id: 'bundle-2',
    name: 'Kitchen Circuit',
    items: [
      { id: 'item-4', name: 'GFCI Outlet', quantity: 2, unit: 'pieces' },
      { id: 'item-5', name: 'Romex 12/2', quantity: 50, unit: 'feet' },
      { id: 'item-6', name: '20A Breaker', quantity: 1, unit: 'pieces' }
    ]
  }
];