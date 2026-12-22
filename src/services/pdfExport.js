import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { summarizeExpenses } from '../utils/budgetCalc';
import { formatRange, formatDayLabel } from '../utils/dateHelpers';
import { fetchRates } from './currency';

const money = (n, cur) => `${cur} ${Math.round(Number(n) || 0).toLocaleString('id-ID')}`;

export async function exportTripPdf({ trip, days, activitiesOfDay, expenses, checklist, wishlist }) {
  const rates = await fetchRates();
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = 20;

  const ensureSpace = (needed = 20) => {
    if (y + needed > pageHeight - 15) {
      doc.addPage();
      y = 20;
    }
  };

  const heading = (text) => {
    ensureSpace(24);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(17);
    doc.text(text, 14, y);
    y += 4;
  };

  const paragraph = (text) => {
    ensureSpace(10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(90);
    doc.text(text, 14, y);
    y += 6;
  };

  const table = (head, body) => {
    autoTable(doc, {
      startY: y,
      head: [head],
      body,
      theme: 'striped',
      headStyles: { fillColor: [198, 242, 74], textColor: 17, fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 2.5 },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 8;
  };

  // Header dokumen
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(17);
  doc.text(trip.destination, 14, y);
  y += 8;
  paragraph(
    `${formatRange(trip.start_date, trip.end_date)}  |  ${trip.trip_type === 'international' ? 'Luar negeri' : 'Domestik'}`
  );
  if (trip.budget_total) paragraph(`Estimasi anggaran: ${money(trip.budget_total, trip.currency)}`);
  y += 4;

  // Itinerary
  heading('Itinerary');
  if (days.length === 0) paragraph('Belum ada hari yang dijadwalkan.');
  days.forEach((day) => {
    const acts = activitiesOfDay(day.id);
    heading(`Hari ${day.day_no}, ${formatDayLabel(day.date)}`);
    if (acts.length === 0) {
      paragraph('Belum ada aktivitas.');
      y += 4;
      return;
    }
    table(
      ['Waktu', 'Aktivitas', 'Lokasi', 'Catatan'],
      acts.map((a) => [
        `${a.start_time || '-'}${a.end_time ? ' - ' + a.end_time : ''}`,
        a.title,
        a.location || '-',
        a.notes || '-',
      ])
    );
  });

  // Anggaran
  heading('Anggaran');
  const summary = summarizeExpenses(expenses, trip, rates);
  paragraph(`Total pengeluaran: ${money(summary.total, trip.currency)}`);
  if (summary.budget > 0) {
    paragraph(
      `${summary.overBudget ? 'Melebihi anggaran' : 'Sisa anggaran'}: ${money(Math.abs(summary.remaining), trip.currency)}`
    );
  }
  table(
    ['Kategori', `Jumlah (${trip.currency})`],
    summary.byCategory.map((c) => [c.label, money(c.amount, trip.currency)])
  );
  if (expenses.length > 0) {
    const sorted = [...expenses].sort((a, b) => (b.spent_on || '').localeCompare(a.spent_on || ''));
    table(
      ['Tanggal', 'Kategori', 'Keterangan', 'Jumlah'],
      sorted.map((e) => [
        e.spent_on || '-',
        summary.byCategory.find((c) => c.key === e.category)?.label || e.category,
        e.description || '-',
        money(e.amount, e.currency),
      ])
    );
  }
  if (summary.unconverted > 0) {
    paragraph(`${summary.unconverted} pengeluaran tidak punya kurs dan tidak dihitung ke total.`);
  }

  // Checklist
  heading('Checklist');
  if (checklist.length === 0) paragraph('Belum ada item.');
  else
    table(
      ['Status', 'Item', 'Kategori'],
      checklist.map((c) => [c.is_done ? 'Sudah' : 'Belum', c.title, c.category || '-'])
    );

  // Wishlist
  heading('Wishlist');
  if (wishlist.length === 0) paragraph('Belum ada tempat.');
  else
    table(
      ['Status', 'Tempat', 'Tipe', 'Link'],
      wishlist.map((w) => [w.is_done ? 'Dijadwalkan' : 'Belum', w.name, w.type || '-', w.link || '-'])
    );

  // Nomor halaman
  const total = doc.internal.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(140);
    doc.text(`Trip Planner  |  Halaman ${i} dari ${total}`, 14, pageHeight - 8);
  }

  const safeName = trip.destination.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
  doc.save(`trip-${safeName || 'itinerary'}.pdf`);
}
