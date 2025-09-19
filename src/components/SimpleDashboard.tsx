import React from 'react';
import type { InventoryItem, Van } from '../types/inventory';

interface Props {
  items: InventoryItem[];
  vans: Van[];
}

const Dashboard: React.FC<Props> = ({ items, vans }) => {
  const totalItems = items.length;
  const lowStock = items.filter(i => i.minThreshold !== undefined && i.quantity < i.minThreshold).length;

  return (
    <div>
      <h2>Dashboard Overview</h2>
      <p>Total Items Tracked: {totalItems}</p>
      <p>Low Stock Alerts: {lowStock}</p>
      <p>Total Vans: {vans.length}</p>
    </div>
  );
};

export default Dashboard;