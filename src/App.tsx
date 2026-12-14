import React, {useCallback, useEffect, useState} from 'react';
import {HashRouter, Navigate, Route, Routes} from 'react-router-dom';
import {AppShell} from './components/AppShell';
import {EloyLogo} from './components/EloyLogo';
import type {
  Announcement,
  CalendarEvent,
  DocumentRequest,
  StudentProfile,
  SubjectGrade,
  SupportTicket,
} from './data/types';
import {AboutPage} from './pages/AboutPage';
import {CalendarPage} from './pages/CalendarPage';
import {DashboardPage} from './pages/DashboardPage';
import {DocumentsPage} from './pages/DocumentsPage';
import {GradesPage} from './pages/GradesPage';
import {LoginPage} from './pages/LoginPage';
import {NoticesPage} from './pages/NoticesPage';
import {ProfilePage} from './pages/ProfilePage';
import {ServicesHubPage} from './pages/ServicesHubPage';
import {SupportPage} from './pages/SupportPage';
import {fetchStudentDashboardBundle} from './services/academicService';
import {clearSession, restoreActiveStudent} from './services/authService';
import {useOfflineReadiness, useOnlineStatus} from './services/pwaService';
import {useTheme} from './services/themeService';

export default function App() {
  const isOnline = useOnlineStatus();
  const {diagnostics, verify, retry, applyUpdate} = useOfflineReadiness();
  const {theme, setTheme, toggleTheme} = useTheme();

  const [booting, setBooting] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [student, setStudent] = useState<StudentProfile | null>(null);

  const [grades, setGrades] = useState<SubjectGrade[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [documentRequests, setDocumentRequests] = useState<DocumentRequest[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);

  const loadStudentBundle = useCallback(async (activeStudent: StudentProfile) => {
    const bundle = await fetchStudentDashboardBundle(activeStudent.id);
    setGrades(bundle.grades);
    setEvents(bundle.events);
    setAnnouncements(bundle.announcements);
    setDocumentRequests(bundle.documentRequests);
    setSupportTickets(bundle.supportTickets);
  }, []);

  const initializeApp = useCallback(async () => {
    setBooting(true);
    setBootError(null);
    try {
      const restored = await restoreActiveStudent();
      if (restored) {
        setStudent(restored);
        await loadStudentBundle(restored);
      } else {
        setStudent(null);
      }
    } catch (err) {
      setBootError(
        err instanceof Error
          ? err.message
          : 'Erro ao inicializar o armazenamento local IndexedDB.',
      );
    } finally {
      setBooting(false);
    }
  }, [loadStudentBundle]);

  useEffect(() => {
    void initializeApp();
  }, [initializeApp]);

  const handleAuthenticated = async (loggedStudent: StudentProfile) => {
    setStudent(loggedStudent);
    await loadStudentBundle(loggedStudent);
  };

  const handleLogout = () => {
    clearSession();
    setStudent(null);
    setGrades([]);
    setAnnouncements([]);
    setDocumentRequests([]);
    setSupportTickets([]);
  };

  const handleDemoReset = async () => {
    const restored = await restoreActiveStudent();
    if (restored) {
      setStudent(restored);
      await loadStudentBundle(restored);
    }
  };

  if (booting) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F5F7FA] px-4 text-center dark:bg-[#0B1320]">
        <EloyLogo size={56} />
        <p className="mt-4 text-base font-bold text-[#0F294A] dark:text-[#F1F5F9]">Eloy Conecta</p>
        <p className="mt-1 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
          Carregando dados locais do aplicativo...
        </p>
      </div>
    );
  }

  if (bootError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F5F7FA] px-4 text-center dark:bg-[#0B1320]">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-6 dark:border-rose-800/70 dark:bg-[#121E31]">
          <h1 className="text-base font-bold text-[#0F294A] dark:text-[#F1F5F9]">
            Erro ao iniciar o banco local
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
            {bootError}
          </p>
          <button
            type="button"
            onClick={() => void initializeApp()}
            className="mt-4 min-h-[44px] rounded-xl bg-[#1769AA] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0F294A] dark:hover:bg-[#1E7BC4]"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <LoginPage
        isOnline={isOnline}
        offlineDiagnostics={diagnostics}
        theme={theme}
        onToggleTheme={toggleTheme}
        onVerifyOffline={verify}
        onRetryOffline={retry}
        onApplyUpdate={applyUpdate}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const unreadCount = announcements.filter((a) => !a.lido).length;

  return (
    <HashRouter>
      <AppShell
        student={student}
        unreadAnnouncementsCount={unreadCount}
        isOnline={isOnline}
        offlineDiagnostics={diagnostics}
        theme={theme}
        onToggleTheme={toggleTheme}
        onRetryOffline={retry}
        onApplyUpdate={applyUpdate}
        onLogout={handleLogout}
      >
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                student={student}
                grades={grades}
                events={events}
                announcements={announcements}
              />
            }
          />
          <Route
            path="/notas"
            element={
              <GradesPage
                grades={grades}
                onGradeUpdated={(updated) =>
                  setGrades((prev) => prev.map((g) => (g.id === updated.id ? updated : g)))
                }
              />
            }
          />
          <Route path="/calendario" element={<CalendarPage events={events} />} />
          <Route
            path="/servicos"
            element={
              <ServicesHubPage
                requestsCount={documentRequests.length}
                ticketsCount={supportTickets.length}
                unreadNoticesCount={unreadCount}
              />
            }
          />
          <Route
            path="/documentos"
            element={
              <DocumentsPage
                student={student}
                requests={documentRequests}
                onRequestCreated={(req) => setDocumentRequests((prev) => [req, ...prev])}
                onRequestUpdated={(updated) =>
                  setDocumentRequests((prev) =>
                    prev.map((r) => (r.id === updated.id ? updated : r)),
                  )
                }
              />
            }
          />
          <Route
            path="/suporte"
            element={
              <SupportPage
                student={student}
                tickets={supportTickets}
                onTicketCreated={(ticket) => setSupportTickets((prev) => [ticket, ...prev])}
                onTicketUpdated={(updated) =>
                  setSupportTickets((prev) =>
                    prev.map((t) => (t.id === updated.id ? updated : t)),
                  )
                }
              />
            }
          />
          <Route
            path="/avisos"
            element={
              <NoticesPage
                announcements={announcements}
                onAnnouncementUpdated={(updated) =>
                  setAnnouncements((prev) =>
                    prev.map((a) => (a.id === updated.id ? updated : a)),
                  )
                }
              />
            }
          />
          <Route
            path="/perfil"
            element={
              <ProfilePage
                student={student}
                isOnline={isOnline}
                offlineDiagnostics={diagnostics}
                theme={theme}
                onSetTheme={setTheme}
                onVerifyOffline={verify}
                onRetryOffline={retry}
                onProfileUpdated={(updated) => setStudent(updated)}
                onDemoReset={handleDemoReset}
                onLogout={handleLogout}
              />
            }
          />
          <Route path="/sobre" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </HashRouter>
  );
}
