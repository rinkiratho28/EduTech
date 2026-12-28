import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BRAND_CONFIG, SUBJECTS } from '../config/syllabus';
import type { StudentProfile, TrackerRecord } from '../types/models';

export interface ProgressSummary {
  total: number;
  completed: number;
  partial: number;
  pending: number;
  overallPercent: number;
  bySubject: {
    subject: string;
    total: number;
    completed: number;
    partial: number;
    pending: number;
    percent: number;
  }[];
}

/**
 * Progress formula: Completed = 1.0, Partial = 0.5, Pending = 0.0
 */
export function computeProgressSummary(records: TrackerRecord[]): ProgressSummary {
  const total = records.length;
  const completed = records.filter((r) => r.status === 'Completed').length;
  const partial = records.filter((r) => r.status === 'Partial').length;
  const pending = records.filter((r) => r.status === 'Pending').length;
  const overallPercent = total > 0 ? Math.round(((completed + partial * 0.5) / total) * 100) : 0;

  const bySubject = SUBJECTS.map((subj) => {
    const subRecords = records.filter((r) => r.subject === subj.id);
    const sTotal = subRecords.length;
    const sCompleted = subRecords.filter((r) => r.status === 'Completed').length;
    const sPartial = subRecords.filter((r) => r.status === 'Partial').length;
    const sPending = subRecords.filter((r) => r.status === 'Pending').length;
    const sPercent =
      sTotal > 0 ? Math.round(((sCompleted + sPartial * 0.5) / sTotal) * 100) : 0;
    return {
      subject: subj.fullTitle,
      total: sTotal,
      completed: sCompleted,
      partial: sPartial,
      pending: sPending,
      percent: sPercent,
    };
  });

  return { total, completed, partial, pending, overallPercent, bySubject };
}

export function downloadProgressPdf(profile: StudentProfile, records: TrackerRecord[]): void {
  const summary = computeProgressSummary(records);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const generatedDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Header band
  doc.setFillColor(30, 64, 175);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`${BRAND_CONFIG.name} — Progress Report`, 14, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${BRAND_CONFIG.author} · Generated on ${generatedDate}`, 14, 22);

  // Student metadata
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Student: ${profile.username}`, 14, 41);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`Class: ${profile.selectedClass}   |   Email: ${profile.email}`, 14, 47);

  // Summary metrics row
  autoTable(doc, {
    startY: 54,
    head: [['Total Tracked', 'Completed', 'Partial', 'Pending', 'Overall Progress']],
    body: [
      [
        String(summary.total),
        String(summary.completed),
        String(summary.partial),
        String(summary.pending),
        `${summary.overallPercent}%`,
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
    styles: { halign: 'center', fontSize: 10 },
  });

  // Subject-wise breakdown
  const afterSummaryY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 76;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Subject-Wise Summary', 14, afterSummaryY + 10);

  autoTable(doc, {
    startY: afterSummaryY + 14,
    head: [['Subject', 'Total', 'Completed', 'Partial', 'Pending', 'Progress']],
    body: summary.bySubject.map((item) => [
      item.subject,
      String(item.total),
      String(item.completed),
      String(item.partial),
      String(item.pending),
      `${item.percent}%`,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [30, 64, 175], textColor: [255, 255, 255] },
    styles: { fontSize: 9.5 },
    columnStyles: {
      1: { halign: 'center' },
      2: { halign: 'center' },
      3: { halign: 'center' },
      4: { halign: 'center' },
      5: { halign: 'center' },
    },
  });

  // Chapter-wise records table
  const afterSubjectsY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 135;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Saved Chapter Records', 14, afterSubjectsY + 10);

  const sortedRecords = [...records].sort((a, b) => {
    const subjCmp = a.subject.localeCompare(b.subject);
    if (subjCmp !== 0) return subjCmp;
    return a.chapter.localeCompare(b.chapter);
  });

  autoTable(doc, {
    startY: afterSubjectsY + 14,
    head: [['Subject', 'Chapter', 'Status']],
    body:
      sortedRecords.length > 0
        ? sortedRecords.map((r) => [r.subject, r.chapter, r.status])
        : [['—', 'No chapter records saved yet.', '—']],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    styles: { fontSize: 9.5 },
    didParseCell(data) {
      if (data.section === 'body' && data.column.index === 2) {
        const val = String(data.cell.raw);
        if (val === 'Completed') data.cell.styles.textColor = [22, 163, 74];
        else if (val === 'Partial') data.cell.styles.textColor = [217, 119, 6];
        else if (val === 'Pending') data.cell.styles.textColor = [220, 38, 38];
      }
    },
  });

  const safeUsername = profile.username.replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileDate = new Date().toISOString().slice(0, 10);
  doc.save(`${BRAND_CONFIG.name}_Progress_${safeUsername}_${fileDate}.pdf`);
}

export function downloadProgressCsv(profile: StudentProfile, records: TrackerRecord[]): void {
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const headers = ['Student Username', 'Class', 'Subject', 'Chapter', 'Status'];
  const sorted = [...records].sort((a, b) => {
    const subjCmp = a.subject.localeCompare(b.subject);
    if (subjCmp !== 0) return subjCmp;
    return a.chapter.localeCompare(b.chapter);
  });

  const rows = sorted.map((r) => [
    escape(profile.username),
    escape(r.className),
    escape(r.subject),
    escape(r.chapter),
    escape(r.status),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeUsername = profile.username.replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileDate = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `${BRAND_CONFIG.name}_Progress_${safeUsername}_${fileDate}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
