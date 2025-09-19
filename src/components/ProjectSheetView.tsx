import React, { useState, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Plus, FileText, User, Calendar, MapPin, Package, AlertTriangle, CheckCircle, Edit2, Trash2, Eye } from 'lucide-react';
import type { Project, MaterialAvailability } from '../types/project';
import type { InventoryItem } from '../types/inventory';
import ProjectForm from './ProjectForm';
import ProjectDetails from './ProjectDetails';
import Tooltip from './Tooltip';

const ProjectSheetView: React.FC = () => {
  const [projects, setProjects] = useLocalStorage<Project[]>('alokin-projects', []);
  const [items] = useLocalStorage<InventoryItem[]>('alokin-inventory-items', []);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [viewingProject, setViewingProject] = useState<Project | null>(null);

  const addProject = useCallback((projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newProject: Project = {
      ...projectData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setProjects(prev => [newProject, ...prev]);
  }, [setProjects]);

  const updateProject = useCallback((projectId: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(project => 
      project.id === projectId 
        ? { ...project, ...updates, updatedAt: new Date().toISOString() }
        : project
    ));
  }, [setProjects]);

  const deleteProject = useCallback((projectId: string) => {
    if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      setProjects(prev => prev.filter(project => project.id !== projectId));
    }
  }, [setProjects]);

  const getProjectMaterialAvailability = useCallback((project: Project): MaterialAvailability[] => {
    return project.materials.map(material => {
      // Find matching inventory items by name (case-insensitive)
      const matchingItems = items.filter(item => 
        item.name.toLowerCase() === material.name.toLowerCase()
      );

      const totalAvailable = matchingItems.reduce((sum, item) => sum + item.quantity, 0);
      const quantityToOrder = Math.max(0, material.quantityNeeded - totalAvailable);
      const locations = matchingItems.map(item => item.location);

      let status: 'available' | 'partial' | 'unavailable';
      if (totalAvailable >= material.quantityNeeded) {
        status = 'available';
      } else if (totalAvailable > 0) {
        status = 'partial';
      } else {
        status = 'unavailable';
      }

      return {
        materialId: material.id,
        name: material.name,
        quantityNeeded: material.quantityNeeded,
        quantityAvailable: totalAvailable,
        quantityToOrder,
        unit: material.unit,
        locations,
        estimatedCost: material.estimatedCost,
        status
      };
    });
  }, [items]);

  const getProjectStats = useCallback(() => {
    const total = projects.length;
    const planning = projects.filter(p => p.status === 'planning').length;
    const inProgress = projects.filter(p => p.status === 'in-progress').length;
    const completed = projects.filter(p => p.status === 'completed').length;
    const onHold = projects.filter(p => p.status === 'on-hold').length;

    return { total, planning, inProgress, completed, onHold };
  }, [projects]);

  const stats = getProjectStats();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning': return 'bg-blue-900/20 text-blue-400 border-blue-500/30';
      case 'in-progress': return 'bg-yellow-900/20 text-yellow-400 border-yellow-500/30';
      case 'completed': return 'bg-green-900/20 text-green-400 border-green-500/30';
      case 'on-hold': return 'bg-red-900/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-900/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'planning': return <FileText className="h-4 w-4" />;
      case 'in-progress': return <Package className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'on-hold': return <AlertTriangle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="p-4 fade-in">
      {/* Header */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600 rounded-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Project Sheets</h2>
              <p className="text-sm text-gray-400">Manage project materials and track availability</p>
            </div>
          </div>
          <button
            onClick={() => setShowProjectForm(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            New Project
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="card">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-gray-700 rounded-xl p-4 border border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">Total Projects</p>
                <p className="text-2xl font-bold text-white">{stats.total}</p>
              </div>
              <FileText className="h-5 w-5 text-purple-400" />
            </div>
          </div>
          
          <div className="bg-gray-700 rounded-xl p-4 border border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-blue-400">Planning</p>
                <p className="text-2xl font-bold text-blue-400">{stats.planning}</p>
              </div>
              <FileText className="h-5 w-5 text-blue-400" />
            </div>
          </div>
          
          <div className="bg-gray-700 rounded-xl p-4 border border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-yellow-400">In Progress</p>
                <p className="text-2xl font-bold text-yellow-400">{stats.inProgress}</p>
              </div>
              <Package className="h-5 w-5 text-yellow-400" />
            </div>
          </div>
          
          <div className="bg-gray-700 rounded-xl p-4 border border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-green-400">Completed</p>
                <p className="text-2xl font-bold text-green-400">{stats.completed}</p>
              </div>
              <CheckCircle className="h-5 w-5 text-green-400" />
            </div>
          </div>
          
          <div className="bg-gray-700 rounded-xl p-4 border border-gray-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-red-400">On Hold</p>
                <p className="text-2xl font-bold text-red-400">{stats.onHold}</p>
              </div>
              <AlertTriangle className="h-5 w-5 text-red-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Projects List */}
      <div className="card">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-white">Projects ({projects.length})</h3>
        </div>

        <div className="divide-y divide-gray-700">
          {projects.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-600" />
              <p className="text-lg font-medium">No projects yet</p>
              <p className="text-sm">Create your first project to start managing materials</p>
            </div>
          ) : (
            projects.map((project) => {
              const availability = getProjectMaterialAvailability(project);
              const totalMaterials = project.materials.length;
              const availableMaterials = availability.filter(m => m.status === 'available').length;
              const partialMaterials = availability.filter(m => m.status === 'partial').length;
              const unavailableMaterials = availability.filter(m => m.status === 'unavailable').length;
              const totalToOrder = availability.reduce((sum, m) => sum + m.quantityToOrder, 0);

              return (
                <div key={project.id} className="p-6 hover:bg-gray-700 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-white text-lg">{project.name}</h4>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(project.status)}`}>
                          {getStatusIcon(project.status)}
                          <span className="ml-1 capitalize">{project.status.replace('-', ' ')}</span>
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-400 mb-4">
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-2" />
                          {project.customerName}
                        </div>
                        {project.address && (
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-2" />
                            {project.address}
                          </div>
                        )}
                        {project.startDate && (
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2" />
                            {new Date(project.startDate).toLocaleDateString()}
                          </div>
                        )}
                        <div className="flex items-center">
                          <Package className="h-4 w-4 mr-2" />
                          {totalMaterials} materials
                        </div>
                      </div>

                      {/* Material Availability Summary */}
                      <div className="bg-gray-700 rounded-lg p-4 mb-4">
                        <h5 className="text-sm font-medium text-white mb-3 flex items-center">
                          <Package className="h-4 w-4 mr-2 text-purple-400" />
                          Material Availability
                          <Tooltip text="Shows how many materials are available in stock vs need to be ordered" variant="info" />
                        </h5>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div className="text-center">
                            <p className="text-green-400 font-bold text-lg">{availableMaterials}</p>
                            <p className="text-gray-400">Available</p>
                          </div>
                          <div className="text-center">
                            <p className="text-yellow-400 font-bold text-lg">{partialMaterials}</p>
                            <p className="text-gray-400">Partial</p>
                          </div>
                          <div className="text-center">
                            <p className="text-red-400 font-bold text-lg">{unavailableMaterials}</p>
                            <p className="text-gray-400">Need to Order</p>
                          </div>
                          <div className="text-center">
                            <p className="text-purple-400 font-bold text-lg">{totalToOrder}</p>
                            <p className="text-gray-400">Total to Order</p>
                          </div>
                        </div>
                      </div>

                      {project.totalEstimatedCost && (
                        <div className="text-sm text-gray-400">
                          <span className="text-green-400 font-medium">
                            Estimated Cost: ${project.totalEstimatedCost.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => setViewingProject(project)}
                        className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-600 rounded-lg transition-colors"
                        title="View project details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingProject(project);
                          setShowProjectForm(true);
                        }}
                        className="p-2 text-gray-400 hover:text-purple-400 hover:bg-gray-600 rounded-lg transition-colors"
                        title="Edit project"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteProject(project.id)}
                        className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-600 rounded-lg transition-colors"
                        title="Delete project"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Project Form Modal */}
      {showProjectForm && (
        <ProjectForm
          project={editingProject}
          onSave={(projectData) => {
            if (editingProject) {
              updateProject(editingProject.id, projectData);
            } else {
              addProject(projectData);
            }
            setShowProjectForm(false);
            setEditingProject(null);
          }}
          onClose={() => {
            setShowProjectForm(false);
            setEditingProject(null);
          }}
        />
      )}

      {/* Project Details Modal */}
      {viewingProject && (
        <ProjectDetails
          project={viewingProject}
          availability={getProjectMaterialAvailability(viewingProject)}
          onClose={() => setViewingProject(null)}
          onEdit={() => {
            setEditingProject(viewingProject);
            setShowProjectForm(true);
            setViewingProject(null);
          }}
        />
      )}
    </div>
  );
};

export default ProjectSheetView;