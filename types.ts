export enum CustomerStatus {
  ACTIVE = 'Ativo',
  INACTIVE = 'Inativo',
  PROSPECT = 'Prospect'
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  status: CustomerStatus;
  notes: string;
  createdAt: string;
}

export interface CustomerStats {
  total: number;
  active: number;
  inactive: number;
  prospect: number;
}

export interface AiAnalysisResult {
  summary: string;
  sentiment: 'Positivo' | 'Neutro' | 'Negativo';
  actionItems: string[];
}