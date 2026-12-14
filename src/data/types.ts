export type AcademicStatus = 'Aprovado' | 'Em recuperação' | 'Cursando';

export type CalendarCategory =
  | 'letivo'
  | 'feriado'
  | 'avaliacao'
  | 'atividade'
  | 'evento'
  | 'reuniao'
  | 'aviso';

export type AnnouncementCategory =
  | 'Comunicado'
  | 'Calendário'
  | 'Avaliações'
  | 'Reunião'
  | 'Atividades';

export type DocumentType =
  | 'Declaração de matrícula'
  | 'Histórico escolar'
  | 'Declaração de frequência'
  | 'Declaração de conclusão'
  | 'Outros documentos';

export type DocumentStatus =
  | 'Recebida'
  | 'Em análise'
  | 'Disponível para retirada'
  | 'Concluída';

export type SupportCategory =
  | 'Dúvidas acadêmicas'
  | 'Documentação'
  | 'Secretaria'
  | 'Calendário escolar'
  | 'Outros assuntos';

export type SupportStatus = 'Enviado' | 'Em atendimento' | 'Respondido';

export interface StudentProfile {
  id: string;
  matricula: string;
  nomeCompleto: string;
  dataNascimento: string; // YYYY-MM-DD
  turma: string;
  anoEscolar: string;
  turno: string;
  avatarId: string;
  frequencia: number;
  senhaHash: string | null;
  primeiroAcessoConcluido: boolean;
  isDemoPrincipal?: boolean;
  isContaTestePrimeiroAcesso?: boolean;
  emailDemonstrativo?: string;
}

export interface SubjectGrade {
  id: string;
  studentId: string;
  ordem: number;
  nome: string;
  codigo: string;
  professor: string;
  cargaHoraria: number;
  b1: number | null;
  b2: number | null;
  b3: number | null;
  b4: number | null;
  faltas: number;
  observacao: string;
}

export interface CalendarEvent {
  id: string;
  titulo: string;
  data: string; // YYYY-MM-DD
  horario: string;
  local: string;
  categoria: CalendarCategory;
  descricao: string;
}

export interface Announcement {
  id: string;
  studentId: string;
  titulo: string;
  categoria: AnnouncementCategory;
  dataPublicacao: string; // YYYY-MM-DD
  autor: string;
  resumo: string;
  conteudo: string;
  lido: boolean;
  destaque?: boolean;
}

export interface DocumentStatusHistoryItem {
  status: DocumentStatus;
  data: string; // ISO
  nota: string;
}

export interface DocumentRequest {
  id: string;
  studentId: string;
  protocolo: string;
  tipo: DocumentType;
  nomeAluno: string;
  turma: string;
  observacoes: string;
  status: DocumentStatus;
  criadoEm: string; // ISO
  atualizadoEm: string; // ISO
  historicoStatus: DocumentStatusHistoryItem[];
}

export interface SupportTicket {
  id: string;
  studentId: string;
  protocolo: string;
  categoria: SupportCategory;
  assunto: string;
  mensagem: string;
  status: SupportStatus;
  criadoEm: string; // ISO
  respostaSimulada?: {
    autor: string;
    data: string;
    texto: string;
  };
}

export interface UserPreferences {
  id: string;
  ultimoAcessoEm?: string;
}

export interface DemoMeta {
  key: string;
  value: string;
}
