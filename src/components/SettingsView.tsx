import React, { useState, useCallback } from 'react';
import { 
  Settings, 
  Trash2, 
  Download, 
  Upload, 
  Bell, 
  Smartphone, 
  Vibrate, 
  Info, 
  Building, 
  Palette,
  Database,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  X
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useSettings } from '../context/SettingsContext';
import { useHaptics } from '../hooks/useHaptics';
import Tooltip from './Tooltip';

interface CompanySettings {
  companyName: string;
  contactEmail: string;
  phone: string;
  address: string;
  defaultTechnician: string;
}

interface NotificationSettings {
  lowStockAlerts: boolean;
  transferNotifications: boolean;
  usageReminders: boolean;
  emailNotifications: boolean;
}

interface AppSettings {
  theme: 'dark' | 'light' | 'auto';
  language: string;
  currency: string;
  dateFormat: string;
  autoBackup: boolean;
  hapticsEnabled: boolean;
}

const SettingsView: React.FC = () => {
  const { hapticsEnabled, toggleHaptics } = useSettings();
  const { triggerSuccess, triggerWarning } = useHaptics();
  
  // Local storage hooks for different settings
  const [companySettings, setCompanySettings] = useLocalStorage<CompanySettings>('company-settings', {
    companyName: 'Alokin Electric',
    contactEmail: '',
    phone: '',
    address: '',
    defaultTechnician: ''
  });

  const [notificationSettings, setNotificationSettings] = useLocalStorage<NotificationSettings>('notification-settings', {
    lowStockAlerts: true,
    transferNotifications: true,
    usageReminders: false,
    emailNotifications: false
  });

  const [appSettings, setAppSettings] = useLocalStorage<AppSettings>('app-settings', {
    theme: 'dark',
    language: 'en',
    currency: 'USD',
    dateFormat: 'MM/dd/yyyy',
    autoBackup: true,
    hapticsEnabled: true
  });

  const [activeTab, setActiveTab] = useState<'general' | 'company' | 'notifications' | 'data' | 'about'>('general');
  const [showConfirmDialog, setShowConfirmDialog] = useState<string | null>(null);

  const clearStickyFields = useCallback(() => {
    const keys = [
      'last-technician',
      'last-transfer-from',
      'last-transfer-to',
      'last-usage-technician',
      'last-job-name',
      'alokin-recent-transfer-names',
      'alokin-recent-usage-names'
    ];
    keys.forEach(k => localStorage.removeItem(k));
    triggerSuccess();
    alert('Last used values cleared successfully.');
  }, [triggerSuccess]);

  const clearAllData = useCallback(() => {
    if (showConfirmDialog === 'clear-all') {
      const keys = [
        'alokin-inventory-items',
        'alokin-usage-records',
        'alokin-transfer-records',
        'alokin-recent-transfer-names',
        'alokin-recent-usage-names'
      ];
      keys.forEach(k => localStorage.removeItem(k));
      triggerWarning();
      alert('All inventory data has been cleared.');
      setShowConfirmDialog(null);
    } else {
      setShowConfirmDialog('clear-all');
    }
  }, [showConfirmDialog, triggerWarning]);

  const exportAllData = useCallback(() => {
    const data = {
      inventory: JSON.parse(localStorage.getItem('alokin-inventory-items') || '[]'),
      usage: JSON.parse(localStorage.getItem('alokin-usage-records') || '[]'),
      transfers: JSON.parse(localStorage.getItem('alokin-transfer-records') || '[]'),
      settings: {
        company: companySettings,
        notifications: notificationSettings,
        app: appSettings
      },
      exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `alokin-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    triggerSuccess();
  }, [companySettings, notificationSettings, appSettings, triggerSuccess]);

  const importData = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string);
        
        if (importedData.inventory) {
          localStorage.setItem('alokin-inventory-items', JSON.stringify(importedData.inventory));
        }
        if (importedData.usage) {
          localStorage.setItem('alokin-usage-records', JSON.stringify(importedData.usage));
        }
        if (importedData.transfers) {
          localStorage.setItem('alokin-transfer-records', JSON.stringify(importedData.transfers));
        }
        if (importedData.settings) {
          if (importedData.settings.company) setCompanySettings(importedData.settings.company);
          if (importedData.settings.notifications) setNotificationSettings(importedData.settings.notifications);
          if (importedData.settings.app) setAppSettings(importedData.settings.app);
        }

        triggerSuccess();
        alert('Data imported successfully! Please refresh the page to see changes.');
      } catch (error) {
        alert('Error importing data. Please ensure the file is valid.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }, [setCompanySettings, setNotificationSettings, setAppSettings, triggerSuccess]);

  const resetToDefaults = useCallback(() => {
    if (showConfirmDialog === 'reset-defaults') {
      setCompanySettings({
        companyName: 'Alokin Electric',
        contactEmail: '',
        phone: '',
        address: '',
        defaultTechnician: ''
      });
      setNotificationSettings({
        lowStockAlerts: true,
        transferNotifications: true,
        usageReminders: false,
        emailNotifications: false
      });
      setAppSettings({
        theme: 'dark',
        language: 'en',
        currency: 'USD',
        dateFormat: 'MM/dd/yyyy',
        autoBackup: true,
        hapticsEnabled: true
      });
      triggerSuccess();
      alert('Settings reset to defaults.');
      setShowConfirmDialog(null);
    } else {
      setShowConfirmDialog('reset-defaults');
    }
  }, [showConfirmDialog, setCompanySettings, setNotificationSettings, setAppSettings, triggerSuccess]);

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'company', label: 'Company', icon: Building },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'data', label: 'Data', icon: Database },
    { id: 'about', label: 'About', icon: Info }
  ] as const;

  return (
    <div className="p-4 fade-in">
      {/* Header */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-600 rounded-lg">
          <Settings className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Settings</h2>
          <p className="text-sm text-gray-400">Customize your app experience</p>
        </div>
      </div>
      </div>

      {/* Tab Navigation */}
      <div className="card overflow-hidden">
        <div className="flex overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === id
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="card">
        {/* General Settings */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            {/* App Preferences */}
            <div className="bg-gray-700 rounded-xl border border-gray-600">
              <div className="p-4 border-b border-gray-700">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Palette className="h-5 w-5 text-purple-400" />
                  App Preferences
                </h3>
              </div>
              
              <div className="p-4 space-y-4 bg-gray-600 rounded-b-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                      Theme
                      <Tooltip text="Choose your preferred color scheme. Auto will match your device settings." />
                    </label>
                    <select
                      value={appSettings.theme}
                      onChange={(e) => setAppSettings({ ...appSettings, theme: e.target.value as 'dark' | 'light' | 'auto' })}
                      className="w-full p-3 rounded-lg bg-gray-500 border border-gray-500 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="dark">Dark</option>
                      <option value="light">Light</option>
                      <option value="auto">Auto</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                      Currency
                      <Tooltip text="Default currency for cost calculations and reporting." />
                    </label>
                    <select
                      value={appSettings.currency}
                      onChange={(e) => setAppSettings({ ...appSettings, currency: e.target.value })}
                      className="w-full p-3 rounded-lg bg-gray-500 border border-gray-500 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="CAD">CAD ($)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                      Date Format
                      <Tooltip text="How dates are displayed throughout the application." />
                    </label>
                    <select
                      value={appSettings.dateFormat}
                      onChange={(e) => setAppSettings({ ...appSettings, dateFormat: e.target.value })}
                      className="w-full p-3 rounded-lg bg-gray-500 border border-gray-500 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="MM/dd/yyyy">MM/dd/yyyy</option>
                      <option value="dd/MM/yyyy">dd/MM/yyyy</option>
                      <option value="yyyy-MM-dd">yyyy-MM-dd</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                      Language
                      <Tooltip text="Application language. Currently only English is fully supported." />
                    </label>
                    <select
                      value={appSettings.language}
                      onChange={(e) => setAppSettings({ ...appSettings, language: e.target.value })}
                      className="w-full p-3 rounded-lg bg-gray-500 border border-gray-500 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="en">English</option>
                      <option value="es">Español</option>
                      <option value="fr">Français</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Device Settings */}
            <div className="bg-gray-700 rounded-xl border border-gray-600">
              <div className="p-4 border-b border-gray-700">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Smartphone className="h-5 w-5 text-purple-400" />
                  Device Settings
                </h3>
              </div>
              
              <div className="p-4 space-y-4 bg-gray-600 rounded-b-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-600 rounded-lg">
                      <Vibrate className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-white">Haptic Feedback</p>
                      <p className="text-sm text-gray-400">
                        Feel vibrations when interacting with the app
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={toggleHaptics}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      hapticsEnabled ? 'bg-purple-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        hapticsEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-600 rounded-lg">
                      <Database className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-white">Auto Backup</p>
                      <p className="text-sm text-gray-400">
                        Automatically backup data locally
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setAppSettings({ ...appSettings, autoBackup: !appSettings.autoBackup })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                      appSettings.autoBackup ? 'bg-purple-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        appSettings.autoBackup ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gray-700 rounded-xl border border-gray-600">
              <div className="p-4 border-b border-gray-700">
                <h3 className="text-lg font-semibold text-white">Quick Actions</h3>
              </div>
              
              <div className="p-4 space-y-3 bg-gray-600 rounded-b-xl">
                <button
                  onClick={clearStickyFields}
                  className="w-full bg-gray-500 hover:bg-gray-400 py-3 px-4 rounded-lg text-white font-medium transition-colors flex items-center gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Clear Last Used Values
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Company Settings */}
        {activeTab === 'company' && (
          <div className="bg-gray-700 rounded-xl border border-gray-600">
            <div className="p-4 border-b border-gray-700">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Building className="h-5 w-5 text-purple-400" />
                Company Information
              </h3>
            </div>
            
            <div className="p-4 space-y-4 bg-gray-600 rounded-b-xl">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Company Name</label>
                <input
                  type="text"
                  value={companySettings.companyName}
                  onChange={(e) => setCompanySettings({ ...companySettings, companyName: e.target.value })}
                  className="w-full p-3 rounded-lg bg-gray-500 border border-gray-500 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={companySettings.contactEmail}
                    onChange={(e) => setCompanySettings({ ...companySettings, contactEmail: e.target.value })}
                    className="w-full p-3 rounded-lg bg-gray-500 border border-gray-500 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={companySettings.phone}
                    onChange={(e) => setCompanySettings({ ...companySettings, phone: e.target.value })}
                    className="w-full p-3 rounded-lg bg-gray-500 border border-gray-500 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Address</label>
                <textarea
                  value={companySettings.address}
                  onChange={(e) => setCompanySettings({ ...companySettings, address: e.target.value })}
                  rows={3}
                  className="w-full p-3 rounded-lg bg-gray-500 border border-gray-500 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Default Technician</label>
                <input
                  type="text"
                  value={companySettings.defaultTechnician}
                  onChange={(e) => setCompanySettings({ ...companySettings, defaultTechnician: e.target.value })}
                  className="w-full p-3 rounded-lg bg-gray-500 border border-gray-500 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Default technician name for forms"
                />
              </div>
            </div>
          </div>
        )}

        {/* Notification Settings */}
        {activeTab === 'notifications' && (
          <div className="bg-gray-700 rounded-xl border border-gray-600">
            <div className="p-4 border-b border-gray-700">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Bell className="h-5 w-5 text-purple-400" />
                Notification Preferences
              </h3>
            </div>
            
            <div className="p-4 space-y-4 bg-gray-600 rounded-b-xl">
              {[
                { key: 'lowStockAlerts', label: 'Low Stock Alerts', desc: 'Get notified when items are running low' },
                { key: 'transferNotifications', label: 'Transfer Notifications', desc: 'Notifications for material transfers' },
                { key: 'usageReminders', label: 'Usage Reminders', desc: 'Reminders to log material usage' },
                { key: 'emailNotifications', label: 'Email Notifications', desc: 'Send notifications via email' }
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">{label}</p>
                    <p className="text-sm text-gray-400">{desc}</p>
                  </div>
                  <button
                    onClick={() => setNotificationSettings({ 
                      ...notificationSettings, 
                      [key]: !notificationSettings[key as keyof NotificationSettings] 
                    })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      notificationSettings[key as keyof NotificationSettings] ? 'bg-purple-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        notificationSettings[key as keyof NotificationSettings] ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Data Management */}
        {activeTab === 'data' && (
          <div className="space-y-6">
            {/* Backup & Restore */}
            <div className="bg-gray-700 rounded-xl border border-gray-600">
              <div className="p-4 border-b border-gray-700">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Database className="h-5 w-5 text-purple-400" />
                  Backup & Restore
                </h3>
              </div>
              
              <div className="p-4 space-y-3 bg-gray-600 rounded-b-xl">
                <button
                  onClick={exportAllData}
                  className="w-full bg-green-600 hover:bg-green-700 py-3 px-4 rounded-lg text-white font-medium transition-colors flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Export All Data
                </button>

                <div>
                  <input
                    type="file"
                    accept=".json"
                    onChange={importData}
                    className="hidden"
                    id="import-data"
                  />
                  <label
                    htmlFor="import-data"
                    className="w-full bg-blue-600 hover:bg-blue-700 py-3 px-4 rounded-lg text-white font-medium transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Upload className="h-4 w-4" />
                    Import Data
                  </label>
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-gray-700 rounded-xl border border-red-500">
              <div className="p-4 border-b border-red-500">
                <h3 className="text-lg font-semibold text-red-400 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Danger Zone
                </h3>
              </div>
              
              <div className="p-4 space-y-3 bg-gray-600 rounded-b-xl">
                <button
                  onClick={resetToDefaults}
                  className="w-full bg-yellow-600 hover:bg-yellow-700 py-3 px-4 rounded-lg text-white font-medium transition-colors flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <RefreshCw className="h-4 w-4" />
                  Reset Settings to Defaults
                </button>

                <button
                  onClick={clearAllData}
                  className="w-full bg-red-600 hover:bg-red-700 py-3 px-4 rounded-lg text-white font-medium transition-colors flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear All Data
                </button>
              </div>
            </div>
          </div>
        )}

        {/* About */}
        {activeTab === 'about' && (
          <div className="space-y-6">
            {/* App Information */}
            <div className="bg-gray-700 rounded-xl border border-gray-600">
              <div className="p-4 border-b border-gray-700">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Info className="h-5 w-5 text-purple-400" />
                  App Information
                </h3>
              </div>
              
              <div className="p-4 space-y-3 bg-gray-600 rounded-b-xl">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">App Name</span>
                  <span className="text-white font-medium">Alokin Electric Inventory</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Version</span>
                  <span className="text-white font-medium">1.0.0</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Build</span>
                  <span className="text-white font-medium">2025.01.16</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Platform</span>
                  <span className="text-white font-medium">Web</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Last Updated</span>
                  <span className="text-white font-medium">January 16, 2025</span>
                </div>
              </div>
            </div>

            {/* Support */}
            <div className="bg-gray-700 rounded-xl border border-gray-600">
              <div className="p-4 border-b border-gray-700">
                <h3 className="text-lg font-semibold text-white">Support & Feedback</h3>
              </div>
              
              <div className="p-4 space-y-3 text-sm text-gray-400 bg-gray-600 rounded-b-xl">
                <p>
                  This inventory management system is designed specifically for electrical contractors
                  to track materials, usage, and transfers efficiently.
                </p>
                <p>
                  For support or feature requests, please contact your system administrator.
                </p>
                <div className="pt-3 border-t border-gray-700">
                  <p className="text-xs text-gray-500">
                    © 2025 Alokin Electric. All rights reserved.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4 fade-in">
          <div className="card max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-600 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white">Confirm Action</h3>
            </div>
            
            <p className="text-gray-300 mb-6">
              {showConfirmDialog === 'clear-all' 
                ? 'This will permanently delete all inventory data, usage records, and transfer records. This action cannot be undone.'
                : 'This will reset all settings to their default values. Your data will not be affected.'
              }
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={() => {
                  if (showConfirmDialog === 'clear-all') clearAllData();
                  if (showConfirmDialog === 'reset-defaults') resetToDefaults();
                }}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle className="h-4 w-4" />
                Confirm
              </button>
              <button
                onClick={() => setShowConfirmDialog(null)}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsView;