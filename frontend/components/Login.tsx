import React, { useState } from 'react';
import { User } from '../types';
import { TECHNICIANS, MANAGEMENT } from '../constants';
import { Lock, User as UserIcon } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const profiles = [
    'Comercial', 
    'Darney - Ejecutivo comercial',
    'Sergio - Dirección',
    'Johan - Dirección',
    'Hector - Dirección',
    ...TECHNICIANS.map(t => `${t} - Técnico`)
  ];
  
  const [selectedProfile, setSelectedProfile] = useState<string>(profiles[0]);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    let rawName = selectedProfile;
    let title = 'Comercial';
    
    if (selectedProfile.includes(' - ')) {
      [rawName, title] = selectedProfile.split(' - ');
    }

    let role: User['role'] = 'TECNICO';
    let expectedPassword = 'tecnico';

    if (rawName === 'Comercial') {
      role = 'COMERCIAL';
      expectedPassword = '123';
    } else if (rawName === 'Sergio') {
      role = 'ADMIN';
      expectedPassword = 'admin';
    } else if (rawName === 'Darney') {
      role = 'ADMIN';
      expectedPassword = 'Admin';
    } else if (MANAGEMENT.includes(rawName)) {
      role = 'DIRECCION';
      expectedPassword = 'direccion';
    }

    if (password === expectedPassword) {
      onLogin({ name: rawName, role, title });
    } else {
      setError('Contraseña incorrecta');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-2xl p-8 border-t-4 border-brand-orange">
        
        <div className="flex flex-col items-center justify-center mb-8">
          <BrandLogo className="w-28 h-28 mb-4" />
          <h1 
            className="font-extrabold text-3xl tracking-tight text-brand-blue leading-none italic text-center" 
            style={{ textShadow: '1px 1px 0px white' }}
          >
            MUNDIAL DE VENTANAS
          </h1>
          <p className="text-gray-500 mt-2 font-medium">Sistema de Gestión de Proyectos</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Perfil de Usuario</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <UserIcon className="h-5 w-5 text-gray-400" />
              </div>
              <select
                value={selectedProfile}
                onChange={(e) => setSelectedProfile(e.target.value)}
                className="pl-10 w-full rounded-md border border-gray-300 py-3 focus:ring-2 focus:ring-brand-orange focus:border-brand-orange bg-gray-50 font-medium"
              >
                {profiles.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Contraseña</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 w-full rounded-md border border-gray-300 py-3 focus:ring-2 focus:ring-brand-orange focus:border-brand-orange bg-gray-50"
                placeholder="Ingrese su contraseña"
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm text-center font-bold bg-red-50 py-2 rounded">{error}</p>}

          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-md text-base font-bold text-white bg-brand-orange hover:bg-brand-darkOrange focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-orange transition-colors"
          >
            Ingresar al Sistema
          </button>
        </form>
      </div>
    </div>
  );
};
