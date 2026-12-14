import React, {useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Briefcase,
  Calendar,
  Home,
  Info,
  LogOut,
  ShieldCheck,
  User,
} from 'lucide-react';
import type {StudentProfile} from '../data/types';
import type {OfflineDiagnostics} from '../services/pwaService';
import type {ThemeMode} from '../services/themeService';
import {ConfirmDialog} from './ConfirmDialog';
import {EloyLogo, StudentAvatar} from './EloyLogo';
import {ConnectivityBanner, PWAInstallButton} from './PWAControls';
import {ThemeToggle} from './ThemeToggle';

interface AppShellProps {
  student: StudentProfile;
  unreadAnnouncementsCount: number;
  isOnline: boolean;
  offlineDiagnostics: OfflineDiagnostics;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onRetryOffline: () => Promise<OfflineDiagnostics>;
  onApplyUpdate: () => Promise<void>;
  onLogout: () => void;
  children: React.ReactNode;
}

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Painel do Aluno',
  '/notas': 'Minhas Notas',
  '/calendario': 'Calendário Escolar',
  '/servicos': 'Serviços Escolares',
  '/documentos': 'Solicitar Documentos',
  '/suporte': 'Fale com a Escola',
  '/avisos': 'Avisos Escolares',
  '/perfil': 'Perfil do Aluno',
  '/sobre': 'Sobre o Projeto',
};

export const AppShell: React.FC<AppShellProps> = ({
  student,
  unreadAnnouncementsCount,
  isOnline,
  offlineDiagnostics,
  theme,
  onToggleTheme,
  onRetryOffline,
  onApplyUpdate,
  onLogout,
  children,
}) => {
  const location = useLocation();
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  const currentTitle = ROUTE_TITLES[location.pathname] ?? 'Eloy Conecta';

  const isRouteActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/servicos') {
      return (
        location.pathname === '/servicos' ||
        location.pathname === '/documentos' ||
        location.pathname === '/suporte' ||
        location.pathname === '/avisos'
      );
    }
    return location.pathname.startsWith(path);
  };

  const desktopNavItems = [
    {to: '/', label: 'Início', icon: Home},
    {to: '/notas', label: 'Minhas Notas', icon: BookOpen},
    {to: '/calendario', label: 'Calendário', icon: Calendar},
    {to: '/servicos', label: 'Serviços', icon: Briefcase},
    {
      to: '/avisos',
      label: 'Avisos',
      icon: Bell,
      badge: unreadAnnouncementsCount > 0 ? unreadAnnouncementsCount : undefined,
    },
    {to: '/perfil', label: 'Perfil', icon: User},
    {to: '/sobre', label: 'Sobre o Projeto', icon: Info},
  ];

  const mobileNavItems = [
    {to: '/', label: 'Início', icon: Home, active: location.pathname === '/'},
    {to: '/notas', label: 'Notas', icon: BookOpen, active: location.pathname === '/notas'},
    {
      to: '/calendario',
      label: 'Calendário',
      icon: Calendar,
      active: location.pathname === '/calendario',
    },
    {
      to: '/servicos',
      label: 'Serviços',
      icon: Briefcase,
      active: isRouteActive('/servicos'),
    },
    {
      to: '/perfil',
      label: 'Perfil',
      icon: User,
      active: location.pathname === '/perfil' || location.pathname === '/sobre',
    },
  ];

  const offlineReady =
    offlineDiagnostics.state === 'ready' &&
    offlineDiagnostics.swActive &&
    offlineDiagnostics.hasEssentialAssets;

  return (
    <div className="min-h-dvh bg-[#F5F7FA] text-[#0F294A] dark:bg-[#0B1320] dark:text-[#F1F5F9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-[#DCE4EE] lg:bg-white dark:lg:border-[#243652] dark:lg:bg-[#121E31]">
        <div className="flex h-16 items-center gap-3 border-b border-[#ECEFF5] px-5 dark:border-[#243652]">
          <EloyLogo size={36} className="shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-base font-bold tracking-tight text-[#0F294A] dark:text-[#F1F5F9]">
              Eloy Conecta
            </p>
            <p className="truncate text-xs text-[#5A6A85] dark:text-[#9FB0C9]">Escola Parceira</p>
          </div>
        </div>

        <nav aria-label="Navegação principal" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {desktopNavItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : item.to === '/servicos'
                  ? location.pathname === '/servicos' ||
                    location.pathname === '/documentos' ||
                    location.pathname === '/suporte'
                  : location.pathname === item.to;

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#EAF3FC] font-semibold text-[#0F294A] dark:bg-[#173254] dark:text-[#F1F5F9]'
                    : 'text-[#5A6A85] hover:bg-[#F5F7FA] hover:text-[#0F294A] dark:text-[#9FB0C9] dark:hover:bg-[#19273E] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon
                    className={`h-4 w-4 ${
                      active
                        ? 'text-[#1769AA] dark:text-[#5FA8F5]'
                        : 'text-[#5A6A85] dark:text-[#9FB0C9]'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="text-xs font-bold tabular-nums text-[#1769AA] dark:text-[#5FA8F5]">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-[#ECEFF5] p-4 dark:border-[#243652]">
          <Link
            to="/perfil"
            className="flex items-center gap-2.5 rounded-xl border border-[#ECEFF5] bg-[#F5F7FA] px-3 py-2 text-xs transition-colors hover:bg-[#EAF3FC] dark:border-[#243652] dark:bg-[#19273E] dark:hover:bg-[#223554]"
          >
            <ShieldCheck
              className={`h-4 w-4 shrink-0 ${
                offlineReady
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-[#1769AA] dark:text-[#5FA8F5]'
              }`}
            />
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                {offlineReady
                  ? 'Pronto para uso offline'
                  : offlineDiagnostics.state === 'error'
                    ? 'Erro no cache offline'
                    : 'Preparando modo offline'}
              </p>
              <p className="truncate text-[11px] text-[#5A6A85] dark:text-[#9FB0C9]">
                {offlineReady
                  ? `${offlineDiagnostics.cachedAssetCount} arquivos em cache`
                  : 'Verificar detalhes locais'}
              </p>
            </div>
          </Link>

          <PWAInstallButton className="w-full" />

          <button
            type="button"
            onClick={() => setConfirmLogoutOpen(true)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCE4EE] bg-white px-3 py-2 text-sm font-medium text-[#5A6A85] transition-colors hover:bg-rose-50 hover:text-rose-700 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#9FB0C9] dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            <span>Sair da conta</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-64">
        <ConnectivityBanner
          isOnline={isOnline}
          diagnostics={offlineDiagnostics}
          onRetry={onRetryOffline}
          onApplyUpdate={onApplyUpdate}
        />

        {/* Desktop Header */}
        <header className="hidden lg:flex h-16 items-center justify-between gap-8 border-b border-[#DCE4EE] bg-white px-8 dark:border-[#243652] dark:bg-[#121E31]">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              {currentTitle}
            </h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} className="min-h-[40px]" />
            <Link
              to="/avisos"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium text-[#5A6A85] transition-colors hover:bg-[#F5F7FA] hover:text-[#0F294A] dark:text-[#9FB0C9] dark:hover:bg-[#19273E] dark:hover:text-[#F1F5F9] whitespace-nowrap shrink-0"
            >
              <Bell className="h-4 w-4 text-[#1769AA] dark:text-[#5FA8F5]" />
              <span>Avisos</span>
              {unreadAnnouncementsCount > 0 && (
                <span className="font-bold tabular-nums text-[#1769AA] dark:text-[#5FA8F5]">
                  ({unreadAnnouncementsCount})
                </span>
              )}
            </Link>
            <Link
              to="/perfil"
              className="flex items-center gap-2.5 rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] py-1 pl-1.5 pr-3 transition-colors hover:bg-[#EAF3FC] dark:border-[#243652] dark:bg-[#19273E] dark:hover:bg-[#223554] shrink-0"
            >
              <StudentAvatar avatarId={student.avatarId} name={student.nomeCompleto} size={32} />
              <span className="max-w-[160px] truncate text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                {student.nomeCompleto.split(' ')[0]}
              </span>
            </Link>
          </div>
        </header>

        {/* Mobile Sticky Header */}
        <header className="sticky top-0 z-30 flex h-13 items-center justify-between border-b border-[#DCE4EE] bg-white/95 px-4 backdrop-blur-md dark:border-[#243652] dark:bg-[#121E31]/95 lg:hidden pt-safe">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <EloyLogo size={30} className="shrink-0" />
            <span className="truncate text-sm font-bold text-[#0F294A] dark:text-[#F1F5F9]">
              {currentTitle}
            </span>
          </Link>
          <div className="flex items-center gap-1 shrink-0">
            <ThemeToggle
              theme={theme}
              onToggle={onToggleTheme}
              compact
              className="min-h-[38px] min-w-[38px] px-2 py-1.5"
            />
            <Link
              to="/avisos"
              aria-label={`Avisos escolares (${unreadAnnouncementsCount} não lidos)`}
              className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#0F294A] hover:bg-[#F5F7FA] dark:text-[#F1F5F9] dark:hover:bg-[#19273E]"
            >
              <Bell className="h-5 w-5 text-[#1769AA] dark:text-[#5FA8F5]" />
              {unreadAnnouncementsCount > 0 && (
                <span className="absolute right-2 top-2 text-[10px] font-bold leading-none text-[#1769AA] dark:text-[#5FA8F5] tabular-nums">
                  {unreadAnnouncementsCount}
                </span>
              )}
            </Link>
            <PWAInstallButton compact className="min-h-[38px] px-2.5 py-1.5 text-xs" />
          </div>
        </header>

        {/* Main Viewport */}
        <main className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-7">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Navegação inferior"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#DCE4EE] bg-white/95 backdrop-blur-md dark:border-[#243652] dark:bg-[#121E31]/95 lg:hidden pb-safe"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {mobileNavItems.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 px-1 text-[11px] transition-colors ${
                  tab.active
                    ? 'font-semibold text-[#1769AA] dark:text-[#5FA8F5]'
                    : 'font-medium text-[#5A6A85] hover:text-[#0F294A] dark:text-[#9FB0C9] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={tab.active ? 2.3 : 1.9} />
                <span className="truncate max-w-full">{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <ConfirmDialog
        open={confirmLogoutOpen}
        title="Encerrar sessão local"
        description="Seus dados acadêmicos e solicitações continuarão salvos no IndexedDB deste navegador. Deseja sair da sua conta agora?"
        confirmLabel="Sair da conta"
        variant="danger"
        onConfirm={() => {
          setConfirmLogoutOpen(false);
          onLogout();
        }}
        onCancel={() => setConfirmLogoutOpen(false)}
      />
    </div>
  );
};
