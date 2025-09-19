import React, { useState, useCallback } from 'react';
import { useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { UsageRecord, TransferRecord } from '../types/inventory';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { utils, writeFile } from 'xlsx';
import { Calendar, Download, FileText, TrendingUp, Activity, Package, Search } from 'lucide-react';
import Fuse from 'fuse.js';

const ReportsView: React.FC = () => {
  const [usage] = useLocalStorage<UsageRecord[]>('alokin-usage-records', []);
  const [transfers] = useLocalStorage<TransferRecord[]>('alokin-transfer-records', []);
  
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [query, setQuery] = useState('');

  const filterByDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    return (!start || date >= start) && (!end || date <= end);
  };

  const filteredUsage = usage.filter(u => filterByDate(u.date));
  const filteredTransfers = transfers.filter(t => filterByDate(t.date));

  // Combine all records for search
  const allRecords = [
    ...filteredUsage.map(u => ({ ...u, type: 'usage' as const })),
    ...filteredTransfers.map(t => ({ ...t, type: 'transfer' as const }))
  ];

  // Fuse.js search for records
  const recordsFuse = useMemo(() => new Fuse(allRecords, {
    keys: ['technician', 'jobName', 'reason', 'notes'],
    threshold: 0.4,
    includeScore: true
  }), [allRecords]);

  const filteredRecords = query.trim() ? recordsFuse.search(query).map(r => r.item) : allRecords;

  // Calculate summary statistics
  const totalUsageItems = filteredUsage.reduce((sum, u) => sum + u.quantity, 0);
  const totalTransferItems = filteredTransfers.reduce((sum, t) => sum + t.quantity, 0);
  const uniqueTechnicians = new Set([
    ...filteredUsage.map(u => u.technician),
    ...filteredTransfers.map(t => t.technician).filter(Boolean)
  ]).size;

  const exportToPDF = useCallback(() => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(16);
    doc.text('Alokin Electric - Material Report', 10, 15);
    
    // Date range
    if (startDate || endDate) {
      doc.setFontSize(10);
      const dateRange = `Date Range: ${startDate || 'All'} to ${endDate || 'All'}`;
      doc.text(dateRange, 10, 25);
    }

    // Summary statistics
    doc.setFontSize(12);
    doc.text('Summary Statistics:', 10, 35);
    doc.setFontSize(10);
    doc.text(`Total Usage Records: ${filteredUsage.length}`, 10, 45);
    doc.text(`Total Transfer Records: ${filteredTransfers.length}`, 10, 50);
    doc.text(`Total Items Used: ${totalUsageItems}`, 10, 55);
    doc.text(`Total Items Transferred: ${totalTransferItems}`, 10, 60);

    // Main table
    autoTable(doc, {
      startY: 70,
      head: [['Type', 'Item ID', 'Qty', 'From', 'To', 'Technician', 'Date', 'Notes']],
      body: [
        ...filteredUsage.map(u => [
          'Usage', 
          u.itemId, 
          u.quantity.toString(), 
          u.location || '-',
          '-', 
          u.technician, 
          new Date(u.date).toLocaleDateString(),
          u.notes || u.jobName || '-'
        ]),
        ...filteredTransfers.map(t => [
          'Transfer', 
          t.itemId, 
          t.quantity.toString(), 
          t.from, 
          t.to, 
          t.technician || 'System', 
          new Date(t.date).toLocaleDateString(),
          t.reason || '-'
        ])
      ],
      styles: { fontSize: 8 },
      headStyles: { fillColor: [139, 92, 246] }
    });

    const fileName = `alokin_report_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  }, [startDate, endDate, filteredUsage, filteredTransfers, totalUsageItems, totalTransferItems]);

  const exportToCSV = useCallback(() => {
    const rows = [
      ...filteredUsage.map(u => ({
        type: 'Usage',
        itemId: u.itemId,
        quantity: u.quantity,
        from: u.location || '',
        to: '',
        technician: u.technician,
        date: u.date,
        jobName: u.jobName || '',
        notes: u.notes || '',
        location: u.location || ''
      })),
      ...filteredTransfers.map(t => ({
        type: 'Transfer',
        itemId: t.itemId,
        quantity: t.quantity,
        from: t.from,
        to: t.to,
        technician: t.technician || '',
        date: t.date,
        jobName: '',
        notes: t.reason || '',
        location: t.location || '',
        status: t.status
      }))
    ];
    
    const sheet = utils.json_to_sheet(rows);
    const book = utils.book_new();
    utils.book_append_sheet(book, sheet, 'Material Report');
    
    const fileName = `alokin_report_${new Date().toISOString().split('T')[0]}.xlsx`;
    writeFile(book, fileName);
  }, [filteredUsage, filteredTransfers]);

  const clearFilters = useCallback(() => {
    setStartDate('');
    setEndDate('');
  }, []);

  return (
    <div className="p-4 fade-in">
      <div className="card">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-600 rounded-lg">
          <FileText className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Material Reports</h2>
          <p className="text-sm text-gray-400">Export and analyze material usage data</p>
        </div>
      </div>
      </div>

      {/* Summary Cards */}
      <div className="card">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Usage Records</p>
              <p className="text-lg font-bold text-blue-400">{filteredUsage.length}</p>
            </div>
            <Activity className="h-5 w-5 text-blue-400" />
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Transfers</p>
              <p className="text-lg font-bold text-green-400">{filteredTransfers.length}</p>
            </div>
            <Package className="h-5 w-5 text-green-400" />
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Items Used</p>
              <p className="text-lg font-bold text-red-400">{totalUsageItems}</p>
            </div>
            <TrendingUp className="h-5 w-5 text-red-400" />
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Technicians</p>
              <p className="text-lg font-bold text-purple-400">{uniqueTechnicians}</p>
            </div>
            <Calendar className="h-5 w-5 text-purple-400" />
          </div>
        </div>
      </div>
      </div>

      {/* Date Filters */}
      <div className="card">
        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              className="w-full pl-10 pr-4 py-3 bg-gray-600 border border-gray-500 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Search reports by job, technician, or notes..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
        </div>

        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-purple-400" />
          Date Filters
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Start Date</label>
            <input 
              type="date" 
              value={startDate} 
              onChange={e => setStartDate(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">End Date</label>
            <input 
              type="date" 
              value={endDate} 
              onChange={e => setEndDate(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          
          <button
            onClick={clearFilters}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
          >
            Clear Filters
          </button>
          
          <div className="flex gap-2">
            <button 
              onClick={exportToPDF}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
            >
              <Download className="h-4 w-4" />
              PDF
            </button>
            <button 
              onClick={exportToCSV}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
            >
              <Download className="h-4 w-4" />
              Excel
            </button>
          </div>
        </div>
      </div>

      {/* Usage Records */}
      <section>
        {!query && (
          <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-400" />
          Usage Records ({filteredUsage.length})
        </h3>
        
        {filteredUsage.length === 0 ? (
          <div className="bg-gray-700 rounded-xl p-8 text-center border border-gray-600">
            <Activity className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No usage records found for the selected date range.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredUsage.slice().reverse().map((u, idx) => (
              <div key={idx} className="bg-gray-700 p-4 rounded-xl border border-gray-600 hover:border-gray-500 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-600 text-white">
                        -{u.quantity} used
                      </span>
                      <span className="text-purple-400 font-medium">{u.technician}</span>
                    </div>
                    <p className="text-sm text-gray-400">
                      Job: <span className="text-white">{u.jobName || 'Unknown Job'}</span> • 
                      Location: <span className="text-white">{u.location}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {new Date(u.date).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(u.date).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                {u.notes && (
                  <div className="mt-3 p-3 bg-gray-600 rounded-lg">
                    <p className="text-sm text-gray-300">
                      <span className="text-gray-400">📝 Notes:</span> {u.notes}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
          </div>
        )}
      </section>

      {/* Transfer Records */}
      <section>
        {!query && (
          <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Package className="h-5 w-5 text-green-400" />
          Transfer Records ({filteredTransfers.length})
        </h3>
        
        {filteredTransfers.length === 0 ? (
          <div className="bg-gray-700 rounded-xl p-8 text-center border border-gray-600">
            <Package className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No transfer records found for the selected date range.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTransfers.slice().reverse().map((t, idx) => (
              <div key={idx} className="bg-gray-700 p-4 rounded-xl border border-gray-600 hover:border-gray-500 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-600 text-white">
                        {t.quantity} transferred
                      </span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        t.status === 'completed' ? 'bg-green-900 text-green-300' :
                        t.status === 'pending' ? 'bg-yellow-900 text-yellow-300' :
                        'bg-red-900 text-red-300'
                      }`}>
                        {t.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400">
                      From: <span className="text-blue-400">{t.from}</span> → 
                      To: <span className="text-green-400">{t.to}</span> • 
                      By: <span className="text-white">{t.technician || 'System'}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {new Date(t.date).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(t.date).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                {t.reason && (
                  <div className="mt-3 p-3 bg-gray-600 rounded-lg">
                    <p className="text-sm text-gray-300">
                      <span className="text-gray-400">📌 Reason:</span> {t.reason}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
          </div>
        )}
      </section>

      {/* Combined Search Results */}
      {query && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Search className="h-5 w-5 text-purple-400" />
            Search Results ({filteredRecords.length})
          </h3>
          
          {filteredRecords.length === 0 ? (
            <div className="bg-gray-700 rounded-xl p-8 text-center border border-gray-600">
              <Search className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No records found matching your search.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRecords.slice(0, 20).map((record, idx) => (
                <div key={`${record.type}-${record.id || idx}`} className="bg-gray-700 p-4 rounded-xl border border-gray-600 hover:border-gray-500 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          record.type === 'usage' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'
                        }`}>
                          {record.type === 'usage' ? `${record.quantity} used` : `${record.quantity} transferred`}
                        </span>
                        <span className="text-purple-400 font-medium">{record.technician}</span>
                      </div>
                      <p className="text-sm text-gray-400">
                        {record.type === 'usage' ? (
                          <>
                            Job: <span className="text-white">{(record as any).jobName || 'Unknown Job'}</span> • 
                            Location: <span className="text-white">{record.location}</span>
                          </>
                        ) : (
                          <>
                            From: <span className="text-blue-400">{(record as any).from}</span> → 
                            To: <span className="text-green-400">{(record as any).to}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {new Date(record.date).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(record.date).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  {((record.type === 'usage' && (record as any).notes) || (record.type === 'transfer' && (record as any).reason)) && (
                    <div className="mt-3 p-3 bg-gray-600 rounded-lg">
                      <p className="text-sm text-gray-300">
                        <span className="text-gray-400">
                          {record.type === 'usage' ? '📝 Notes:' : '📌 Reason:'}
                        </span> {record.type === 'usage' ? (record as any).notes : (record as any).reason}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <footer className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-900 border-t border-zinc-700 flex justify-around py-3">
        <button className="text-white">📦 Inventory</button>
        <button className="text-white">🔄 Transfer</button>
        <button className="text-white">📷 Scan</button>
        <button className="text-purple-400 font-bold">📊 Reports</button>
      </footer>
    </div>
  );
};

export default ReportsView;