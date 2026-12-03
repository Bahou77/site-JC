import { Injectable } from '@angular/core';
import { BusinessProfile, Invoice, Quote, documentTotal } from './types';

@Injectable({ providedIn: 'root' })
export class PdfService {
  async download(document: Quote | Invoice, profile: BusinessProfile, kind: 'devis' | 'facture'): Promise<void> {
    const { pdf, filename } = await this.build(document, profile, kind);
    pdf.save(filename);
  }

  async dataUri(document: Quote | Invoice, profile: BusinessProfile, kind: 'devis' | 'facture'): Promise<{ data: string; filename: string }> {
    const { pdf, filename } = await this.build(document, profile, kind);
    return { data: String(pdf.output('datauristring')).split(',')[1], filename };
  }

  private async build(document: Quote | Invoice, profile: BusinessProfile, kind: 'devis' | 'facture'): Promise<{ pdf: InstanceType<typeof import('jspdf').default>; filename: string }> {
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
      import('jspdf'),
      import('jspdf-autotable')
    ]);
    const pdf = new jsPDF();
    const client = document.client;
    const subtotal = documentTotal(document.items);
    const vat = profile.vat_rate > 0 ? subtotal * profile.vat_rate / 100 : 0;
    const total = subtotal + vat;

    pdf.setFillColor(22, 60, 70);
    pdf.rect(0, 0, 210, 42, 'F');
    pdf.setTextColor(255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(25);
    pdf.text('JCB', 16, 22);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('ÉLAGAGE · ABATTAGE · MULTISERVICES', 16, 30);
    pdf.setFontSize(20);
    pdf.text(kind.toUpperCase(), 194, 22, { align: 'right' });
    pdf.setFontSize(10);
    pdf.text(document.number, 194, 30, { align: 'right' });

    pdf.setTextColor(24, 51, 58);
    pdf.setFontSize(9);
    pdf.text([
      profile.business_name,
      profile.address,
      `${profile.postal_code} ${profile.city}`,
      `${profile.phone} · ${profile.email}`,
      profile.siret ? `SIRET : ${profile.siret}` : ''
    ].filter(Boolean), 16, 52);

    pdf.setFont('helvetica', 'bold');
    pdf.text(`Émis le : ${this.formatDate(document.issue_date)}`, 194, 52, { align: 'right' });
    const endDate = 'valid_until' in document ? document.valid_until : document.due_date;
    if (endDate) {
      pdf.text(`${kind === 'devis' ? 'Valable jusqu’au' : 'Échéance'} : ${this.formatDate(endDate)}`, 194, 59, { align: 'right' });
    }

    pdf.setFontSize(11);
    pdf.text('DESTINATAIRE', 16, 87);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text([
      client?.name ?? '',
      client?.address ?? '',
      `${client?.postal_code ?? ''} ${client?.city ?? ''}`.trim(),
      client?.email ?? '',
      client?.phone ?? ''
    ].filter(Boolean), 16, 94);

    autoTable(pdf, {
      startY: 125,
      head: [['Désignation', 'Qté', 'Unité', 'Prix unit.', 'Total HT']],
      body: document.items.map((item) => [
        item.description,
        item.quantity.toString(),
        item.unit,
        this.money(item.unit_price),
        this.money(item.quantity * item.unit_price)
      ]),
      theme: 'grid',
      headStyles: { fillColor: [22, 60, 70], textColor: 255 },
      styles: { fontSize: 9, cellPadding: 3 },
      columnStyles: { 1: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' } }
    });

    const finalY = (pdf as InstanceType<typeof jsPDF> & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total HT : ${this.money(subtotal)}`, 194, finalY, { align: 'right' });
    if (profile.vat_rate > 0) {
      pdf.text(`TVA ${profile.vat_rate} % : ${this.money(vat)}`, 194, finalY + 7, { align: 'right' });
    } else if (profile.vat_note) {
      pdf.text(profile.vat_note, 16, finalY);
    }
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text(`TOTAL : ${this.money(total)}`, 194, finalY + (profile.vat_rate > 0 ? 17 : 10), { align: 'right' });

    if (document.notes || profile.payment_terms) {
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      const footerY = finalY + 30;
      const notes = [document.notes, profile.payment_terms, profile.bank_details].filter(Boolean).join('\n\n');
      pdf.text(pdf.splitTextToSize(notes, 178), 16, footerY);
    }

    return { pdf, filename: `${kind}-${document.number}.pdf` };
  }

  private money(value: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value);
  }

  private formatDate(value: string): string {
    return new Intl.DateTimeFormat('fr-FR').format(new Date(`${value}T12:00:00`));
  }
}
