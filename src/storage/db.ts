import {buildInitialSeedData} from '../data/seedData';
import type {
  Announcement,
  CalendarEvent,
  DemoMeta,
  DocumentRequest,
  StudentProfile,
  SubjectGrade,
  SupportTicket,
  UserPreferences,
} from '../data/types';

const DB_NAME = 'eloy_conecta_db';
const DB_VERSION = 1;

export const STORES = {
  META: 'meta',
  STUDENTS: 'students',
  GRADES: 'grades',
  EVENTS: 'events',
  ANNOUNCEMENTS: 'announcements',
  DOCUMENT_REQUESTS: 'documentRequests',
  SUPPORT_TICKETS: 'supportTickets',
  PREFERENCES: 'preferences',
} as const;

type StoreName = (typeof STORES)[keyof typeof STORES];

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB não está disponível neste navegador.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORES.META)) {
        db.createObjectStore(STORES.META, {keyPath: 'key'});
      }

      if (!db.objectStoreNames.contains(STORES.STUDENTS)) {
        const store = db.createObjectStore(STORES.STUDENTS, {keyPath: 'id'});
        store.createIndex('by_matricula', 'matricula', {unique: true});
      }

      if (!db.objectStoreNames.contains(STORES.GRADES)) {
        const store = db.createObjectStore(STORES.GRADES, {keyPath: 'id'});
        store.createIndex('by_student', 'studentId', {unique: false});
      }

      if (!db.objectStoreNames.contains(STORES.EVENTS)) {
        const store = db.createObjectStore(STORES.EVENTS, {keyPath: 'id'});
        store.createIndex('by_date', 'data', {unique: false});
      }

      if (!db.objectStoreNames.contains(STORES.ANNOUNCEMENTS)) {
        const store = db.createObjectStore(STORES.ANNOUNCEMENTS, {keyPath: 'id'});
        store.createIndex('by_student', 'studentId', {unique: false});
      }

      if (!db.objectStoreNames.contains(STORES.DOCUMENT_REQUESTS)) {
        const store = db.createObjectStore(STORES.DOCUMENT_REQUESTS, {keyPath: 'id'});
        store.createIndex('by_student', 'studentId', {unique: false});
      }

      if (!db.objectStoreNames.contains(STORES.SUPPORT_TICKETS)) {
        const store = db.createObjectStore(STORES.SUPPORT_TICKETS, {keyPath: 'id'});
        store.createIndex('by_student', 'studentId', {unique: false});
      }

      if (!db.objectStoreNames.contains(STORES.PREFERENCES)) {
        db.createObjectStore(STORES.PREFERENCES, {keyPath: 'id'});
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Falha ao abrir o banco local IndexedDB.'));
    };
  });

  return dbPromise;
}

function requestToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Erro na operação IndexedDB.'));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Erro na transação IndexedDB.'));
    tx.onabort = () => reject(tx.error ?? new Error('Transação IndexedDB cancelada.'));
  });
}

export async function getAllFromStore<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readonly');
  const store = tx.objectStore(storeName);
  return requestToPromise<T[]>(store.getAll() as IDBRequest<T[]>);
}

export async function getByKey<T>(storeName: StoreName, key: string): Promise<T | undefined> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readonly');
  const store = tx.objectStore(storeName);
  return requestToPromise<T | undefined>(store.get(key) as IDBRequest<T | undefined>);
}

export async function getByIndex<T>(
  storeName: StoreName,
  indexName: string,
  value: string,
): Promise<T[]> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readonly');
  const store = tx.objectStore(storeName);
  const index = store.index(indexName);
  return requestToPromise<T[]>(index.getAll(value) as IDBRequest<T[]>);
}

export async function putInStore<T>(storeName: StoreName, value: T): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readwrite');
  tx.objectStore(storeName).put(value);
  await transactionDone(tx);
}

export async function ensureDatabaseSeeded(): Promise<void> {
  const db = await openDatabase();

  const existingMeta = await getByKey<DemoMeta>(STORES.META, 'seeded_v1');
  const existingStudents = await getAllFromStore<StudentProfile>(STORES.STUDENTS);

  if (existingMeta && existingStudents.length > 0) {
    return;
  }

  const seed = buildInitialSeedData();
  const storeNames: StoreName[] = [
    STORES.META,
    STORES.STUDENTS,
    STORES.GRADES,
    STORES.EVENTS,
    STORES.ANNOUNCEMENTS,
    STORES.DOCUMENT_REQUESTS,
    STORES.SUPPORT_TICKETS,
    STORES.PREFERENCES,
  ];

  const tx = db.transaction(storeNames, 'readwrite');

  for (const s of seed.students) tx.objectStore(STORES.STUDENTS).put(s);
  for (const g of seed.grades) tx.objectStore(STORES.GRADES).put(g);
  for (const ev of seed.events) tx.objectStore(STORES.EVENTS).put(ev);
  for (const ann of seed.announcements) tx.objectStore(STORES.ANNOUNCEMENTS).put(ann);
  for (const doc of seed.documentRequests) tx.objectStore(STORES.DOCUMENT_REQUESTS).put(doc);
  for (const sup of seed.supportTickets) tx.objectStore(STORES.SUPPORT_TICKETS).put(sup);
  for (const pref of seed.preferences) tx.objectStore(STORES.PREFERENCES).put(pref);

  tx.objectStore(STORES.META).put({
    key: 'seeded_v1',
    value: new Date().toISOString(),
  } satisfies DemoMeta);

  await transactionDone(tx);
}

export async function resetDemoDatabase(): Promise<void> {
  const db = await openDatabase();
  const seed = buildInitialSeedData();
  const storeNames: StoreName[] = [
    STORES.META,
    STORES.STUDENTS,
    STORES.GRADES,
    STORES.EVENTS,
    STORES.ANNOUNCEMENTS,
    STORES.DOCUMENT_REQUESTS,
    STORES.SUPPORT_TICKETS,
    STORES.PREFERENCES,
  ];

  const tx = db.transaction(storeNames, 'readwrite');
  for (const name of storeNames) {
    tx.objectStore(name).clear();
  }

  for (const s of seed.students) tx.objectStore(STORES.STUDENTS).put(s);
  for (const g of seed.grades) tx.objectStore(STORES.GRADES).put(g);
  for (const ev of seed.events) tx.objectStore(STORES.EVENTS).put(ev);
  for (const ann of seed.announcements) tx.objectStore(STORES.ANNOUNCEMENTS).put(ann);
  for (const doc of seed.documentRequests) tx.objectStore(STORES.DOCUMENT_REQUESTS).put(doc);
  for (const sup of seed.supportTickets) tx.objectStore(STORES.SUPPORT_TICKETS).put(sup);
  for (const pref of seed.preferences) tx.objectStore(STORES.PREFERENCES).put(pref);

  tx.objectStore(STORES.META).put({
    key: 'seeded_v1',
    value: new Date().toISOString(),
  } satisfies DemoMeta);

  await transactionDone(tx);
}

export async function getStudentById(studentId: string): Promise<StudentProfile | undefined> {
  return getByKey<StudentProfile>(STORES.STUDENTS, studentId);
}

export async function getAllStudents(): Promise<StudentProfile[]> {
  return getAllFromStore<StudentProfile>(STORES.STUDENTS);
}

export async function saveStudentProfile(profile: StudentProfile): Promise<void> {
  await putInStore(STORES.STUDENTS, profile);
}

export async function getStudentGrades(studentId: string): Promise<SubjectGrade[]> {
  const list = await getByIndex<SubjectGrade>(STORES.GRADES, 'by_student', studentId);
  return list.sort((a, b) => a.ordem - b.ordem);
}

export async function saveSubjectGrade(grade: SubjectGrade): Promise<void> {
  await putInStore(STORES.GRADES, grade);
}

export async function getAllCalendarEvents(): Promise<CalendarEvent[]> {
  const list = await getAllFromStore<CalendarEvent>(STORES.EVENTS);
  return list.sort((a, b) => a.data.localeCompare(b.data));
}

export async function getStudentAnnouncements(studentId: string): Promise<Announcement[]> {
  const list = await getByIndex<Announcement>(STORES.ANNOUNCEMENTS, 'by_student', studentId);
  return list.sort((a, b) => b.dataPublicacao.localeCompare(a.dataPublicacao));
}

export async function saveAnnouncement(announcement: Announcement): Promise<void> {
  await putInStore(STORES.ANNOUNCEMENTS, announcement);
}

export async function getStudentDocumentRequests(studentId: string): Promise<DocumentRequest[]> {
  const list = await getByIndex<DocumentRequest>(STORES.DOCUMENT_REQUESTS, 'by_student', studentId);
  return list.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
}

export async function saveDocumentRequest(req: DocumentRequest): Promise<void> {
  await putInStore(STORES.DOCUMENT_REQUESTS, req);
}

export async function getStudentSupportTickets(studentId: string): Promise<SupportTicket[]> {
  const list = await getByIndex<SupportTicket>(STORES.SUPPORT_TICKETS, 'by_student', studentId);
  return list.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
}

export async function saveSupportTicket(ticket: SupportTicket): Promise<void> {
  await putInStore(STORES.SUPPORT_TICKETS, ticket);
}

export async function getStorageDiagnostics(): Promise<{
  indexedDbAvailable: boolean;
  studentsCount: number;
  gradesCount: number;
  eventsCount: number;
  announcementsCount: number;
  requestsCount: number;
  ticketsCount: number;
}> {
  const [students, grades, events, announcements, requests, tickets] = await Promise.all([
    getAllFromStore<StudentProfile>(STORES.STUDENTS),
    getAllFromStore<SubjectGrade>(STORES.GRADES),
    getAllFromStore<CalendarEvent>(STORES.EVENTS),
    getAllFromStore<Announcement>(STORES.ANNOUNCEMENTS),
    getAllFromStore<DocumentRequest>(STORES.DOCUMENT_REQUESTS),
    getAllFromStore<SupportTicket>(STORES.SUPPORT_TICKETS),
  ]);

  return {
    indexedDbAvailable: typeof indexedDB !== 'undefined',
    studentsCount: students.length,
    gradesCount: grades.length,
    eventsCount: events.length,
    announcementsCount: announcements.length,
    requestsCount: requests.length,
    ticketsCount: tickets.length,
  };
}
