import {hashLocalPassword} from '../data/seedData';
import type {StudentProfile} from '../data/types';
import {
  ensureDatabaseSeeded,
  getAllStudents,
  getStudentById,
  saveStudentProfile,
} from '../storage/db';

const SESSION_STORAGE_KEY = 'eloy_conecta_session';

export interface ActiveSession {
  studentId: string;
  loggedInAt: string;
}

export function normalizeMatricula(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function formatMatriculaInput(raw: string): string {
  return normalizeMatricula(raw).slice(0, 14);
}

/**
 * Accepts DD/MM/YYYY or YYYY-MM-DD and converts to YYYY-MM-DD.
 */
export function parseBirthDateToIso(raw: string): string | null {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const brMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (!brMatch) {
    return null;
  }
  const day = Number(brMatch[1]);
  const month = Number(brMatch[2]);
  const year = Number(brMatch[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1940 || year > 2025) {
    return null;
  }
  const dt = new Date(year, month - 1, day);
  if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) {
    return null;
  }
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function formatBirthDateMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function formatIsoDateToBR(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function getSavedSession(): ActiveSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveSession>;
    if (typeof parsed.studentId === 'string' && parsed.studentId.length > 0) {
      return {
        studentId: parsed.studentId,
        loggedInAt: parsed.loggedInAt ?? new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSession(studentId: string): ActiveSession {
  const session: ActiveSession = {
    studentId,
    loggedInAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors in restricted modes
  }
  return session;
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export async function restoreActiveStudent(): Promise<StudentProfile | null> {
  await ensureDatabaseSeeded();
  const session = getSavedSession();
  if (!session) return null;
  const student = await getStudentById(session.studentId);
  if (!student) {
    clearSession();
    return null;
  }
  return student;
}

export async function findStudentByMatricula(rawMatricula: string): Promise<StudentProfile | undefined> {
  await ensureDatabaseSeeded();
  const normalized = normalizeMatricula(rawMatricula);
  const students = await getAllStudents();
  return students.find((s) => normalizeMatricula(s.matricula) === normalized);
}

export async function loginWithCredentials(
  rawMatricula: string,
  password: string,
): Promise<{ok: true; student: StudentProfile} | {ok: false; message: string}> {
  const normalized = normalizeMatricula(rawMatricula);
  if (!normalized || !password) {
    return {ok: false, message: 'Informe a matrícula fictícia e a senha para entrar.'};
  }

  const student = await findStudentByMatricula(normalized);
  if (!student) {
    return {
      ok: false,
      message: 'Matrícula demonstrativa não encontrada neste dispositivo.',
    };
  }

  if (!student.senhaHash || !student.primeiroAcessoConcluido) {
    return {
      ok: false,
      message:
        'Esta matrícula ainda não possui senha definida. Utilize a opção "Primeiro acesso" para cadastrar sua senha local.',
    };
  }

  if (hashLocalPassword(password) !== student.senhaHash) {
    return {ok: false, message: 'Senha incorreta. Confira os dados ou utilize "Recuperar acesso".'};
  }

  saveSession(student.id);
  return {ok: true, student};
}

export async function validateAccountForFirstAccess(
  rawMatricula: string,
  rawBirthDate: string,
): Promise<{ok: true; student: StudentProfile} | {ok: false; message: string}> {
  const normalized = normalizeMatricula(rawMatricula);
  const isoDate = parseBirthDateToIso(rawBirthDate);

  if (!normalized) {
    return {ok: false, message: 'Informe a matrícula escolar fictícia.'};
  }
  if (!isoDate) {
    return {ok: false, message: 'Informe uma data de nascimento válida (DD/MM/AAAA).'};
  }

  const student = await findStudentByMatricula(normalized);
  if (!student || student.dataNascimento !== isoDate) {
    return {
      ok: false,
      message: 'Matrícula ou data de nascimento não conferem com o cadastro local.',
    };
  }

  if (student.senhaHash && student.primeiroAcessoConcluido) {
    return {
      ok: false,
      message:
        'Esta conta já realizou o primeiro acesso. Utilize a opção "Recuperar acesso" para redefinir a senha.',
    };
  }

  return {ok: true, student};
}

export async function completeFirstAccess(
  studentId: string,
  newPassword: string,
): Promise<{ok: true; student: StudentProfile} | {ok: false; message: string}> {
  if (newPassword.trim().length < 6) {
    return {ok: false, message: 'A senha local deve ter pelo menos 6 caracteres.'};
  }
  const student = await getStudentById(studentId);
  if (!student) {
    return {ok: false, message: 'Cadastro demonstrativo não encontrado.'};
  }

  const updated: StudentProfile = {
    ...student,
    senhaHash: hashLocalPassword(newPassword),
    primeiroAcessoConcluido: true,
  };
  await saveStudentProfile(updated);
  return {ok: true, student: updated};
}

export async function validateAccountForRecovery(
  rawMatricula: string,
  rawBirthDate: string,
): Promise<{ok: true; student: StudentProfile} | {ok: false; message: string}> {
  const normalized = normalizeMatricula(rawMatricula);
  const isoDate = parseBirthDateToIso(rawBirthDate);

  if (!normalized) {
    return {ok: false, message: 'Informe a matrícula escolar fictícia.'};
  }
  if (!isoDate) {
    return {ok: false, message: 'Informe uma data de nascimento válida (DD/MM/AAAA).'};
  }

  const student = await findStudentByMatricula(normalized);
  if (!student || student.dataNascimento !== isoDate) {
    return {
      ok: false,
      message: 'Os dados informados não correspondem a nenhum cadastro demonstrativo local.',
    };
  }

  return {ok: true, student};
}

export async function resetLocalPassword(
  studentId: string,
  newPassword: string,
): Promise<{ok: true; student: StudentProfile} | {ok: false; message: string}> {
  if (newPassword.trim().length < 6) {
    return {ok: false, message: 'A nova senha deve ter pelo menos 6 caracteres.'};
  }
  const student = await getStudentById(studentId);
  if (!student) {
    return {ok: false, message: 'Cadastro demonstrativo não encontrado.'};
  }
  const updated: StudentProfile = {
    ...student,
    senhaHash: hashLocalPassword(newPassword),
    primeiroAcessoConcluido: true,
  };
  await saveStudentProfile(updated);
  return {ok: true, student: updated};
}

export async function changeCurrentPassword(
  studentId: string,
  currentPassword: string,
  newPassword: string,
): Promise<{ok: true; student: StudentProfile} | {ok: false; message: string}> {
  const student = await getStudentById(studentId);
  if (!student) {
    return {ok: false, message: 'Perfil não encontrado.'};
  }
  if (student.senhaHash && hashLocalPassword(currentPassword) !== student.senhaHash) {
    return {ok: false, message: 'A senha atual informada está incorreta.'};
  }
  if (newPassword.trim().length < 6) {
    return {ok: false, message: 'A nova senha deve possuir no mínimo 6 caracteres.'};
  }
  const updated: StudentProfile = {
    ...student,
    senhaHash: hashLocalPassword(newPassword),
    primeiroAcessoConcluido: true,
  };
  await saveStudentProfile(updated);
  return {ok: true, student: updated};
}
