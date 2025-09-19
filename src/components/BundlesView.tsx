import React, { useState } from 'react';
import type { MaterialBundle } from '../types/MaterialBundle';
import BundleEditor from './BundleEditor';
import { sampleBundles } from '../utils/sampleBundles';

const BundlesView: React.FC = () => {
  const [bundles, setBundles] = useState<MaterialBundle[]>(sampleBundles);
  const [editing, setEditing] = useState<MaterialBundle | null>(null);

  const handleSave = (bundle: MaterialBundle) => {
    const updated = [...bundles.filter(b => b.id !== bundle.id), bundle];
    setBundles(updated);
    setEditing(null);
  };

  return (
    <div className="p-4 fade-in">
      <div className="card">
        <h2 className="text-xl font-semibold text-white mb-4">📦 Material Bundles</h2>

        <ul className="space-y-2">
          {bundles.map(bundle => (
            <li
              key={bundle.id}
              className="bg-gray-700 text-white p-3 rounded hover:bg-gray-600 cursor-pointer transition-colors"
              onClick={() => setEditing(bundle)}
            >
              {bundle.name} ({bundle.items.length} items)
            </li>
          ))}
        </ul>

        <button
          onClick={() => setEditing({ id: '', name: '', items: [] })}
          className="mt-4 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded transition-colors"
        >
          ➕ New Bundle
        </button>
      </div>

      {editing && <BundleEditor initialBundle={editing} onSave={handleSave} />}
    </div>
  );
};

export default BundlesView;