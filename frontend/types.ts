export type Role = 'COMERCIAL' | 'TECNICO' | 'ADMIN' | 'DIRECCION';

export type ProjectStatus = 'PENDIENTE' | 'EN PROCESO' | 'TERMINADO' | 'ENTREGADO';

export interface User {
  name: string;
  role: Role;
  title: string;
}

export interface Client {
  name: string;
  document: string;
  phone: string;
}

export interface ProductSpecs {
  productType: string;
  system: string;
  width: number;
  height: number;
  glassType: string;
  glassColor: string;
  glassThickness: string;
  glassWidth: number;
  glassHeight: number;
}

export interface Materials {
  sillar: string;
  cabezal: string;
  jambas: string;
  enganches: string; // Enganches (x2)
  traslapes: string; // Traslapes (x2)
  ruedasQty: string;
  ruedasType: string;
  empaque: string;
  guias: string;
  cerraduraType: string;
  accesorios: string; // For Cabinas
}

export interface Project {
  id: string;
  client: Client;
  specs: ProductSpecs;
  materials: Materials;
  status: ProjectStatus;
  startDate: string;
  fabricationDate?: string;
  endDate?: string;
  deliveredDate?: string;
  technician?: string;
  observaciones?: string;
}

export type ViewState = 'dashboard' | 'new' | 'pending' | 'process' | 'completed';
