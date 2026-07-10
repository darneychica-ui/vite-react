import React, { useState } from 'react';
import { Project, User } from '../types';
import { TECHNICIANS } from '../constants';
import { CheckCircle2, PackageCheck, Wrench, AlertTriangle, PlusCircle, Trash2, Clock, BarChart as BarChartIcon, Filter, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface DashboardProps {
  projects: Project[];
  onNavigate: (view: 'pending' | 'process' | 'completed' | 'new') => void;
  currentUser: User;
  onDeleteAll?: () => void;
  onExport?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ projects, onNavigate, currentUser, onDeleteAll, onExport }) => {
  // Mostrar gráficos por defecto para ADMIN y DIRECCION
  const [showCharts, setShowCharts] = useState(currentUser.role === 'ADMIN' || currentUser.role === 'DIRECCION');
  
  // Filtros del Dashboard
  const [filterText, setFilterText] = useState('');
  const [filterTech, setFilterTech] = useState('');
  const [filterDate, setFilterDate] = useState('');

  // Aplicar filtros
  const filteredProjects = projects.filter(p => {
    const matchText = !filterText || 
      (p.client.name || '').toLowerCase().includes(filterText.toLowerCase()) || 
      (p.client.document || '').includes(filterText);
    const matchTech = !filterTech || p.technician === filterTech;
    const matchDate = !filterDate || 
      (p.startDate && p.startDate.startsWith(filterDate)) || 
      (p.endDate && p.endDate.startsWith(filterDate)) ||
      (p.fabricationDate && p.fabricationDate.startsWith(filterDate)) ||
      (p.deliveredDate && p.deliveredDate.startsWith(filterDate));
    
    return matchText && matchTech && matchDate;
  });

  const pendingCount = filteredProjects.filter(p => p.status === 'PENDIENTE').length;
  const processCount = filteredProjects.filter(p => p.status === 'EN PROCESO').length;
  const completedCount = filteredProjects.filter(p => p.status === 'TERMINADO').length;
  const deliveredCount = filteredProjects.filter(p => p.status === 'ENTREGADO').length;

  // Calculate delayed projects (> 5 days in pending/process)
  const delayedProjects = filteredProjects.filter(p => {
    if (p.status === 'TERMINADO' || p.status === 'ENTREGADO') return false;
    if (!p.startDate) return false;
    const start = new Date(p.startDate).getTime();
    const now = new Date().getTime();
    const diffDays = (now - start) / (1000 * 3600 * 24);
    return diffDays > 5;
  });

  // Data for Pie Chart
  const statusData = [
    { name: 'Pendientes', value: pendingCount },
    { name: 'En Proceso', value: processCount },
    { name: 'Terminados', value: completedCount },
    { name: 'Entregados', value: deliveredCount },
  ];
  const COLORS = ['#ef4444', '#eab308', '#3b82f6', '#22c55e'];

  // Data for Bar Chart (Technician Performance)
  const techCounts: Record<string, { name: string, terminados: number, entregados: number, total: number }> = {};
  filteredProjects.forEach(p => {
    if (p.technician) {
      if (!techCounts[p.technician]) {
        techCounts[p.technician] = { name: `${p.technician} - Técnico`, terminados: 0, entregados: 0, total: 0 };
      }
      if (p.status === 'TERMINADO') techCounts[p.technician].terminados += 1;
      if (p.status === 'ENTREGADO') techCounts[p.technician].entregados += 1;
      if (p.status === 'TERMINADO' || p.status === 'ENTREGADO') techCounts[p.technician].total += 1;
    }
  });
  
  const techData = Object.values(techCounts).sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-brand-orange pb-3 gap-4">
        <h2 className="text-2xl font-bold text-brand-blue uppercase">
          {currentUser.role === 'ADMIN' || currentUser.role === 'DIRECCION' ? 'Panel de Control General' : 'Panel de Proyectos'}
        </h2>
        
        <div className="flex flex-wrap items-center gap-3">
          {(currentUser.role === 'ADMIN' || currentUser.role === 'DIRECCION') && (
            <button
              onClick={() => setShowCharts(!showCharts)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-bold transition-colors shadow-sm"
            >
              <BarChartIcon size={18} />
              {showCharts ? 'Ver Tarjetas' : 'Ver Dashboard Completo'}
            </button>
          )}
          {(currentUser.role === 'COMERCIAL' || currentUser.role === 'ADMIN' || currentUser.role === 'DIRECCION') && onExport && (
            <button
              onClick={onExport}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-bold transition-colors shadow-sm"
            >
              <Download size={18} />
              Exportar Todo a Excel
            </button>
          )}
          {(currentUser.role === 'COMERCIAL' || currentUser.role === 'ADMIN') && (
            <button
              onClick={() => onNavigate('new')}
              className="flex items-center gap-2 bg-brand-orange hover:bg-brand-darkOrange text-white px-4 py-2 rounded-md font-bold transition-colors shadow-sm"
            >
              <PlusCircle size={18} />
              Nueva Venta
            </button>
          )}
          {currentUser.name === 'Darney' && onDeleteAll && (
            <button
              onClick={onDeleteAll}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-bold transition-colors shadow-sm"
            >
              <Trash2 size={18} />
              Eliminar BD
            </button>
          )}
        </div>
      </div>

      {/* Filtros del Dashboard */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex flex-wrap gap-4 items-end">
        <div className="flex items-center gap-2 text-brand-blue font-bold w-full sm:w-auto mb-2 sm:mb-0">
          <Filter size={20} /> Filtros:
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Cliente / Documento</label>
          <input 
            type="text" 
            value={filterText}
            onChange={e => setFilterText(e.target.value)}
            placeholder="Buscar..." 
            className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm focus:ring-brand-orange focus:border-brand-orange"
          />
        </div>
        <div className="flex-1 min-w-[150px]">
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Técnico</label>
          <select 
            value={filterTech}
            onChange={e => setFilterTech(e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm focus:ring-brand-orange focus:border-brand-orange bg-white"
          >
            <option value="">Todos los técnicos</option>
            {TECHNICIANS.map(t => <option key={t} value={t}>{t} - Técnico</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-[150px]">
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Fecha</label>
          <input 
            type="date" 
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm focus:ring-brand-orange focus:border-brand-orange"
          />
        </div>
        <button 
          onClick={() => { setFilterText(''); setFilterTech(''); setFilterDate(''); }}
          className="px-4 py-1.5 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
        >
          Limpiar
        </button>
      </div>

      {!showCharts ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div onClick={() => onNavigate('pending')} className="bg-white rounded-lg shadow p-5 border-l-4 border-red-500 cursor-pointer hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center">
              <div><p className="text-xs text-gray-500 uppercase font-bold">Pendientes</p><p className="text-2xl font-bold">{pendingCount}</p></div>
              <div className="p-2 bg-red-100 rounded-full text-red-500"><AlertTriangle size={20} /></div>
            </div>
          </div>

          <div onClick={() => onNavigate('process')} className="bg-white rounded-lg shadow p-5 border-l-4 border-yellow-500 cursor-pointer hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center">
              <div><p className="text-xs text-gray-500 uppercase font-bold">En Fabricación</p><p className="text-2xl font-bold">{processCount}</p></div>
              <div className="p-2 bg-yellow-100 rounded-full text-yellow-600"><Wrench size={20} /></div>
            </div>
          </div>

          <div onClick={() => onNavigate('completed')} className="bg-white rounded-lg shadow p-5 border-l-4 border-blue-500 cursor-pointer hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center">
              <div><p className="text-xs text-gray-500 uppercase font-bold">Terminados (Sin Entregar)</p><p className="text-2xl font-bold">{completedCount}</p></div>
              <div className="p-2 bg-blue-100 rounded-full text-blue-500"><CheckCircle2 size={20} /></div>
            </div>
          </div>

          <div onClick={() => onNavigate('completed')} className="bg-white rounded-lg shadow p-5 border-l-4 border-green-500 cursor-pointer hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center">
              <div><p className="text-xs text-gray-500 uppercase font-bold">Entregados</p><p className="text-2xl font-bold">{deliveredCount}</p></div>
              <div className="p-2 bg-green-100 rounded-full text-green-500"><PackageCheck size={20} /></div>
            </div>
          </div>
        </div>
      ) : (
        (currentUser.role === 'ADMIN' || currentUser.role === 'DIRECCION') && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                <h3 className="text-lg font-bold text-brand-blue mb-4 uppercase">Rendimiento por Técnico</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={techData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="terminados" name="Terminados" fill="#3b82f6" stackId="a" />
                      <Bar dataKey="entregados" name="Entregados" fill="#22c55e" stackId="a" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
                <h3 className="text-lg font-bold text-brand-blue mb-4 uppercase">Distribución de Proyectos</h3>
                <div className="h-64 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200 mt-6">
              <div className="bg-red-50 px-6 py-4 border-b border-red-100 flex items-center gap-2">
                <Clock className="text-red-600" size={20} />
                <h3 className="text-lg font-bold text-red-800 uppercase">Proyectos Retrasados (> 5 días)</h3>
              </div>
              {delayedProjects.length === 0 ? (
                <div className="p-6 text-center text-gray-500 font-medium">No hay proyectos retrasados actualmente.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left font-semibold text-gray-600 uppercase">Cliente</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-600 uppercase">Producto</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-600 uppercase">Técnico</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-600 uppercase">Estado</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-600 uppercase">Fecha Ingreso</th>
                        <th className="px-6 py-3 text-left font-semibold text-gray-600 uppercase">Días Transcurridos</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {delayedProjects.map(p => {
                        const days = Math.floor((new Date().getTime() - new Date(p.startDate).getTime()) / (1000 * 3600 * 24));
                        return (
                          <tr key={p.id} className="hover:bg-red-50">
                            <td className="px-6 py-3 font-medium text-gray-900">{p.client.name}</td>
                            <td className="px-6 py-3 text-gray-600">{p.specs.productType}</td>
                            <td className="px-6 py-3 text-gray-600">{p.technician ? `${p.technician} - Técnico` : '-'}</td>
                            <td className="px-6 py-3">
                              <span className={`px-2 py-1 text-xs font-bold rounded-full ${p.status === 'EN PROCESO' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                {p.status}
                              </span>
                            </td>
                            <td className="px-6 py-3 text-gray-600">{new Date(p.startDate).toLocaleDateString()}</td>
                            <td className="px-6 py-3 font-bold text-red-600">{days} días</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )
      )}
    </div>
  );
};
