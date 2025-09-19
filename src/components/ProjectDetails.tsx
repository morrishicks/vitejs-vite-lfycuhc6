import React, { useState } from 'react';
import { X, Edit2, Package, CheckCircle, AlertTriangle, ShoppingCart, User, Calendar, MapPin, FileText, Download, Printer } from 'lucide-react';
import type { Project, MaterialAvailability } from '../types/project';

interface ProjectDetailsProps {
  project: Project;
  availability: MaterialAvailability[];
  onClose: () => void;
  onEdit: () => void;
}

const ProjectDetails: React.FC<ProjectDetailsProps> = ({ project, availability, onClose, onEdit }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'materials' | 'shopping'>('overview');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning': return 'bg-blue-900/20 text-blue-400 border-blue-500/30';
      case 'in-progress': return 'bg-yellow-900/20 text-yellow-400 border-yellow-500/30';
      case 'completed': return 'bg-green-900/20 text-green-400 border-green-500/30';
      case 'on-hold': return 'bg-red-900/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-900/20 text-gray-400 border-gray-500/30';
    }
  };

  const getAvailabilityColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-400';
      case 'partial': return 'text-yellow-400';
      case 'unavailable': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getAvailabilityIcon = (status: string) => {
    switch (status) {
      case 'available': return <CheckCircle className="h-4 w-4" />;
      case 'partial': return <AlertTriangle className="h-4 w-4" />;
      case 'unavailable': return <ShoppingCart className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  const availableMaterials = availability.filter(m => m.status === 'available').length;
  const partialMaterials = availability.filter(m => m.status === 'partial').length;
  const unavailableMaterials = availability.filter(m => m.status === 'unavailable').length;
  const totalToOrder = availability.reduce((sum, m) => sum + m.quantityToOrder, 0);
  const shoppingList = availability.filter(m => m.quantityToOrder > 0);

  const exportShoppingList = () => {
    const csvContent = [
      'Material Name,Quantity Needed,Quantity Available,Quantity to Order,Unit,Estimated Cost,Total Cost',
      ...shoppingList.map(item => 
        `"${item.name}",${item.quantityNeeded},${item.quantityAvailable},${item.quantityToOrder},"${item.unit}",${item.estimatedCost || 0},${(item.estimatedCost || 0) * item.quantityToOrder}`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_shopping_list.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const printShoppingList = () => {
    const printContent = `
      <html>
        <head>
          <title>Shopping List - ${project.name}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .total { font-weight: bold; background-color: #f9f9f9; }
          </style>
        </head>
        <body>
          <h1>Shopping List</h1>
          <p><strong>Project:</strong> ${project.name}</p>
          <p><strong>Customer:</strong> ${project.customerName}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          
          <table>
            <thead>
              <tr>
                <th>Material</th>
                <th>Quantity to Order</th>
                <th>Unit</th>
                <th>Unit Cost</th>
                <th>Total Cost</th>
              </tr>
            </thead>
            <tbody>
              ${shoppingList.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.quantityToOrder}</td>
                  <td>${item.unit}</td>
                  <td>$${(item.estimatedCost || 0).toFixed(2)}</td>
                  <td>$${((item.estimatedCost || 0) * item.quantityToOrder).toFixed(2)}</td>
                </tr>
              `).join('')}
              <tr class="total">
                <td colspan="4"><strong>Total Estimated Cost:</strong></td>
                <td><strong>$${shoppingList.reduce((sum, item) => sum + (item.estimatedCost || 0) * item.quantityToOrder, 0).toFixed(2)}</strong></td>
              </tr>
            </tbody>
          </table>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-6xl max-h-[95vh] flex flex-col border border-gray-700">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600 rounded-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{project.name}</h2>
              <p className="text-sm text-gray-400">Project Details & Material Availability</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onEdit}
              className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
            >
              <Edit2 className="h-4 w-4" />
              Edit
            </button>
            <button 
              onClick={onClose} 
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-700">
          {[
            { id: 'overview', label: 'Overview', icon: FileText },
            { id: 'materials', label: 'Materials', icon: Package },
            { id: 'shopping', label: 'Shopping List', icon: ShoppingCart }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === id
                  ? 'bg-purple-600 text-white border-b-2 border-purple-400'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              {id === 'shopping' && shoppingList.length > 0 && (
                <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">
                  {shoppingList.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Project Info */}
              <div className="bg-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Project Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <User className="h-5 w-5 text-purple-400" />
                      <div>
                        <p className="text-sm text-gray-400">Customer</p>
                        <p className="text-white font-medium">{project.customerName}</p>
                        {project.customerContact && (
                          <p className="text-sm text-gray-400">{project.customerContact}</p>
                        )}
                      </div>
                    </div>
                    
                    {project.address && (
                      <div className="flex items-center gap-3">
                        <MapPin className="h-5 w-5 text-purple-400" />
                        <div>
                          <p className="text-sm text-gray-400">Address</p>
                          <p className="text-white">{project.address}</p>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(project.status)}`}>
                        {project.status.charAt(0).toUpperCase() + project.status.slice(1).replace('-', ' ')}
                      </span>
                    </div>
                    
                    {(project.startDate || project.endDate) && (
                      <div className="flex items-center gap-3">
                        <Calendar className="h-5 w-5 text-purple-400" />
                        <div>
                          <p className="text-sm text-gray-400">Timeline</p>
                          <p className="text-white">
                            {project.startDate && new Date(project.startDate).toLocaleDateString()}
                            {project.startDate && project.endDate && ' - '}
                            {project.endDate && new Date(project.endDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                {project.notes && (
                  <div className="mt-6 p-4 bg-gray-600 rounded-lg">
                    <p className="text-sm text-gray-400 mb-2">Notes</p>
                    <p className="text-white">{project.notes}</p>
                  </div>
                )}
              </div>

              {/* Material Summary */}
              <div className="bg-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Material Availability Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-gray-600 rounded-lg">
                    <div className="flex items-center justify-center mb-2">
                      <CheckCircle className="h-6 w-6 text-green-400" />
                    </div>
                    <p className="text-2xl font-bold text-green-400">{availableMaterials}</p>
                    <p className="text-sm text-gray-400">Available</p>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-600 rounded-lg">
                    <div className="flex items-center justify-center mb-2">
                      <AlertTriangle className="h-6 w-6 text-yellow-400" />
                    </div>
                    <p className="text-2xl font-bold text-yellow-400">{partialMaterials}</p>
                    <p className="text-sm text-gray-400">Partial</p>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-600 rounded-lg">
                    <div className="flex items-center justify-center mb-2">
                      <ShoppingCart className="h-6 w-6 text-red-400" />
                    </div>
                    <p className="text-2xl font-bold text-red-400">{unavailableMaterials}</p>
                    <p className="text-sm text-gray-400">Need to Order</p>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-600 rounded-lg">
                    <div className="flex items-center justify-center mb-2">
                      <Package className="h-6 w-6 text-purple-400" />
                    </div>
                    <p className="text-2xl font-bold text-purple-400">{totalToOrder}</p>
                    <p className="text-sm text-gray-400">Total to Order</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Materials Tab */}
          {activeTab === 'materials' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">All Materials ({availability.length})</h3>
              </div>
              
              {availability.map((item) => (
                <div key={item.materialId} className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-white">{item.name}</h4>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getAvailabilityColor(item.status)}`}>
                          {getAvailabilityIcon(item.status)}
                          <span className="ml-1 capitalize">{item.status}</span>
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-400">Needed</p>
                          <p className="text-white font-medium">{item.quantityNeeded} {item.unit}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Available</p>
                          <p className="text-green-400 font-medium">{item.quantityAvailable} {item.unit}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">To Order</p>
                          <p className="text-red-400 font-medium">{item.quantityToOrder} {item.unit}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Locations</p>
                          <p className="text-white">{item.locations.length > 0 ? item.locations.join(', ') : 'None'}</p>
                        </div>
                      </div>
                      
                      {item.estimatedCost && (
                        <div className="mt-2 text-sm">
                          <span className="text-gray-400">Estimated cost: </span>
                          <span className="text-green-400 font-medium">
                            ${item.estimatedCost} × {item.quantityNeeded} = ${(item.estimatedCost * item.quantityNeeded).toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Shopping List Tab */}
          {activeTab === 'shopping' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">
                  Shopping List ({shoppingList.length} items)
                </h3>
                {shoppingList.length > 0 && (
                  <div className="flex gap-2">
                    <button
                      onClick={exportShoppingList}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
                    >
                      <Download className="h-4 w-4" />
                      Export CSV
                    </button>
                    <button
                      onClick={printShoppingList}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
                    >
                      <Printer className="h-4 w-4" />
                      Print
                    </button>
                  </div>
                )}
              </div>
              
              {shoppingList.length === 0 ? (
                <div className="text-center py-12 text-gray-400 bg-gray-700 rounded-lg">
                  <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-400" />
                  <p className="text-lg font-medium text-green-400">All Materials Available!</p>
                  <p className="text-sm">No materials need to be ordered for this project.</p>
                </div>
              ) : (
                <>
                  <div className="bg-gray-700 rounded-lg p-4 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">Total Estimated Cost:</span>
                      <span className="text-xl font-bold text-green-400">
                        ${shoppingList.reduce((sum, item) => sum + (item.estimatedCost || 0) * item.quantityToOrder, 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  
                  {shoppingList.map((item) => (
                    <div key={item.materialId} className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-semibold text-white">{item.name}</h4>
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-600 text-white">
                              <ShoppingCart className="h-3 w-3 mr-1" />
                              Order Required
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                            <div>
                              <p className="text-gray-400">Needed</p>
                              <p className="text-white font-medium">{item.quantityNeeded} {item.unit}</p>
                            </div>
                            <div>
                              <p className="text-gray-400">Available</p>
                              <p className="text-green-400 font-medium">{item.quantityAvailable} {item.unit}</p>
                            </div>
                            <div>
                              <p className="text-gray-400">To Order</p>
                              <p className="text-red-400 font-medium">{item.quantityToOrder} {item.unit}</p>
                            </div>
                            <div>
                              <p className="text-gray-400">Unit Cost</p>
                              <p className="text-white font-medium">${(item.estimatedCost || 0).toFixed(2)}</p>
                            </div>
                            <div>
                              <p className="text-gray-400">Total Cost</p>
                              <p className="text-green-400 font-medium">
                                ${((item.estimatedCost || 0) * item.quantityToOrder).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;