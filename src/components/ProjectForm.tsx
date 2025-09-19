import React, { useState, useEffect, useCallback } from 'react';
import { X, Plus, Trash2, Save, FileText, Package, DollarSign } from 'lucide-react';
import type { Project, ProjectMaterial } from '../types/project';
import { materialPresets } from '../data/presets';
import Tooltip from './Tooltip';

interface ProjectFormProps {
  project?: Project | null;
  onSave: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onClose: () => void;
}

const ProjectForm: React.FC<ProjectFormProps> = ({ project, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    customerName: '',
    customerContact: '',
    address: '',
    startDate: '',
    endDate: '',
    status: 'planning' as 'planning' | 'in-progress' | 'completed' | 'on-hold',
    notes: '',
    totalEstimatedCost: 0
  });

  const [materials, setMaterials] = useState<ProjectMaterial[]>([]);

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        customerName: project.customerName,
        customerContact: project.customerContact || '',
        address: project.address || '',
        startDate: project.startDate ? project.startDate.split('T')[0] : '',
        endDate: project.endDate ? project.endDate.split('T')[0] : '',
        status: project.status,
        notes: project.notes || '',
        totalEstimatedCost: project.totalEstimatedCost || 0
      });
      setMaterials(project.materials);
    }
  }, [project]);

  const addMaterial = useCallback(() => {
    const newMaterial: ProjectMaterial = {
      id: crypto.randomUUID(),
      name: '',
      quantityNeeded: 1,
      unit: 'pcs',
      category: '',
      estimatedCost: 0,
      notes: ''
    };
    setMaterials(prev => [...prev, newMaterial]);
  }, []);

  const updateMaterial = useCallback((id: string, field: keyof ProjectMaterial, value: any) => {
    setMaterials(prev => prev.map(material => 
      material.id === id ? { ...material, [field]: value } : material
    ));
  }, []);

  const removeMaterial = useCallback((id: string) => {
    setMaterials(prev => prev.filter(material => material.id !== id));
  }, []);

  const loadFromPreset = useCallback((materialId: string, presetName: string) => {
    const preset = materialPresets.find(p => p.name === presetName);
    if (preset) {
      updateMaterial(materialId, 'name', preset.name);
      updateMaterial(materialId, 'unit', preset.unit);
      updateMaterial(materialId, 'category', preset.category);
      updateMaterial(materialId, 'estimatedCost', preset.estimatedCost || 0);
    }
  }, [updateMaterial]);

  const calculateTotalCost = useCallback(() => {
    return materials.reduce((sum, material) => {
      return sum + (material.estimatedCost || 0) * material.quantityNeeded;
    }, 0);
  }, [materials]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.customerName.trim()) {
      alert('Please fill in project name and customer name');
      return;
    }

    const validMaterials = materials.filter(m => m.name.trim() && m.quantityNeeded > 0);
    
    const projectData = {
      ...formData,
      materials: validMaterials,
      totalEstimatedCost: calculateTotalCost(),
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
      endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined
    };

    onSave(projectData);
  };

  const totalCost = calculateTotalCost();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-xl w-full max-w-4xl max-h-[95vh] overflow-y-auto border border-gray-700">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600 rounded-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                {project ? 'Edit Project' : 'New Project'}
              </h2>
              <p className="text-sm text-gray-400">
                {project ? 'Update project details and materials' : 'Create a new project sheet'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Project Details */}
          <div className="bg-gray-700 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-400" />
              Project Details
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  Project Name *
                  <Tooltip text="A descriptive name for this project that helps identify it easily" />
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="e.g., Kitchen Remodel - Smith Residence"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  Customer Name *
                  <Tooltip text="The name of the customer or client for this project" />
                </label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Customer name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  Customer Contact
                  <Tooltip text="Phone number or email for customer communication" />
                </label>
                <input
                  type="text"
                  value={formData.customerContact}
                  onChange={(e) => setFormData({ ...formData, customerContact: e.target.value })}
                  className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Phone or email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  Project Address
                  <Tooltip text="The physical address where the work will be performed" />
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Project address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  Start Date
                  <Tooltip text="When the project is scheduled to begin" />
                </label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  End Date
                  <Tooltip text="Expected completion date for the project" />
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  Status
                  <Tooltip text="Current status of the project" />
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="planning">Planning</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="on-hold">On Hold</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center">
                  Project Notes
                  <Tooltip text="Additional notes, requirements, or special instructions for this project" />
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full p-3 bg-gray-600 border border-gray-500 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  placeholder="Project notes, special requirements, etc."
                />
              </div>
            </div>
          </div>

          {/* Materials List */}
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Package className="h-5 w-5 text-purple-400" />
                Materials Required ({materials.length})
              </h3>
              <button
                type="button"
                onClick={addMaterial}
                className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
              >
                <Plus className="h-4 w-4" />
                Add Material
              </button>
            </div>

            {materials.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Package className="h-12 w-12 mx-auto mb-4 text-gray-600" />
                <p className="text-lg font-medium">No materials added yet</p>
                <p className="text-sm">Add materials needed for this project</p>
              </div>
            ) : (
              <div className="space-y-4">
                {materials.map((material, index) => (
                  <div key={material.id} className="bg-gray-600 rounded-lg p-4 border border-gray-500">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-gray-300">Material #{index + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeMaterial(material.id)}
                        className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                        title="Remove material"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="lg:col-span-2">
                        <label className="block text-xs font-medium text-gray-300 mb-1">
                          Material Name *
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={material.name}
                            onChange={(e) => updateMaterial(material.id, 'name', e.target.value)}
                            placeholder="Enter material name..."
                            className="flex-1 p-2 bg-gray-500 border border-gray-400 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          />
                          <select
                            onChange={(e) => {
                              if (e.target.value) {
                                loadFromPreset(material.id, e.target.value);
                                e.target.value = '';
                              }
                            }}
                            className="p-2 bg-gray-500 border border-gray-400 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          >
                            <option value="">Load Preset</option>
                            {materialPresets.map(preset => (
                              <option key={preset.id} value={preset.name}>{preset.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-300 mb-1">
                          Quantity *
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={material.quantityNeeded}
                          onChange={(e) => updateMaterial(material.id, 'quantityNeeded', Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-full p-2 bg-gray-500 border border-gray-400 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-300 mb-1">
                          Unit
                        </label>
                        <input
                          type="text"
                          value={material.unit}
                          onChange={(e) => updateMaterial(material.id, 'unit', e.target.value)}
                          placeholder="pcs, rolls, feet..."
                          className="w-full p-2 bg-gray-500 border border-gray-400 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-300 mb-1">
                          Category
                        </label>
                        <input
                          type="text"
                          value={material.category || ''}
                          onChange={(e) => updateMaterial(material.id, 'category', e.target.value)}
                          placeholder="Wire, Conduit, etc."
                          className="w-full p-2 bg-gray-500 border border-gray-400 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-300 mb-1">
                          Unit Cost ($)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={material.estimatedCost || ''}
                          onChange={(e) => updateMaterial(material.id, 'estimatedCost', parseFloat(e.target.value) || 0)}
                          className="w-full p-2 bg-gray-500 border border-gray-400 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>

                      <div className="lg:col-span-3">
                        <label className="block text-xs font-medium text-gray-300 mb-1">
                          Notes
                        </label>
                        <input
                          type="text"
                          value={material.notes || ''}
                          onChange={(e) => updateMaterial(material.id, 'notes', e.target.value)}
                          placeholder="Special requirements, specifications..."
                          className="w-full p-2 bg-gray-500 border border-gray-400 rounded text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cost Summary */}
          {materials.length > 0 && (
            <div className="bg-gray-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-400" />
                Cost Summary
              </h3>
              <div className="flex justify-between items-center text-lg">
                <span className="text-gray-300">Total Estimated Cost:</span>
                <span className="font-bold text-green-400">${totalCost.toLocaleString()}</span>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Save className="h-4 w-4" />
              {project ? 'Update Project' : 'Create Project'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-3 px-4 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectForm;