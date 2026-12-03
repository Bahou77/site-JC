import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminService } from './admin.service';
import { PdfService } from './pdf.service';
import {
  BusinessProfile,
  CatalogItem,
  Client,
  DocumentItem,
  Invoice,
  InvoiceStatus,
  Lead,
  Quote,
  QuoteStatus,
  documentTotal
} from './types';

type AdminTab = 'dashboard' | 'leads' | 'clients' | 'catalog' | 'quotes' | 'invoices' | 'settings';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class=\"admin-shell\">
      <aside class=\"admin-sidebar\">
        <a class=\"admin-logo\" routerLink=\"/\">JCB <small>Admin</small></a>
        <nav aria-label=\"Back-office\">
          @for (item of tabs; track item.id) {
            <button type=\"button\" [class.active]=\"tab === item.id\" (click)=\"setTab(item.id)\">{{ item.label }}</button>
          }
        </nav>
        <button class=\"admin-signout\" type=\"button\" (click)=\"logout()\">Déconnexion</button>
      </aside>

      <main class=\"admin-main\">
        <header class=\"admin-titlebar\">
          <div><p class=\"admin-kicker\">Gestion JCB</p><h1>{{ currentTitle }}</h1></div>
          <button class=\"admin-refresh\" type=\"button\" (click)=\"load()\">Actualiser</button>
        </header>

        @if (error) { <p class=\"admin-error\" role=\"alert\">{{ error }}</p> }
        @if (loading) { <p class=\"admin-loading\">Chargement…</p> }

        @if (tab === 'dashboard') {
          <section class=\"admin-stats\">
            <article><small>Demandes à traiter</small><strong>{{ newLeads }}</strong></article>
            <article><small>Devis ouverts</small><strong>{{ openQuotes }}</strong></article>
            <article><small>Factures à encaisser</small><strong>{{ money(admin.invoiceOpenTotal(invoices)) }}</strong></article>
            <article><small>Chiffre payé</small><strong>{{ money(paidTotal) }}</strong></article>
          </section>
          <section class=\"admin-card admin-two-col\">
            <div>
              <h2>Dernières demandes</h2>
              @for (lead of leads.slice(0, 5); track lead.id) {
                <button class=\"admin-list-row\" type=\"button\" (click)=\"setTab('leads')\"><span>{{ lead.name }}<small>{{ lead.city || 'Commune non renseignée' }} · {{ lead.service || 'Projet' }}</small></span><b class=\"admin-status\" [class]=\"'status-' + lead.status\">{{ lead.status }}</b></button>
              } @empty { <p class=\"admin-empty\">Aucune demande pour le moment.</p> }
            </div>
            <div>
              <h2>Factures à surveiller</h2>
              @for (invoice of invoices.filter(isOpen).slice(0, 5); track invoice.id) {
                <button class=\"admin-list-row\" type=\"button\" (click)=\"setTab('invoices')\"><span>{{ invoice.number }}<small>{{ invoice.client?.name }}</small></span><b>{{ money(total(invoice)) }}</b></button>
              } @empty { <p class=\"admin-empty\">Aucune facture en attente.</p> }
            </div>
          </section>
        }

        @if (tab === 'leads') {
          <section class=\"admin-card admin-table-wrap\">
            <h2>Demandes du site</h2>
            <table class=\"admin-table\"><thead><tr><th>Date</th><th>Contact</th><th>Projet</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                @for (lead of leads; track lead.id) {
                  <tr><td>{{ date(lead.created_at) }}</td><td><strong>{{ lead.name }}</strong><small>{{ lead.phone }} {{ lead.email }}</small></td><td>{{ lead.service || 'Projet' }}<small>{{ lead.details }}</small></td><td><select [(ngModel)]=\"lead.status\" (change)=\"updateLead(lead)\"><option value=\"new\">Nouvelle</option><option value=\"contacted\">Contacté</option><option value=\"converted\">Convertie</option><option value=\"archived\">Archivée</option></select></td><td><button class=\"admin-link\" type=\"button\" (click)=\"convertLead(lead)\">Créer client</button></td></tr>
                }
              </tbody>
            </table>
            @if (!leads.length) { <p class=\"admin-empty\">Les demandes Netlify apparaîtront ici après configuration de l’intégration.</p> }
          </section>
        }

        @if (tab === 'clients') {
          <section class=\"admin-editor admin-card\">
            <h2>{{ clientDraft.id ? 'Modifier le client' : 'Nouveau client' }}</h2>
            <div class=\"admin-grid\"><label>Nom / société<input [(ngModel)]=\"clientDraft.name\" required></label><label>Téléphone<input type=\"tel\" [(ngModel)]=\"clientDraft.phone\"></label><label>Email<input type=\"email\" [(ngModel)]=\"clientDraft.email\"></label><label>Adresse<input [(ngModel)]=\"clientDraft.address\"></label><label>Code postal<input [(ngModel)]=\"clientDraft.postal_code\"></label><label>Ville<input [(ngModel)]=\"clientDraft.city\"></label><label class=\"span-2\">Notes<textarea rows=\"3\" [(ngModel)]=\"clientDraft.notes\"></textarea></label></div>
            <button class=\"admin-primary\" type=\"button\" (click)=\"saveClient()\">Enregistrer le client</button>
            @if (clientDraft.id) { <button class=\"admin-secondary\" type=\"button\" (click)=\"resetClient()\">Annuler</button> }
          </section>
          <section class=\"admin-card admin-table-wrap\"><h2>Clients</h2><table class=\"admin-table\"><thead><tr><th>Client</th><th>Contact</th><th>Adresse</th><th></th></tr></thead><tbody>@for (client of clients; track client.id) {<tr><td><strong>{{ client.name }}</strong></td><td>{{ client.phone }}<small>{{ client.email }}</small></td><td>{{ client.postal_code }} {{ client.city }}</td><td><button class=\"admin-link\" type=\"button\" (click)=\"editClient(client)\">Modifier</button></td></tr>}</tbody></table></section>
        }

        @if (tab === 'catalog') {
          <section class=\"admin-editor admin-card\"><h2>Prestation</h2><div class=\"admin-grid\"><label class=\"span-2\">Désignation<input [(ngModel)]=\"catalogDraft.name\"></label><label>Description<input [(ngModel)]=\"catalogDraft.description\"></label><label>Unité<input [(ngModel)]=\"catalogDraft.unit\"></label><label>Prix unitaire HT<input type=\"number\" min=\"0\" step=\"0.01\" [(ngModel)]=\"catalogDraft.unit_price\"></label><label class=\"admin-check\"><input type=\"checkbox\" [(ngModel)]=\"catalogDraft.active\"> Active</label></div><button class=\"admin-primary\" type=\"button\" (click)=\"saveCatalogItem()\">Enregistrer</button></section>
          <section class=\"admin-card\"><h2>Catalogue</h2><div class=\"admin-catalog\">@for (item of catalog; track item.id) {<button type=\"button\" (click)=\"catalogDraft = clone(item)\"><span>{{ item.name }}<small>{{ item.description }}</small></span><strong>{{ money(item.unit_price) }} / {{ item.unit }}</strong></button>}</div></section>
        }

        @if (tab === 'quotes' || tab === 'invoices') {
          <section class=\"admin-editor admin-card\">
            <h2>Nouveau {{ tab === 'quotes' ? 'devis' : 'brouillon de facture' }}</h2>
            <div class=\"admin-grid\"><label>Client<select [(ngModel)]=\"draft.client_id\"><option value=\"\">Choisir…</option>@for (client of clients; track client.id) {<option [value]=\"client.id\">{{ client.name }}</option>}</select></label><label>Date d’émission<input type=\"date\" [(ngModel)]=\"draft.issue_date\"></label><label>Échéance / validité<input type=\"date\" [(ngModel)]=\"draft.end_date\"></label><label>Notes<textarea rows=\"2\" [(ngModel)]=\"draft.notes\"></textarea></label></div>
            <div class=\"admin-items\">@for (item of draft.items; track $index) {<div class=\"admin-item\"><select [(ngModel)]=\"item.description\" (ngModelChange)=\"pickCatalogItem(item, $event)\"><option value=\"\">Prestation manuelle</option>@for (catalogItem of catalog; track catalogItem.id) {<option [value]=\"catalogItem.name\">{{ catalogItem.name }}</option>}</select><input type=\"number\" min=\"0\" step=\"0.1\" aria-label=\"Quantité\" [(ngModel)]=\"item.quantity\"><input [(ngModel)]=\"item.unit\" aria-label=\"Unité\"><input type=\"number\" min=\"0\" step=\"0.01\" aria-label=\"Prix unitaire\" [(ngModel)]=\"item.unit_price\"><strong>{{ money(item.quantity * item.unit_price) }}</strong><button type=\"button\" aria-label=\"Supprimer\" (click)=\"removeItem($index)\">×</button></div>}</div>
            <div class=\"admin-actions\"><button class=\"admin-secondary\" type=\"button\" (click)=\"addItem()\">+ Ajouter une ligne</button><strong>Total HT : {{ money(total(draft)) }}</strong><button class=\"admin-primary\" type=\"button\" (click)=\"saveDocument()\">Enregistrer</button></div>
          </section>
          <section class=\"admin-card admin-table-wrap\"><h2>{{ tab === 'quotes' ? 'Devis' : 'Factures' }}</h2>
            @if (tab === 'quotes') {
              <table class=\"admin-table\"><thead><tr><th>Numéro</th><th>Client</th><th>Total HT</th><th>Statut</th><th>Actions</th></tr></thead><tbody>@for (quote of quotes; track quote.id) {<tr><td><strong>{{ quote.number }}</strong><small>{{ date(quote.issue_date) }}</small></td><td>{{ quote.client?.name }}</td><td>{{ money(total(quote)) }}</td><td><select [(ngModel)]=\"quote.status\" (change)=\"updateQuote(quote)\">@for (status of quoteStatuses; track status.value) {<option [value]=\"status.value\">{{ status.label }}</option>}</select></td><td><button class=\"admin-link\" type=\"button\" (click)=\"downloadQuote(quote)\">PDF</button><button class=\"admin-link\" type=\"button\" [disabled]=\"!quote.client?.email\" (click)=\"emailQuote(quote)\">Envoyer</button><button class=\"admin-link\" type=\"button\" (click)=\"convertQuote(quote)\">→ Facture</button></td></tr>}</tbody></table>
            } @else {
              <button class=\"admin-secondary admin-export\" type=\"button\" (click)=\"exportInvoices()\">Exporter CSV</button>
              <table class=\"admin-table\"><thead><tr><th>Numéro</th><th>Client</th><th>Total HT</th><th>Statut</th><th>Actions</th></tr></thead><tbody>@for (invoice of invoices; track invoice.id) {<tr><td><strong>{{ invoice.number }}</strong><small>{{ date(invoice.issue_date) }}</small></td><td>{{ invoice.client?.name }}</td><td>{{ money(total(invoice)) }}</td><td><select [(ngModel)]=\"invoice.status\" (change)=\"updateInvoice(invoice)\">@for (status of invoiceStatuses; track status.value) {<option [value]=\"status.value\">{{ status.label }}</option>}</select></td><td><button class=\"admin-link\" type=\"button\" (click)=\"downloadInvoice(invoice)\">PDF</button><button class=\"admin-link\" type=\"button\" [disabled]=\"!invoice.client?.email\" (click)=\"emailInvoice(invoice)\">Envoyer</button>@if (invoice.status !== 'paid') {<button class=\"admin-link\" type=\"button\" (click)=\"markPaid(invoice)\">Marquer payée</button>}</td></tr>}</tbody></table>
            }
          </section>
        }

        @if (tab === 'settings' && profile) {
          <section class=\"admin-editor admin-card\"><h2>Entreprise et facturation</h2><div class=\"admin-grid\"><label class=\"span-2\">Raison sociale<input [(ngModel)]=\"profile.business_name\"></label><label>Adresse<input [(ngModel)]=\"profile.address\"></label><label>Code postal<input [(ngModel)]=\"profile.postal_code\"></label><label>Ville<input [(ngModel)]=\"profile.city\"></label><label>Téléphone<input [(ngModel)]=\"profile.phone\"></label><label>Email<input [(ngModel)]=\"profile.email\"></label><label>SIRET<input [(ngModel)]=\"profile.siret\"></label><label>N° TVA<input [(ngModel)]=\"profile.vat_number\"></label><label>Taux de TVA (%)<input type=\"number\" min=\"0\" step=\"0.1\" [(ngModel)]=\"profile.vat_rate\"></label><label>Mention TVA<input [(ngModel)]=\"profile.vat_note\"></label><label class=\"span-2\">Conditions de règlement<textarea rows=\"3\" [(ngModel)]=\"profile.payment_terms\"></textarea></label><label class=\"span-2\">Coordonnées bancaires<textarea rows=\"3\" [(ngModel)]=\"profile.bank_details\"></textarea></label></div><button class=\"admin-primary\" type=\"button\" (click)=\"saveProfile()\">Enregistrer les paramètres</button></section>
        }
      </main>
    </div>
  `
})
export class AdminComponent implements OnInit {
  readonly tabs: { id: AdminTab; label: string }[] = [
    { id: 'dashboard', label: 'Tableau de bord' }, { id: 'leads', label: 'Demandes' },
    { id: 'clients', label: 'Clients' }, { id: 'catalog', label: 'Prestations' },
    { id: 'quotes', label: 'Devis' }, { id: 'invoices', label: 'Factures' },
    { id: 'settings', label: 'Paramètres' }
  ];
  readonly quoteStatuses: { value: QuoteStatus; label: string }[] = [
    { value: 'draft', label: 'Brouillon' }, { value: 'sent', label: 'Envoyé' },
    { value: 'accepted', label: 'Accepté' }, { value: 'rejected', label: 'Refusé' }
  ];
  readonly invoiceStatuses: { value: InvoiceStatus; label: string }[] = [
    { value: 'draft', label: 'Brouillon' }, { value: 'issued', label: 'Émise' },
    { value: 'paid', label: 'Payée' }, { value: 'overdue', label: 'En retard' },
    { value: 'cancelled', label: 'Annulée' }
  ];
  tab: AdminTab = 'dashboard';
  loading = false;
  error = '';
  leads: Lead[] = [];
  clients: Client[] = [];
  catalog: CatalogItem[] = [];
  quotes: Quote[] = [];
  invoices: Invoice[] = [];
  profile: BusinessProfile | null = null;
  clientDraft = this.emptyClient();
  catalogDraft = this.emptyCatalogItem();
  draft = this.emptyDocumentDraft();

  constructor(readonly admin: AdminService, private readonly pdf: PdfService, private readonly router: Router) {}

  ngOnInit(): void { void this.load(); }
  get currentTitle(): string { return this.tabs.find((item) => item.id === this.tab)?.label ?? ''; }
  get newLeads(): number { return this.leads.filter((lead) => lead.status === 'new').length; }
  get openQuotes(): number { return this.quotes.filter((quote) => ['draft', 'sent'].includes(quote.status)).length; }
  get paidTotal(): number { return this.invoices.filter((invoice) => invoice.status === 'paid').reduce((sum, invoice) => sum + documentTotal(invoice.items), 0); }
  isOpen = (invoice: Invoice): boolean => ['draft', 'issued', 'overdue'].includes(invoice.status);
  clone = <T>(value: T): T => structuredClone(value);
  money = (value: number): string => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value);
  total = (value: { items: DocumentItem[] }): number => documentTotal(value.items);
  date(value: string): string { return value ? new Intl.DateTimeFormat('fr-FR').format(new Date(value.length === 10 ? `${value}T12:00:00` : value)) : ''; }

  async load(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      [this.leads, this.clients, this.catalog, this.quotes, this.invoices, this.profile] = await Promise.all([
        this.admin.listLeads(), this.admin.listClients(), this.admin.listCatalog(),
        this.admin.listQuotes(), this.admin.listInvoices(), this.admin.profile()
      ]);
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Impossible de charger les données.';
    } finally {
      this.loading = false;
    }
  }

  setTab(tab: AdminTab): void { this.tab = tab; this.error = ''; this.draft = this.emptyDocumentDraft(); }
  emptyClient(): Client { return { id: '', name: '', email: '', phone: '', address: '', postal_code: '', city: '', notes: '', created_at: '' }; }
  emptyCatalogItem(): CatalogItem { return { id: '', name: '', description: '', unit: 'forfait', unit_price: 0, active: true }; }
  emptyDocumentDraft(): { client_id: string; issue_date: string; end_date: string; notes: string; items: DocumentItem[] } {
    return { client_id: '', issue_date: new Date().toISOString().slice(0, 10), end_date: '', notes: '', items: [{ description: '', quantity: 1, unit: 'forfait', unit_price: 0 }] };
  }

  editClient(client: Client): void { this.clientDraft = this.clone(client); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  resetClient(): void { this.clientDraft = this.emptyClient(); }
  async saveClient(): Promise<void> { if (!this.clientDraft.name.trim()) return; await this.run(() => this.admin.save('clients', this.clientDraft)); this.resetClient(); await this.load(); }
  async updateLead(lead: Lead): Promise<void> { await this.run(() => this.admin.save('leads', lead)); }
  async convertLead(lead: Lead): Promise<void> {
    const client = await this.run(() => this.admin.save<Client>('clients', { id: '', name: lead.name, email: lead.email, phone: lead.phone, address: '', postal_code: '', city: lead.city, notes: lead.details, created_at: '' }));
    if (client) {
      lead.status = 'converted';
      await this.updateLead(lead);
      this.clientDraft = client;
      this.setTab('clients');
    }
  }
  async saveCatalogItem(): Promise<void> { if (!this.catalogDraft.name.trim()) return; await this.run(() => this.admin.save('catalog_items', this.catalogDraft)); this.catalogDraft = this.emptyCatalogItem(); await this.load(); }

  addItem(): void { this.draft.items.push({ description: '', quantity: 1, unit: 'forfait', unit_price: 0 }); }
  removeItem(index: number): void { this.draft.items.splice(index, 1); if (!this.draft.items.length) this.addItem(); }
  pickCatalogItem(item: DocumentItem, name: string): void { const catalogItem = this.catalog.find((entry) => entry.name === name); if (catalogItem) { item.description = catalogItem.name; item.unit = catalogItem.unit; item.unit_price = catalogItem.unit_price; } }
  async saveDocument(): Promise<void> {
    if (!this.draft.client_id || !this.draft.items.some((item) => item.description.trim())) return;
    if (this.tab === 'quotes') {
      const number = await this.admin.nextNumber('quote');
      await this.run(() => this.admin.save<Quote>('quotes', { id: '', number, client_id: this.draft.client_id, status: 'draft', issue_date: this.draft.issue_date, valid_until: this.draft.end_date || null, notes: this.draft.notes, items: this.draft.items, created_at: '' }));
    } else {
      const number = await this.admin.nextNumber('invoice');
      await this.run(() => this.admin.save<Invoice>('invoices', { id: '', number, client_id: this.draft.client_id, quote_id: null, status: 'draft', issue_date: this.draft.issue_date, due_date: this.draft.end_date || null, paid_at: null, notes: this.draft.notes, items: this.draft.items, created_at: '' }));
    }
    this.draft = this.emptyDocumentDraft();
    await this.load();
  }

  async updateQuote(quote: Quote): Promise<void> { await this.run(() => this.admin.save('quotes', quote)); }
  async updateInvoice(invoice: Invoice): Promise<void> { await this.run(() => this.admin.save('invoices', invoice)); }
  async convertQuote(quote: Quote): Promise<void> { await this.run(() => this.admin.convertQuoteToInvoice(quote)); quote.status = 'accepted'; await this.updateQuote(quote); await this.load(); this.setTab('invoices'); }
  async markPaid(invoice: Invoice): Promise<void> { invoice.status = 'paid'; invoice.paid_at = new Date().toISOString().slice(0, 10); await this.updateInvoice(invoice); }
  downloadQuote(quote: Quote): void { if (this.profile) void this.pdf.download(quote, this.profile, 'devis'); }
  downloadInvoice(invoice: Invoice): void { if (this.profile) void this.pdf.download(invoice, this.profile, 'facture'); }
  async emailQuote(quote: Quote): Promise<void> {
    if (!this.profile || !quote.client?.email) return;
    const attachment = await this.pdf.dataUri(quote, this.profile, 'devis');
    const sent = await this.run(() => this.admin.sendDocument(quote.client!.email!, 'devis', quote.number, attachment));
    if (sent !== null) { quote.status = 'sent'; await this.updateQuote(quote); }
  }
  async emailInvoice(invoice: Invoice): Promise<void> {
    if (!this.profile || !invoice.client?.email) return;
    const attachment = await this.pdf.dataUri(invoice, this.profile, 'facture');
    const sent = await this.run(() => this.admin.sendDocument(invoice.client!.email!, 'facture', invoice.number, attachment));
    if (sent !== null && invoice.status === 'draft') { invoice.status = 'issued'; await this.updateInvoice(invoice); }
  }
  async saveProfile(): Promise<void> { if (this.profile) await this.run(() => this.admin.save('business_profile', this.profile!)); }

  exportInvoices(): void {
    const rows = [['Numéro', 'Date', 'Client', 'Statut', 'Total HT'], ...this.invoices.map((invoice) => [invoice.number, invoice.issue_date, invoice.client?.name ?? '', invoice.status, documentTotal(invoice.items).toFixed(2)])];
    const csv = rows.map((row) => row.map((cell) => `\"${String(cell).replaceAll('\"', '\"\"')}\"`).join(';')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
    link.download = `factures-jcb-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async logout(): Promise<void> { await this.admin.signOut(); await this.router.navigate(['/admin/connexion']); }

  private async run<T>(operation: () => Promise<T>): Promise<T | null> {
    this.error = '';
    try { return await operation(); } catch (error) {
      this.error = error instanceof Error ? error.message : 'Une erreur est survenue.';
      return null;
    }
  }
}
