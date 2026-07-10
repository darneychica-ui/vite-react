import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ProjectForm } from './components/ProjectForm';
import { ProjectList } from './components/ProjectList';
import { Login } from './components/Login';
import { Project, ViewState, User } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('mundial_ventanas_projects');
    if (saved) {
      try {
        setProjects(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse projects from local storage");
      }
    }
    const savedUser = sessionStorage.getItem('mundial_ventanas_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('mundial_ventanas_projects', JSON.stringify(projects));
  }, [projects]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    sessionStorage.setItem('mundial_ventanas_user', JSON.stringify(user));
    setCurrentView('dashboard'); // Todos inician en el dashboard ahora
  };

  const handleLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('mundial_ventanas_user');
  };

  const handleSaveProject = (newProjectData: Omit<Project, 'id' | 'status' | 'startDate'>) => {
    const newProject: Project = {
      ...newProjectData,
      id: Date.now().toString(),
      status: 'PENDIENTE',
      startDate: new Date().toISOString()
    };
    setProjects(prev => [newProject, ...prev]);
    setCurrentView('pending');
  };

  const handleAssignProject = (id: string, technician: string) => {
    setProjects(prev => prev.map(p => 
      p.id === id ? { ...p, status: 'EN PROCESO', technician, fabricationDate: new Date().toISOString() } : p
    ));
  };

  const handleCompleteProject = (id: string) => {
    setProjects(prev => prev.map(p => 
      p.id === id ? { ...p, status: 'TERMINADO', endDate: new Date().toISOString() } : p
    ));
  };

  const handleDeliverProject = (id: string, success: boolean, observation?: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id === id) {
        if (success) {
          return { ...p, status: 'ENTREGADO', deliveredDate: new Date().toISOString() };
        } else {
          const newObs = p.observaciones 
            ? `${p.observaciones}\n\n[Intento de entrega fallido - ${new Date().toLocaleDateString()}]: ${observation}`
            : `[Intento de entrega fallido - ${new Date().toLocaleDateString()}]: ${observation}`;
          return { ...p, observaciones: newObs };
        }
      }
      return p;
    }));
  };

  const handleDeleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const handleDeleteOldFinished = () => {
    if (!window.confirm('¿Eliminar proyectos terminados/entregados de hace más de 1 mes?')) return;
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    
    setProjects(prev => prev.filter(p => {
      if ((p.status === 'TERMINADO' || p.status === 'ENTREGADO') && p.endDate) {
        return new Date(p.endDate) > oneMonthAgo;
      }
      return true;
    }));
  };

  const handleDeleteAll = () => {
    if (currentUser?.name === 'Darney') {
      if (window.confirm('¡ATENCIÓN! ¿Estás seguro de que deseas ELIMINAR TODOS LOS PROYECTOS? Esta acción no se puede deshacer.')) {
        setProjects([]);
      }
    }
  };

  const handleExportCSV = () => {
    const escapeCSV = (str: string) => `"${String(str).replace(/"/g, '""')}"`;
    
    const headers = ['ID', 'Cliente', 'Documento', 'Telefono', 'Producto', 'Sistema', 'Estado', 'Tecnico', 'Fecha Pedido', 'Fecha Fab', 'Fecha Fin', 'Fecha Entrega', 'Observaciones'];
    const rows = projects.map(p => [
      p.id, 
      escapeCSV(p.client.name || ''), 
      escapeCSV(p.client.document || ''), 
      escapeCSV(p.client.phone || ''), 
      escapeCSV(p.specs.productType || ''), 
      escapeCSV(p.specs.system || ''), 
      escapeCSV(p.status || ''), 
      escapeCSV(p.technician ? `${p.technician} - Técnico` : ''), 
      escapeCSV(p.startDate ? new Date(p.startDate).toLocaleDateString() : ''), 
      escapeCSV(p.fabricationDate ? new Date(p.fabricationDate).toLocaleDateString() : ''),
      escapeCSV(p.endDate ? new Date(p.endDate).toLocaleDateString() : ''),
      escapeCSV(p.deliveredDate ? new Date(p.deliveredDate).toLocaleDateString() : ''),
      escapeCSV(p.observaciones || '')
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    // Se usa ﻿ explícitamente para evitar errores de compilación con caracteres invisibles
    const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `exporte_proyectos_excel_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  // Filter logic
  const filteredProjects = projects.filter(p => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (p.client.name || '').toLowerCase().includes(term) ||
      (p.client.document || '').includes(term) ||
      (p.specs.productType || '').toLowerCase().includes(term) ||
      (p.technician && p.technician.toLowerCase().includes(term)) ||
      (p.startDate && new Date(p.startDate).toLocaleDateString().includes(term))
    );
  });

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard projects={filteredProjects} onNavigate={setCurrentView} currentUser={currentUser} onDeleteAll={handleDeleteAll} onExport={handleExportCSV} />;
      case 'new':
        return (currentUser.role === 'COMERCIAL' || currentUser.role === 'ADMIN') ? <ProjectForm onSave={handleSaveProject} /> : null;
      case 'pending':
        return (
          <ProjectList 
            title="Proyectos Pendientes" 
            projects={filteredProjects.filter(p => p.status === 'PENDIENTE')} 
            currentUser={currentUser}
            onAssign={handleAssignProject}
            onDelete={handleDeleteProject}
          />
        );
      case 'process':
        return (
          <ProjectList 
            title="En Fabricación" 
            projects={filteredProjects.filter(p => p.status === 'EN PROCESO')} 
            currentUser={currentUser}
            onComplete={handleCompleteProject}
          />
        );
      case 'completed':
        return (
          <div className="space-y-4">
            {(currentUser.role === 'COMERCIAL' || currentUser.role === 'ADMIN' || currentUser.role === 'DIRECCION') && (
              <div className="flex flex-wrap gap-2 mb-4 print:hidden">
                <button onClick={handleExportCSV} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-bold text-sm">Exportar a Excel</button>
                <button onClick={handleDeleteOldFinished} className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded font-bold text-sm">Limpiar > 1 Mes</button>
              </div>
            )}
            <ProjectList 
              title="Proyectos Terminados y Entregados" 
              projects={filteredProjects.filter(p => p.status === 'TERMINADO' || p.status === 'ENTREGADO')} 
              currentUser={currentUser}
              onDeliver={handleDeliverProject}
              onDelete={handleDeleteProject}
              isTableView={true}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Layout 
      currentView={currentView} 
      onNavigate={setCurrentView} 
      currentUser={currentUser} 
      onLogout={handleLogout}
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
    >
      {renderView()}
    </Layout>
  );
}
