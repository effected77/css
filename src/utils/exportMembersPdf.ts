import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MemberSocials, normalizeSocialUrl } from '@/utils/memberSocials';

export interface ExportableMember {
  id: number;
  name: string;
  email?: string;
  position?: string;
  postion?: string;
  notes?: string;
  socials?: MemberSocials;
}

function formatAdditionalInfo(member: ExportableMember): string {
  const sections: string[] = [];

  const trimmedNotes = typeof member.notes === 'string' ? member.notes.trim() : '';
  if (trimmedNotes) {
    sections.push(trimmedNotes);
  }

  const socialEntries: Array<[string, string | undefined]> = [
    ['facebook', member.socials?.facebook],
    ['instagram', member.socials?.instagram],
    ['twitter', member.socials?.twitter],
    ['linkedin', member.socials?.linkedin],
  ];

  const socialLines: string[] = [];
  for (const [label, rawUrl] of socialEntries) {
    const url = normalizeSocialUrl(rawUrl);
    if (url) {
      socialLines.push(`${label}: ${url}`);
    }
  }

  if (socialLines.length > 0) {
    sections.push(socialLines.join('\n'));
  }

  return sections.length > 0 ? sections.join('\n\n') : '—';
}

export function exportMembersToPdf(members: ExportableMember[]): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4',
  });

  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const exportedAt = now.toLocaleString('en-GB', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  doc.setFontSize(16);
  doc.setTextColor(14, 30, 46);
  doc.text('CSSC Members Export', 40, 40);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Exported on ${exportedAt}  •  Total members: ${members.length}`, 40, 58);

  const rows = members.map((member, index) => [
    String(index + 1),
    member.name || '—',
    member.email?.trim() || '—',
    (member.position || member.postion || 'CSS Member').trim(),
    formatAdditionalInfo(member),
  ]);

  autoTable(doc, {
    startY: 74,
    head: [['#', 'Name', 'E-mail', 'Current Role', 'Additional Info']],
    body: rows,
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 6,
      valign: 'top',
      overflow: 'linebreak',
      textColor: [30, 41, 59],
    },
    headStyles: {
      fillColor: [14, 116, 144],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 28, halign: 'center' },
      1: { cellWidth: 130, fontStyle: 'bold' },
      2: { cellWidth: 165 },
      3: { cellWidth: 145 },
      4: { cellWidth: 'auto' },
    },
    margin: { left: 40, right: 40, bottom: 36 },
  });

  doc.save(`cssc-members-${today}.pdf`);
}
