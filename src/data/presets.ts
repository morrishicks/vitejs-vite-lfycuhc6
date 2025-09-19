export interface PresetItem {
  id: string;
  name: string;
  unit: string;
  category: string;
  defaultMinThreshold?: number;
  defaultMaxLimit?: number;
  estimatedCost?: number;
}

export interface MaterialPreset {
  id: string;
  name: string;
  unit: string;
  category: string;
  defaultMinThreshold?: number;
  defaultMaxLimit?: number;
  estimatedCost?: number;
}

export const materialCategories = [
  'Wire & Cable',
  'Conduit & Fittings',
  'Outlets & Switches',
  'Panel Components',
  'Connectors',
  'Tools',
  'Safety Equipment',
  'Lighting',
  'Motors & Controls',
  'Hardware'
] as const;

export const materialPresets: MaterialPreset[] = [
  // Wire & Cable
  {
    id: 'romex-12-2',
    name: 'Romex 12/2 - 250ft Roll',
    unit: 'rolls',
    category: 'Wire & Cable',
    defaultMinThreshold: 2,
    defaultMaxLimit: 10,
    estimatedCost: 89.99
  },
  {
    id: 'romex-14-2',
    name: 'Romex 14/2 - 250ft Roll',
    unit: 'rolls',
    category: 'Wire & Cable',
    defaultMinThreshold: 2,
    defaultMaxLimit: 10,
    estimatedCost: 75.99
  },
  {
    id: 'thhn-12-awg',
    name: 'THHN 12 AWG - 500ft',
    unit: 'spools',
    category: 'Wire & Cable',
    defaultMinThreshold: 1,
    defaultMaxLimit: 5,
    estimatedCost: 125.00
  },
  {
    id: 'thhn-14-awg',
    name: 'THHN 14 AWG - 500ft',
    unit: 'spools',
    category: 'Wire & Cable',
    defaultMinThreshold: 1,
    defaultMaxLimit: 5,
    estimatedCost: 95.00
  },

  // Conduit & Fittings
  {
    id: 'emt-half-inch',
    name: '1/2" EMT Conduit - 10ft',
    unit: 'pieces',
    category: 'Conduit & Fittings',
    defaultMinThreshold: 10,
    defaultMaxLimit: 50,
    estimatedCost: 8.50
  },
  {
    id: 'emt-three-quarter',
    name: '3/4" EMT Conduit - 10ft',
    unit: 'pieces',
    category: 'Conduit & Fittings',
    defaultMinThreshold: 5,
    defaultMaxLimit: 25,
    estimatedCost: 12.75
  },
  {
    id: 'emt-coupling-half',
    name: '1/2" EMT Coupling',
    unit: 'pieces',
    category: 'Conduit & Fittings',
    defaultMinThreshold: 20,
    defaultMaxLimit: 100,
    estimatedCost: 1.25
  },
  {
    id: 'emt-connector-half',
    name: '1/2" EMT Connector',
    unit: 'pieces',
    category: 'Conduit & Fittings',
    defaultMinThreshold: 20,
    defaultMaxLimit: 100,
    estimatedCost: 1.50
  },

  // Outlets & Switches
  {
    id: 'gfci-15a-white',
    name: '15A GFCI Outlet - White',
    unit: 'pieces',
    category: 'Outlets & Switches',
    defaultMinThreshold: 5,
    defaultMaxLimit: 25,
    estimatedCost: 18.75
  },
  {
    id: 'gfci-20a-white',
    name: '20A GFCI Outlet - White',
    unit: 'pieces',
    category: 'Outlets & Switches',
    defaultMinThreshold: 3,
    defaultMaxLimit: 15,
    estimatedCost: 24.99
  },
  {
    id: 'duplex-outlet-white',
    name: 'Duplex Outlet - White',
    unit: 'pieces',
    category: 'Outlets & Switches',
    defaultMinThreshold: 10,
    defaultMaxLimit: 50,
    estimatedCost: 2.99
  },
  {
    id: 'single-pole-switch',
    name: 'Single Pole Switch - White',
    unit: 'pieces',
    category: 'Outlets & Switches',
    defaultMinThreshold: 10,
    defaultMaxLimit: 30,
    estimatedCost: 3.50
  },
  {
    id: 'three-way-switch',
    name: '3-Way Switch - White',
    unit: 'pieces',
    category: 'Outlets & Switches',
    defaultMinThreshold: 5,
    defaultMaxLimit: 20,
    estimatedCost: 5.99
  },

  // Panel Components
  {
    id: 'breaker-15a',
    name: '15A Circuit Breaker',
    unit: 'pieces',
    category: 'Panel Components',
    defaultMinThreshold: 5,
    defaultMaxLimit: 20,
    estimatedCost: 18.99
  },
  {
    id: 'breaker-20a',
    name: '20A Circuit Breaker',
    unit: 'pieces',
    category: 'Panel Components',
    defaultMinThreshold: 5,
    defaultMaxLimit: 20,
    estimatedCost: 22.99
  },
  {
    id: 'breaker-30a',
    name: '30A Circuit Breaker',
    unit: 'pieces',
    category: 'Panel Components',
    defaultMinThreshold: 2,
    defaultMaxLimit: 10,
    estimatedCost: 35.99
  },
  {
    id: 'gfci-breaker-20a',
    name: '20A GFCI Breaker',
    unit: 'pieces',
    category: 'Panel Components',
    defaultMinThreshold: 2,
    defaultMaxLimit: 8,
    estimatedCost: 65.99
  },

  // Connectors
  {
    id: 'wire-nuts-yellow',
    name: 'Wire Nuts - Yellow (100pk)',
    unit: 'packages',
    category: 'Connectors',
    defaultMinThreshold: 2,
    defaultMaxLimit: 10,
    estimatedCost: 15.99
  },
  {
    id: 'wire-nuts-red',
    name: 'Wire Nuts - Red (100pk)',
    unit: 'packages',
    category: 'Connectors',
    defaultMinThreshold: 2,
    defaultMaxLimit: 10,
    estimatedCost: 18.99
  },
  {
    id: 'wire-nuts-blue',
    name: 'Wire Nuts - Blue (100pk)',
    unit: 'packages',
    category: 'Connectors',
    defaultMinThreshold: 1,
    defaultMaxLimit: 5,
    estimatedCost: 12.99
  },

  // Tools
  {
    id: 'wire-strippers',
    name: 'Wire Strippers - 10-22 AWG',
    unit: 'pieces',
    category: 'Tools',
    defaultMinThreshold: 1,
    defaultMaxLimit: 3,
    estimatedCost: 25.99
  },
  {
    id: 'voltage-tester',
    name: 'Non-Contact Voltage Tester',
    unit: 'pieces',
    category: 'Tools',
    defaultMinThreshold: 1,
    defaultMaxLimit: 3,
    estimatedCost: 15.99
  },
  {
    id: 'fish-tape',
    name: 'Fish Tape - 25ft',
    unit: 'pieces',
    category: 'Tools',
    defaultMinThreshold: 1,
    defaultMaxLimit: 2,
    estimatedCost: 45.99
  },

  // Safety Equipment
  {
    id: 'safety-glasses',
    name: 'Safety Glasses',
    unit: 'pieces',
    category: 'Safety Equipment',
    defaultMinThreshold: 5,
    defaultMaxLimit: 20,
    estimatedCost: 8.99
  },
  {
    id: 'hard-hat',
    name: 'Hard Hat - White',
    unit: 'pieces',
    category: 'Safety Equipment',
    defaultMinThreshold: 2,
    defaultMaxLimit: 10,
    estimatedCost: 22.99
  },
  {
    id: 'work-gloves',
    name: 'Electrical Work Gloves',
    unit: 'pairs',
    category: 'Safety Equipment',
    defaultMinThreshold: 3,
    defaultMaxLimit: 15,
    estimatedCost: 12.99
  },

  // Lighting
  {
    id: 'led-bulb-60w',
    name: 'LED Bulb - 60W Equivalent',
    unit: 'pieces',
    category: 'Lighting',
    defaultMinThreshold: 10,
    defaultMaxLimit: 50,
    estimatedCost: 4.99
  },
  {
    id: 'recessed-light-6in',
    name: '6" LED Recessed Light',
    unit: 'pieces',
    category: 'Lighting',
    defaultMinThreshold: 5,
    defaultMaxLimit: 20,
    estimatedCost: 35.99
  },
  {
    id: 'ceiling-fan-box',
    name: 'Ceiling Fan Support Box',
    unit: 'pieces',
    category: 'Lighting',
    defaultMinThreshold: 3,
    defaultMaxLimit: 15,
    estimatedCost: 18.99
  },

  // Hardware
  {
    id: 'electrical-tape',
    name: 'Electrical Tape - Black',
    unit: 'rolls',
    category: 'Hardware',
    defaultMinThreshold: 5,
    defaultMaxLimit: 20,
    estimatedCost: 2.99
  },
  {
    id: 'cable-staples',
    name: 'Cable Staples - 1/2"',
    unit: 'boxes',
    category: 'Hardware',
    defaultMinThreshold: 2,
    defaultMaxLimit: 10,
    estimatedCost: 8.99
  },
  {
    id: 'junction-box-4in',
    name: '4" Square Junction Box',
    unit: 'pieces',
    category: 'Hardware',
    defaultMinThreshold: 5,
    defaultMaxLimit: 25,
    estimatedCost: 3.99
  }
];