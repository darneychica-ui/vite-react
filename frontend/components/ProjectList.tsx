import React, { useState } from 'react';
import { Project, User } from '../types';
import { Phone, User as UserIcon, Calendar, CheckCircle, Eye, X, Trash2, Wrench, Printer, PackageCheck } from 'lucide-react';

interface ProjectListProps {
  projects: Project[];
  title: string;
  currentUser: User;
  onAssign?: (id: string, technician: string) => void;
  onComplete?: (id: string) => void;
  onDeliver?: (id: string, success: boolean, observation?: string) => void;
  onDelete?: (id: string) => void;
  isTableView?: boolean;
}

export const ProjectList: React.FC<ProjectListProps> = ({ projects, title, currentUser, onAssign, onComplete, onDeliver, onDelete, isTableView }) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  // Delivery Modal State
  const [deliveryModalId, setDeliveryModalId] = useState<string | null>(null);
  const [deliverySuccess, setDeliverySuccess] = useState<boolean>(true);
  const [deliveryObs, setDeliveryObs] = useState('');

  const handlePrint = () => {
    window.print();
  };

  const canPrint = currentUser.role === 'COMERCIAL' || currentUser.role === 'ADMIN' || currentUser.role === 'DIRECCION';

  if (isTableView) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b-2 border-brand-orange pb-2 print:border-b-0">
          <h2 className="text-2xl font-bold text-brand-blue uppercase">{title}</h2>
          {canPrint && (
            <button onClick={handlePrint} className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-1.5 rounded text-sm font-bold print:hidden">
              <Printer size={16} /> Imprimir
            </button>
          )}
        </div>
        
        {projects.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500 print:hidden">No hay proyectos en esta categoría.</div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-lg shadow print:shadow-none">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-brand-blue text-white">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold uppercase tracking-wider">Cliente</th>
                  <th className="px-4 py-3 text-left font-semibold uppercase tracking-wider">Producto</th>
                  <th className="px-4 py-3 text-left font-semibold uppercase tracking-wider">Técnico</th>
                  <th className="px-4 py-3 text-left font-semibold uppercase tracking-wider">Fechas</th>
                  <th className="px-4 py-3 text-left font-semibold uppercase tracking-wider">Estado</th>
                  <th className="px-4 py-3 text-center font-semibold uppercase tracking-wider print:hidden">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {projects.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="font-bold text-gray-900">{p.client.name}</div>
                      <div className="text-gray-500 text-xs">{p.client.document} | {p.client.phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-brand-blue">{p.specs.productType}</div>
                      <div className="text-gray-500 text-xs">{p.specs.width}x{p.specs.height}cm</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{p.technician ? `${p.technician} - Técnico` : '-'}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      <div>Pedido: {new Date(p.startDate).toLocaleDateString()}</div>
                      {p.endDate && <div>Fin: {new Date(p.endDate).toLocaleDateString()}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${p.status === 'ENTREGADO' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center space-x-2 print:hidden">
                      <button onClick={() => setSelectedProject(p)} className="text-brand-blue hover:text-blue-800" title="Ver Detalles"><Eye size={18} /></button>
                      {p.status === 'TERMINADO' && (currentUser.role === 'COMERCIAL' || currentUser.role === 'ADMIN') && onDeliver && (
                        <button onClick={() => setDeliveryModalId(p.id)} className="text-green-600 hover:text-green-800" title="Marcar Entregado"><PackageCheck size={18} /></button>
                      )}
                      {(currentUser.role === 'COMERCIAL' || currentUser.role === 'ADMIN') && onDelete && (
                        <button onClick={() => { if(window.confirm('¿Eliminar proyecto?')) onDelete(p.id); }} className="text-red-500 hover:text-red-700" title="Eliminar"><Trash2 size={18} /></button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {renderModal()}
        {renderDeliveryModal()}
      </div>
    );
  }

  // Card View for Pending / In Process
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b-2 border-brand-orange pb-2 print:border-b-0">
        <h2 className="text-2xl font-bold text-brand-blue uppercase">{title}</h2>
        {canPrint && (
          <button onClick={handlePrint} className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-1.5 rounded text-sm font-bold print:hidden">
            <Printer size={16} /> Imprimir
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500 print:hidden">
          No hay proyectos en esta categoría.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(project => (
            <div key={project.id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 flex flex-col print:break-inside-avoid">
              <div className={`px-4 py-3 border-b ${project.status === 'EN PROCESO' ? 'bg-yellow-50 border-yellow-100' : 'bg-orange-50 border-orange-100'}`}>
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-lg text-gray-900 truncate" title={project.client.name}>
                    {project.client.name}
                  </h3>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                    project.status === 'EN PROCESO' ? 'bg-yellow-500 text-white' : 'bg-brand-orange text-white'
                  }`}>
                    {project.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1 flex items-center gap-1">
                  <UserIcon size={14} /> {project.client.document}
                </p>
              </div>
              
              <div className="p-4 flex-1 space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Phone size={16} className="text-brand-blue" />
                  {project.client.phone}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Calendar size={16} className="text-brand-blue" />
                  Pedido: {new Date(project.startDate).toLocaleDateString()}
                </div>
                
                <div className="bg-gray-50 p-3 rounded border border-gray-100 mt-2">
                  <p className="font-semibold text-brand-blue text-sm">{project.specs.productType} - Sist. {project.specs.system}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {project.specs.width}cm x {project.specs.height}cm | Vidrio: {project.specs.glassType} {project.specs.glassColor}
                  </p>
                </div>

                {project.technician && (
                  <div className="text-sm text-brand-blue bg-blue-50 p-2 rounded border border-blue-100 font-bold">
                    Técnico Asignado: {project.technician} - Técnico
                  </div>
                )}
              </div>

              <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex flex-wrap justify-between gap-2 print:hidden">
                <button onClick={() => setSelectedProject(project)} className="flex-1 flex items-center justify-center gap-1 text-sm font-medium text-brand-blue hover:text-blue-800 bg-white border border-brand-blue rounded py-1.5 transition-colors">
                  <Eye size={16} /> Detalles
                </button>
                
                {/* Assign to me (Tech/Admin) */}
                {project.status === 'PENDIENTE' && (currentUser.role === 'TECNICO' || currentUser.role === 'ADMIN') && onAssign && (
                  <button onClick={() => onAssign(project.id, currentUser.name)} className="flex-1 flex items-center justify-center gap-1 text-sm font-medium text-white bg-yellow-500 hover:bg-yellow-600 rounded py-1.5 transition-colors">
                    <Wrench size={16} /> Fabricar
                  </button>
                )}

                {/* Complete (Tech assigned to it / Admin) */}
                {project.status === 'EN PROCESO' && (currentUser.role === 'ADMIN' || currentUser.name === project.technician) && onComplete && (
                  <button onClick={() => onComplete(project.id)} className="flex-1 flex items-center justify-center gap-1 text-sm font-medium text-white bg-brand-blue hover:bg-blue-800 rounded py-1.5 transition-colors">
                    <CheckCircle size={16} /> Terminar
                  </button>
                )}

                {/* Delete Mistake (Comercial/Admin) */}
                {project.status === 'PENDIENTE' && (currentUser.role === 'COMERCIAL' || currentUser.role === 'ADMIN') && onDelete && (
                  <button onClick={() => { if(window.confirm('¿Eliminar proyecto pendiente?')) onDelete(project.id); }} className="flex-none flex items-center justify-center text-red-500 hover:text-red-700 bg-white border border-red-200 rounded px-3 py-1.5 transition-colors" title="Eliminar">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {renderModal()}
      {renderDeliveryModal()}
    </div>
  );

  function renderDeliveryModal() {
    if (!deliveryModalId) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 print:hidden">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <h3 className="text-xl font-bold text-brand-blue mb-4 uppercase">Confirmar Entrega</h3>
          <div className="space-y-4">
            <p className="text-sm text-gray-700 font-medium">¿El proyecto fue entregado exitosamente al cliente?</p>
            
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="deliveryStatus" 
                  checked={deliverySuccess} 
                  onChange={() => setDeliverySuccess(true)} 
                  className="w-4 h-4 text-brand-orange focus:ring-brand-orange" 
                />
                <span className="font-bold text-green-600">Sí, entregado</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="deliveryStatus" 
                  checked={!deliverySuccess} 
                  onChange={() => setDeliverySuccess(false)} 
                  className="w-4 h-4 text-brand-orange focus:ring-brand-orange" 
                />
                <span className="font-bold text-red-600">No entregado</span>
              </label>
            </div>
            
            {!deliverySuccess && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Observación / Motivo</label>
                <textarea
                  required
                  rows={3}
                  value={deliveryObs}
                  onChange={e => setDeliveryObs(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange"
                  placeholder="Especifique por qué no se pudo entregar..."
                />
              </div>
            )}
            
            <div className="flex justify-end gap-3 mt-6">
              <button 
                onClick={() => {
                  setDeliveryModalId(null);
                  setDeliveryObs('');
                  setDeliverySuccess(true);
                }} 
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md font-medium"
              >
                Cancelar
              </button>
              <button 
                onClick={() => {
                  if (!deliverySuccess && !deliveryObs.trim()) {
                    alert('Por favor ingrese una observación del motivo.');
                    return;
                  }
                  if (onDeliver) onDeliver(deliveryModalId, deliverySuccess, deliveryObs);
                  setDeliveryModalId(null);
                  setDeliveryObs('');
                  setDeliverySuccess(true);
                }} 
                className="px-4 py-2 bg-brand-orange text-white hover:bg-brand-darkOrange rounded-md font-medium"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderModal() {
    if (!selectedProject) return null;
    const isCabina = (selectedProject.specs.productType || '').toLowerCase().includes('cabina');

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 print:hidden">
        <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] flex flex-col">
          <div className="flex justify-between items-center p-4 border-b bg-brand-blue text-white rounded-t-lg">
            <h3 className="text-xl font-bold uppercase">Detalles del Proyecto</h3>
            <button onClick={() => setSelectedProject(null)} className="text-white hover:text-gray-200"><X size={24} /></button>
          </div>
          
          <div className="p-6 overflow-y-auto flex-1 space-y-6">
            <section>
              <h4 className="font-bold text-brand-orange border-b pb-1 mb-3 uppercase">Cliente</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <p><span className="text-gray-500">Nombre:</span> {selectedProject.client.name}</p>
                <p><span className="text-gray-500">Documento:</span> {selectedProject.client.document}</p>
                <p><span className="text-gray-500">Celular:</span> {selectedProject.client.phone}</p>
                <p><span className="text-gray-500">Estado:</span> <span className="font-bold">{selectedProject.status}</span></p>
              </div>
            </section>

            <section>
              <h4 className="font-bold text-brand-orange border-b pb-1 mb-3 uppercase">Especificaciones</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <p><span className="text-gray-500">Producto:</span> {selectedProject.specs.productType}</p>
                <p><span className="text-gray-500">Sistema:</span> {selectedProject.specs.system}</p>
                <p><span className="text-gray-500">Medidas Totales:</span> {selectedProject.specs.width}cm x {selectedProject.specs.height}cm</p>
                <p><span className="text-gray-500">Vidrio/Acrílico:</span> {selectedProject.specs.glassType}, {selectedProject.specs.glassColor}, {selectedProject.specs.glassThickness}</p>
              </div>
            </section>

            <section>
              <h4 className="font-bold text-brand-orange border-b pb-1 mb-3 uppercase">Despiece / Materiales</h4>
              <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-4 rounded border">
                <p className="col-span-2 font-bold text-brand-blue border-b pb-1">Medidas de Vidrio: {selectedProject.specs.glassWidth}cm x {selectedProject.specs.glassHeight}cm</p>
                
                {isCabina ? (
                  <p className="col-span-2"><span className="text-gray-500">Accesorios:</span> {selectedProject.materials.accesorios || '-'}</p>
                ) : (
                  <>
                    <p><span className="text-gray-500">Sillar:</span> {selectedProject.materials.sillar || '-'}</p>
                    <p><span className="text-gray-500">Cabezal:</span> {selectedProject.materials.cabezal || '-'}</p>
                    <p><span className="text-gray-500">Jambas:</span> {selectedProject.materials.jambas || '-'}</p>
                    <p><span className="text-gray-500">Enganches (x2):</span> {selectedProject.materials.enganches || '-'}</p>
                    <p><span className="text-gray-500">Traslapes (x2):</span> {selectedProject.materials.traslapes || '-'}</p>
                    <p><span className="text-gray-500">Ruedas:</span> {selectedProject.materials.ruedasQty}x {selectedProject.materials.ruedasType || '-'}</p>
                    <p><span className="text-gray-500">Empaque:</span> {selectedProject.materials.empaque || '-'}</p>
                    <p><span className="text-gray-500">Cant. Guías:</span> {selectedProject.materials.guias || '-'}</p>
                    <p className="col-span-2"><span className="text-gray-500">Cerradura:</span> {selectedProject.materials.cerraduraType}</p>
                  </>
                )}
              </div>
            </section>

            <section>
              <h4 className="font-bold text-brand-orange border-b pb-1 mb-3 uppercase">Fechas y Personal</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <p><span className="text-gray-500">Toma de Pedido:</span> {new Date(selectedProject.startDate).toLocaleDateString()}</p>
                <p><span className="text-gray-500">Entrada a Fab.:</span> {selectedProject.fabricationDate ? new Date(selectedProject.fabricationDate).toLocaleDateString() : 'Pendiente'}</p>
                <p><span className="text-gray-500">Terminado:</span> {selectedProject.endDate ? new Date(selectedProject.endDate).toLocaleDateString() : 'Pendiente'}</p>
                <p><span className="text-gray-500">Entregado:</span> {selectedProject.deliveredDate ? new Date(selectedProject.deliveredDate).toLocaleDateString() : 'Pendiente'}</p>
                {selectedProject.technician && <p className="col-span-2"><span className="text-gray-500">Técnico:</span> <span className="font-bold">{selectedProject.technician} - Técnico</span></p>}
              </div>
            </section>

            {selectedProject.observaciones && (
              <section>
                <h4 className="font-bold text-brand-orange border-b pb-1 mb-3 uppercase">Observaciones</h4>
                <p className="text-sm text-gray-700 bg-yellow-50 p-3 rounded border border-yellow-100 whitespace-pre-wrap">
                  {selectedProject.observaciones}
                </p>
              </section>
            )}
          </div>
          
          <div className="p-4 border-t bg-gray-50 flex justify-end rounded-b-lg">
            <button onClick={() => setSelectedProject(null)} className="px-6 py-2 bg-brand-blue text-white rounded hover:bg-blue-800 transition-colors font-bold">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  }
};
