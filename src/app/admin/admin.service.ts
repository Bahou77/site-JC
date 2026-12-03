import { Injectable } from '@angular/core';
import { createClient, Session, SupabaseClient } from '@supabase/supabase-js';
import { CatalogItem, Client, Invoice, Lead, Quote, BusinessProfile, documentTotal } from './types';

declare global {
  interface Window {
    __JCB_CONFIG__?: {
      supabaseUrl: string;
      supabaseAnonKey: string;
    };
  }
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly client: SupabaseClient | null;
  readonly configured: boolean;

  constructor() {
    const config = window.__JCB_CONFIG__;
    this.configured = Boolean(config?.supabaseUrl && config?.supabaseAnonKey);
    this.client = this.configured
      ? createClient(config!.supabaseUrl, config!.supabaseAnonKey)
      : null;
  }

  private db(): SupabaseClient {
    if (!this.client) {
      throw new Error('Supabase n’est pas encore configuré.');
    }
    return this.client;
  }

  async getSession(): Promise<Session | null> {
    if (!this.client) {
      return null;
    }
    const { data, error } = await this.client.auth.getSession();
    if (error) {
      throw error;
    }
    return data.session;
  }

  async signIn(email: string, password: string): Promise<void> {
    const { error } = await this.db().auth.signInWithPassword({ email, password });
    if (error) {
      throw error;
    }
  }

  async signOut(): Promise<void> {
    if (this.client) {
      const { error } = await this.client.auth.signOut();
      if (error) {
        throw error;
      }
    }
  }

  async list<T>(table: string, order = 'created_at'): Promise<T[]> {
    const { data, error } = await this.db().from(table).select('*').order(order, { ascending: false });
    if (error) {
      throw error;
    }
    return (data ?? []) as T[];
  }

  async save<T extends { id?: string | number }>(table: string, value: T): Promise<T> {
    const payload = { ...value };
    if (!payload.id) {
      delete payload.id;
    }
    if ('created_at' in payload && !payload.created_at) {
      delete payload.created_at;
    }
    const { data, error } = await this.db().from(table).upsert(payload).select().single();
    if (error) {
      throw error;
    }
    return data as T;
  }

  async remove(table: string, id: string): Promise<void> {
    const { error } = await this.db().from(table).delete().eq('id', id);
    if (error) {
      throw error;
    }
  }

  listClients(): Promise<Client[]> {
    return this.list<Client>('clients');
  }

  listCatalog(): Promise<CatalogItem[]> {
    return this.list<CatalogItem>('catalog_items', 'name');
  }

  listLeads(): Promise<Lead[]> {
    return this.list<Lead>('leads');
  }

  async listQuotes(): Promise<Quote[]> {
    const { data, error } = await this.db()
      .from('quotes')
      .select('*, client:clients(*)')
      .order('created_at', { ascending: false });
    if (error) {
      throw error;
    }
    return (data ?? []) as Quote[];
  }

  async listInvoices(): Promise<Invoice[]> {
    const { data, error } = await this.db()
      .from('invoices')
      .select('*, client:clients(*)')
      .order('created_at', { ascending: false });
    if (error) {
      throw error;
    }
    return (data ?? []) as Invoice[];
  }

  async nextNumber(kind: 'quote' | 'invoice'): Promise<string> {
    const { data, error } = await this.db().rpc('next_document_number', { document_kind: kind });
    if (error) {
      throw error;
    }
    return String(data);
  }

  async convertQuoteToInvoice(quote: Quote): Promise<Invoice> {
    const number = await this.nextNumber('invoice');
    return this.save<Invoice>('invoices', {
      id: '',
      number,
      client_id: quote.client_id,
      quote_id: quote.id,
      status: 'draft',
      issue_date: new Date().toISOString().slice(0, 10),
      due_date: null,
      paid_at: null,
      notes: quote.notes,
      items: quote.items,
      created_at: ''
    });
  }

  async sendDocument(recipient: string, kind: 'devis' | 'facture', number: string, attachment: { data: string; filename: string }): Promise<void> {
    const session = await this.getSession();
    if (!session) {
      throw new Error('Session expirée. Reconnectez-vous.');
    }
    const response = await fetch('/.netlify/functions/send-document', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ recipient, kind, number, ...attachment })
    });
    if (!response.ok) {
      const body = await response.text();
      throw new Error(body || 'Impossible d’envoyer le document par email.');
    }
  }

  async profile(): Promise<BusinessProfile> {
    const { data, error } = await this.db().from('business_profile').select('*').eq('id', 1).single();
    if (error) {
      throw error;
    }
    return data as BusinessProfile;
  }

  invoiceOpenTotal(invoices: Invoice[]): number {
    return invoices
      .filter((invoice) => invoice.status !== 'paid' && invoice.status !== 'cancelled')
      .reduce((sum, invoice) => sum + documentTotal(invoice.items), 0);
  }
}
