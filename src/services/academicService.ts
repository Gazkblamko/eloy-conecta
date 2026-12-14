import type {
  AcademicStatus,
  Announcement,
  CalendarCategory,
  CalendarEvent,
  DocumentRequest,
  DocumentStatus,
  DocumentType,
  SubjectGrade,
  SupportCategory,
  SupportTicket,
} from '../data/types';
import {
  getAllCalendarEvents,
  getStudentAnnouncements,
  getStudentDocumentRequests,
  getStudentGrades,
  getStudentSupportTickets,
  saveAnnouncement,
  saveDocumentRequest,
  saveSubjectGrade,
  saveSupportTicket,
} from '../storage/db';

export const PASSING_GRADE = 6.0;

export const DOCUMENT_STATUS_FLOW: DocumentStatus[] = [
  'Recebida',
  'Em análise',
  'Disponível para retirada',
  'Concluída',
];

export const CALENDAR_CATEGORY_META: Record<
  CalendarCategory,
  {label: string; dotClass: string; bgClass: string; textClass: string; borderClass: string}
> = {
  letivo: {
    label: 'Dia letivo',
    dotClass: 'bg-[#1769AA] dark:bg-[#5FA8F5]',
    bgClass: 'bg-[#EAF3FC] dark:bg-[#173254]/70',
    textClass: 'text-[#0F294A] dark:text-[#E8EFF8]',
    borderClass: 'border-[#BBD9F7] dark:border-[#294B77]',
  },
  feriado: {
    label: 'Feriado',
    dotClass: 'bg-rose-600 dark:bg-rose-400',
    bgClass: 'bg-rose-50 dark:bg-rose-950/50',
    textClass: 'text-rose-900 dark:text-rose-200',
    borderClass: 'border-rose-200 dark:border-rose-800/70',
  },
  avaliacao: {
    label: 'Avaliação',
    dotClass: 'bg-amber-600 dark:bg-amber-400',
    bgClass: 'bg-amber-50 dark:bg-amber-950/50',
    textClass: 'text-amber-900 dark:text-amber-200',
    borderClass: 'border-amber-200 dark:border-amber-800/70',
  },
  atividade: {
    label: 'Entrega de atividade',
    dotClass: 'bg-teal-600 dark:bg-teal-400',
    bgClass: 'bg-teal-50 dark:bg-teal-950/50',
    textClass: 'text-teal-900 dark:text-teal-200',
    borderClass: 'border-teal-200 dark:border-teal-800/70',
  },
  evento: {
    label: 'Evento escolar',
    dotClass: 'bg-indigo-600 dark:bg-indigo-400',
    bgClass: 'bg-indigo-50 dark:bg-indigo-950/50',
    textClass: 'text-indigo-900 dark:text-indigo-200',
    borderClass: 'border-indigo-200 dark:border-indigo-800/70',
  },
  reuniao: {
    label: 'Reunião',
    dotClass: 'bg-slate-600 dark:bg-slate-400',
    bgClass: 'bg-slate-100 dark:bg-slate-800/70',
    textClass: 'text-slate-800 dark:text-slate-200',
    borderClass: 'border-slate-300 dark:border-slate-700',
  },
  aviso: {
    label: 'Aviso importante',
    dotClass: 'bg-orange-600 dark:bg-orange-400',
    bgClass: 'bg-orange-50 dark:bg-orange-950/50',
    textClass: 'text-orange-900 dark:text-orange-200',
    borderClass: 'border-orange-200 dark:border-orange-800/70',
  },
};

export function calculateSubjectAverage(grade: SubjectGrade): number | null {
  const values = [grade.b1, grade.b2, grade.b3, grade.b4].filter(
    (v): v is number => typeof v === 'number' && !Number.isNaN(v),
  );
  if (values.length === 0) return null;
  const sum = values.reduce((acc, cur) => acc + cur, 0);
  return Number((sum / values.length).toFixed(1));
}

export function getSubjectStatus(grade: SubjectGrade): AcademicStatus {
  const allFourFilled =
    grade.b1 !== null && grade.b2 !== null && grade.b3 !== null && grade.b4 !== null;
  const avg = calculateSubjectAverage(grade);
  if (!allFourFilled || avg === null) {
    return 'Cursando';
  }
  return avg >= PASSING_GRADE ? 'Aprovado' : 'Em recuperação';
}

export function calculateOverallAverage(grades: SubjectGrade[]): number {
  const averages = grades
    .map(calculateSubjectAverage)
    .filter((v): v is number => v !== null);
  if (averages.length === 0) return 0;
  const sum = averages.reduce((acc, cur) => acc + cur, 0);
  return Number((sum / averages.length).toFixed(1));
}

export function maskMatricula(matricula: string): string {
  if (matricula.length <= 7) return matricula;
  return `${matricula.slice(0, 4)}****${matricula.slice(-3)}`;
}

export function formatDateBR(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatDateTimeBR(isoDateTime: string): string {
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return isoDateTime;
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateUniqueProtocol(prefix: 'ELOY' | 'ATD', existingProtocols: string[]): string {
  const year = new Date().getFullYear();
  let candidate = '';
  let attempts = 0;
  do {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    candidate = `${prefix}-${year}-${randomNum}`;
    attempts += 1;
  } while (existingProtocols.includes(candidate) && attempts < 50);
  return candidate;
}

export async function fetchStudentDashboardBundle(studentId: string): Promise<{
  grades: SubjectGrade[];
  events: CalendarEvent[];
  announcements: Announcement[];
  documentRequests: DocumentRequest[];
  supportTickets: SupportTicket[];
}> {
  const [grades, events, announcements, documentRequests, supportTickets] = await Promise.all([
    getStudentGrades(studentId),
    getAllCalendarEvents(),
    getStudentAnnouncements(studentId),
    getStudentDocumentRequests(studentId),
    getStudentSupportTickets(studentId),
  ]);
  return {grades, events, announcements, documentRequests, supportTickets};
}

export async function updateSubjectGradesLocally(
  grade: SubjectGrade,
): Promise<SubjectGrade> {
  await saveSubjectGrade(grade);
  return grade;
}

export async function markAnnouncementAsRead(announcement: Announcement): Promise<Announcement> {
  if (announcement.lido) return announcement;
  const updated: Announcement = {...announcement, lido: true};
  await saveAnnouncement(updated);
  return updated;
}

export async function createDocumentRequest(params: {
  studentId: string;
  nomeAluno: string;
  turma: string;
  tipo: DocumentType;
  observacoes: string;
  existingProtocols: string[];
}): Promise<DocumentRequest> {
  const now = new Date().toISOString();
  const protocolo = generateUniqueProtocol('ELOY', params.existingProtocols);
  const newRequest: DocumentRequest = {
    id: `${params.studentId}_doc_${Date.now()}`,
    studentId: params.studentId,
    protocolo,
    tipo: params.tipo,
    nomeAluno: params.nomeAluno,
    turma: params.turma,
    observacoes: params.observacoes.trim(),
    status: 'Recebida',
    criadoEm: now,
    atualizadoEm: now,
    historicoStatus: [
      {
        status: 'Recebida',
        data: now,
        nota: 'Solicitação registrada localmente no dispositivo (ambiente demonstrativo).',
      },
    ],
  };
  await saveDocumentRequest(newRequest);
  return newRequest;
}

export async function advanceDocumentRequestStatus(
  req: DocumentRequest,
): Promise<DocumentRequest> {
  const idx = DOCUMENT_STATUS_FLOW.indexOf(req.status);
  if (idx === -1 || idx >= DOCUMENT_STATUS_FLOW.length - 1) {
    return req;
  }
  const nextStatus = DOCUMENT_STATUS_FLOW[idx + 1];
  const now = new Date().toISOString();
  const statusNotes: Record<DocumentStatus, string> = {
    Recebida: 'Solicitação recebida no protótipo local.',
    'Em análise': 'Simulação: pedido encaminhado para conferência da secretaria.',
    'Disponível para retirada':
      'Simulação: documento pronto para retirada demonstrativa na secretaria escolar.',
    Concluída: 'Simulação: entrega demonstrativa concluída e protocolada.',
  };

  const updated: DocumentRequest = {
    ...req,
    status: nextStatus,
    atualizadoEm: now,
    historicoStatus: [
      ...req.historicoStatus,
      {
        status: nextStatus,
        data: now,
        nota: statusNotes[nextStatus],
      },
    ],
  };
  await saveDocumentRequest(updated);
  return updated;
}

export async function createSupportTicket(params: {
  studentId: string;
  categoria: SupportCategory;
  assunto: string;
  mensagem: string;
  existingProtocols: string[];
}): Promise<SupportTicket> {
  const now = new Date().toISOString();
  const protocolo = generateUniqueProtocol('ATD', params.existingProtocols);
  const ticket: SupportTicket = {
    id: `${params.studentId}_sup_${Date.now()}`,
    studentId: params.studentId,
    protocolo,
    categoria: params.categoria,
    assunto: params.assunto.trim(),
    mensagem: params.mensagem.trim(),
    status: 'Enviado',
    criadoEm: now,
  };
  await saveSupportTicket(ticket);
  return ticket;
}

export async function simulateSupportReply(ticket: SupportTicket): Promise<SupportTicket> {
  if (ticket.status === 'Respondido') return ticket;
  const now = new Date().toISOString();
  const updated: SupportTicket = {
    ...ticket,
    status: 'Respondido',
    respostaSimulada: {
      autor: 'Secretaria Escolar — Simulação Local',
      data: now,
      texto: `Recebemos seu atendimento "${ticket.assunto}" (protocolo ${ticket.protocolo}). Esta é uma resposta demonstrativa gerada localmente para apresentação do fluxo do aplicativo.`,
    },
  };
  await saveSupportTicket(updated);
  return updated;
}
