export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected';
export type InvoiceStatus = 'draft' | 'issued' | 'paid' | 'overdue' | 'cancelled';
export type LeadStatus = 'new' | 'contacted' | 'converted' | 'archived';

export interface Client {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  postal_code: string | null;
  city: string | null;
  notes: string | null;
  created_at: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  description: string | null;
  unit: string;
  unit_price: number;
  active: boolean;
}

export interface Lead {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  city: string | null;
  service: string | null;
  details: string;
  status: LeadStatus;
  created_at: string;
}

export interface DocumentItem {
  id?: string;
  description: string;
  quantity: number;
  unit_price: number;
  unit: string;
}

export interface Quote {
  id: string;
  number: string;
  client_id: string;
  client?: Client;
  status: QuoteStatus;
  issue_date: string;
  valid_until: string | null;
  notes: string | null;
  items: DocumentItem[];
  created_at: string;
}

export interface Invoice {
  id: string;
  number: string;
  client_id: string;
  quote_id: string | null;
  client?: Client;
  status: InvoiceStatus;
  issue_date: string;
  due_date: string | null;
  paid_at: string | null;
  notes: string | null;
  items: DocumentItem[];
  created_at: string;
}

export interface BusinessProfile {
  id: number;
  business_name: string;
  address: string;
  postal_code: string;
  city: string;
  phone: string;
  email: string;
  siret: string | null;
  vat_number: string | null;
  vat_rate: number;
  vat_note: string | null;
  payment_terms: string | null;
  bank_details: string | null;
}

export const documentTotal = (items: DocumentItem[]): number =>
  items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
