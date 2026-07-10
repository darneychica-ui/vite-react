import React, { useState } from 'react';
import { Project, Client, ProductSpecs, Materials } from '../types';
import { 
  SYSTEMS, PRODUCT_TYPES, LOCK_TYPES, EMPAQUE_TYPES, 
  RUEDAS_TYPES, RUEDAS_QTY, GLASS_TYPES, GLASS_COLORS, 
  GLASS_THICKNESSES, GUIAS_QTY 
} from '../constants';
import { Save, User, Settings, Wrench, FileText } from 'lucide-react';

interface ProjectFormProps {
  onSave: (project: Omit<Project, 'id' | 'status' | 'startDate'>) => void;
}

export const ProjectForm: React.FC<ProjectFormProps> = ({ onSave }) => {
  const [client, setClient] = useState<Client>({ name: '', document: '', phone: '' });
  const [specs, setSpecs] = useState<ProductSpecs>({
    productType: PRODUCT_TYPES[0],
    system: SYSTEMS[0],
    width: 0,
    height: 0,
    glassType: GLASS_TYPES[0],
    glassColor: GLASS_COLORS[0],
    glassThickness: GLASS_THICKNESSES[0],
    glassWidth: 0,
    glassHeight: 0
  });
  const [materials, setMaterials] = useState<Materials>({
    sillar: '',
    cabezal: '',
    jambas: '',
    enganches: '',
    traslapes: '',
    ruedasQty: RUEDAS_QTY[0],
    ruedasType: RUEDAS_TYPES[0],
    empaque: EMPAQUE_TYPES[0],
    guias: GUIAS_QTY[0],
    cerraduraType: LOCK_TYPES[0],
    accesorios: ''
  });
  const [observaciones, setObservaciones] = useState('');

  const isCabina = (specs.productType || '').toLowerCase().includes('cabina');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ client, specs, materials, observaciones });
    // Reset form
    setClient({ name: '', document: '', phone: '' });
    setSpecs({ productType: PRODUCT_TYPES[0], system: SYSTEMS[0], width: 0, height: 0, glassType: GLASS_TYPES[0], glassColor: GLASS_COLORS[0], glassThickness: GLASS_THICKNESSES[0], glassWidth: 0, glassHeight: 0 });
    setMaterials({ sillar: '', cabezal: '', jambas: '', enganches: '', traslapes: '', ruedasQty: RUEDAS_QTY[0], ruedasType: RUEDAS_TYPES[0], empaque: EMPAQUE_TYPES[0], guias: GUIAS_QTY[0], cerraduraType: LOCK_TYPES[0], accesorios: '' });
    setObservaciones('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between border-b-2 border-brand-orange pb-2">
        <h2 className="text-2xl font-bold text-brand-blue uppercase">Nueva Venta</h2>
        <button
          type="submit"
          className="flex items-center gap-2 bg-brand-orange hover:bg-brand-darkOrange text-white px-4 py-2 rounded-md font-medium transition-colors shadow-sm"
        >
          <Save size={20} />
          Guardar Proyecto
        </button>
      </div>

      {/* Client Section */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="bg-brand-blue px-4 py-3 flex items-center gap-2 text-white">
          <User size={20} />
          <h3 className="font-semibold text-lg uppercase">Datos del Cliente</h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo</label>
            <input required type="text" value={client.name} onChange={e => setClient({ ...client, name: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" placeholder="Ej. Juan Pérez" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Documento (NIT/CC)</label>
            <input required type="text" value={client.document} onChange={e => setClient({ ...client, document: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" placeholder="Ej. 123456789" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Celular</label>
            <input required type="tel" value={client.phone} onChange={e => setClient({ ...client, phone: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" placeholder="Ej. 3001234567" />
          </div>
        </div>
      </div>

      {/* Specs Section */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="bg-brand-blue px-4 py-3 flex items-center gap-2 text-white">
          <Settings size={20} />
          <h3 className="font-semibold text-lg uppercase">Especificaciones del Producto</h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Producto</label>
            <select 
              value={specs.productType} 
              onChange={e => {
                const newType = e.target.value;
                setSpecs({ ...specs, productType: newType });
                const isNowCabina = newType.toLowerCase().includes('cabina');
                if (!isNowCabina && specs.width > 0 && specs.height > 0) {
                   setMaterials(prev => ({
                     ...prev,
                     sillar: prev.sillar || `${specs.width} cm`,
                     cabezal: prev.cabezal || `${specs.width} cm`,
                     jambas: prev.jambas || `${specs.height} cm`,
                     enganches: prev.enganches || `${specs.height} cm`,
                     traslapes: prev.traslapes || `${specs.height} cm`,
                   }));
                }
              }} 
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange bg-white"
            >
              {PRODUCT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          
          {!isCabina && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sistema</label>
              <select value={specs.system} onChange={e => setSpecs({ ...specs, system: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange bg-white">
                {SYSTEMS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ancho Total (cm)</label>
              <input 
                required 
                type="number" 
                min="0" 
                step="0.1" 
                value={specs.width || ''} 
                onChange={e => {
                  const val = parseFloat(e.target.value) || 0;
                  const oldVal = specs.width;
                  setSpecs({ ...specs, width: val });
                  if (specs.productType === 'Ventana') {
                    setMaterials(prev => ({ 
                      ...prev, 
                      sillar: (!prev.sillar || prev.sillar === `${oldVal} cm` || prev.sillar === `${oldVal}`) ? `${val} cm` : prev.sillar, 
                      cabezal: (!prev.cabezal || prev.cabezal === `${oldVal} cm` || prev.cabezal === `${oldVal}`) ? `${val} cm` : prev.cabezal 
                    }));
                  }
                }} 
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alto Total (cm)</label>
              <input 
                required 
                type="number" 
                min="0" 
                step="0.1" 
                value={specs.height || ''} 
                onChange={e => {
                  const val = parseFloat(e.target.value) || 0;
                  const oldVal = specs.height;
                  setSpecs({ ...specs, height: val });
                  if (specs.productType === 'Ventana') {
                    setMaterials(prev => ({ 
                      ...prev, 
                      jambas: (!prev.jambas || prev.jambas === `${oldVal} cm` || prev.jambas === `${oldVal}`) ? `${val} cm` : prev.jambas, 
                      enganches: (!prev.enganches || prev.enganches === `${oldVal} cm` || prev.enganches === `${oldVal}`) ? `${val} cm` : prev.enganches,
                      traslapes: (!prev.traslapes || prev.traslapes === `${oldVal} cm` || prev.traslapes === `${oldVal}`) ? `${val} cm` : prev.traslapes
                    }));
                  }
                }} 
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" 
              />
            </div>
          </div>

          {!isCabina && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Vidrio</label>
                <select value={specs.glassType} onChange={e => setSpecs({ ...specs, glassType: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange bg-white">
                  {GLASS_TYPES.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                <select value={specs.glassColor} onChange={e => setSpecs({ ...specs, glassColor: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange bg-white">
                  {GLASS_COLORS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Espesor</label>
                <select value={specs.glassThickness} onChange={e => setSpecs({ ...specs, glassThickness: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange bg-white">
                  {GLASS_THICKNESSES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Materials Section */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="bg-brand-blue px-4 py-3 flex items-center gap-2 text-white">
          <Wrench size={20} />
          <h3 className="font-semibold text-lg uppercase">Lista de Materiales / Despiece</h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Glass Measurements (Always visible) */}
          <div className="col-span-1 md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6 bg-blue-50 p-4 rounded-lg border border-blue-100">
             <div>
              <label className="block text-sm font-bold text-brand-blue mb-1">Ancho del Vidrio (cm)</label>
              <input type="number" min="0" step="0.1" value={specs.glassWidth || ''} onChange={e => setSpecs({ ...specs, glassWidth: parseFloat(e.target.value) })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" />
            </div>
            <div>
              <label className="block text-sm font-bold text-brand-blue mb-1">Alto del Vidrio (cm)</label>
              <input type="number" min="0" step="0.1" value={specs.glassHeight || ''} onChange={e => setSpecs({ ...specs, glassHeight: parseFloat(e.target.value) })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" />
            </div>
          </div>

          {isCabina ? (
            <div className="col-span-1 md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Accesorios para Cabina</label>
              <textarea
                rows={3}
                value={materials.accesorios}
                onChange={e => setMaterials({ ...materials, accesorios: e.target.value })}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange"
                placeholder="Ej. Bisagras, Botón, Toallero, Tubo cabezal..."
              />
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sillar (Medida)</label>
                <input type="text" value={materials.sillar} onChange={e => setMaterials({ ...materials, sillar: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cabezal (Medida)</label>
                <input type="text" value={materials.cabezal} onChange={e => setMaterials({ ...materials, cabezal: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jambas (Medida)</label>
                <input type="text" value={materials.jambas} onChange={e => setMaterials({ ...materials, jambas: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Enganches (x2) (Medida)</label>
                <input type="text" value={materials.enganches} onChange={e => setMaterials({ ...materials, enganches: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Traslapes (x2) (Medida)</label>
                <input type="text" value={materials.traslapes} onChange={e => setMaterials({ ...materials, traslapes: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cant. Ruedas</label>
                  <select value={materials.ruedasQty} onChange={e => setMaterials({ ...materials, ruedasQty: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange bg-white">
                    {RUEDAS_QTY.map(q => <option key={q} value={q}>{q}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo Ruedas</label>
                  <select value={materials.ruedasType} onChange={e => setMaterials({ ...materials, ruedasType: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange bg-white">
                    {RUEDAS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Empaque</label>
                <select value={materials.empaque} onChange={e => setMaterials({ ...materials, empaque: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange bg-white">
                  {EMPAQUE_TYPES.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cant. Guías</label>
                <select value={materials.guias} onChange={e => setMaterials({ ...materials, guias: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange bg-white">
                  {GUIAS_QTY.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Cerradura</label>
                <select value={materials.cerraduraType} onChange={e => setMaterials({ ...materials, cerraduraType: e.target.value })} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange bg-white">
                  {LOCK_TYPES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Observaciones Section */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="bg-brand-blue px-4 py-3 flex items-center gap-2 text-white">
          <FileText size={20} />
          <h3 className="font-semibold text-lg uppercase">Observaciones</h3>
        </div>
        <div className="p-6">
          <textarea
            rows={4}
            value={observaciones}
            onChange={e => setObservaciones(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-brand-orange"
            placeholder="Escriba aquí cualquier detalle adicional, requerimiento especial o nota importante sobre el proyecto..."
          />
        </div>
      </div>
      
      <div className="flex justify-end pb-10">
         <button type="submit" className="flex items-center gap-2 bg-brand-orange hover:bg-brand-darkOrange text-white px-8 py-3 rounded-md font-bold text-lg transition-colors shadow-md">
          <Save size={24} />
          Guardar Proyecto
        </button>
      </div>
    </form>
  );
};
