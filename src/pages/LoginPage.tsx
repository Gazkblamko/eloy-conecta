import React, {useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Lock,
  Sparkles,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import {EloyLogo} from '../components/EloyLogo';
import {
  ConnectivityBanner,
  OfflineReadinessCard,
  PWAInstallButton,
} from '../components/PWAControls';
import {ThemeToggle} from '../components/ThemeToggle';
import type {StudentProfile} from '../data/types';
import {
  completeFirstAccess,
  formatBirthDateMask,
  formatMatriculaInput,
  loginWithCredentials,
  resetLocalPassword,
  saveSession,
  validateAccountForFirstAccess,
  validateAccountForRecovery,
} from '../services/authService';
import type {OfflineDiagnostics} from '../services/pwaService';
import type {ThemeMode} from '../services/themeService';

type AuthMode = 'login' | 'first-access' | 'recovery';

interface LoginPageProps {
  isOnline: boolean;
  offlineDiagnostics: OfflineDiagnostics;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onVerifyOffline: () => Promise<OfflineDiagnostics>;
  onRetryOffline: () => Promise<OfflineDiagnostics>;
  onApplyUpdate: () => Promise<void>;
  onAuthenticated: (student: StudentProfile) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  isOnline,
  offlineDiagnostics,
  theme,
  onToggleTheme,
  onVerifyOffline,
  onRetryOffline,
  onApplyUpdate,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [matricula, setMatricula] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // First access & Recovery state
  const [birthDate, setBirthDate] = useState('');
  const [validatedStudent, setValidatedStudent] = useState<StudentProfile | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showLimitationsModal, setShowLimitationsModal] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg(null);
    setSuccessMsg(null);
    setValidatedStudent(null);
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleFillDemoCredentials = () => {
    switchMode('login');
    setMatricula('ELOY2026001');
    setPassword('123456');
    setSuccessMsg(
      'Dados fictícios da conta demonstrativa preenchidos. Clique em "Entrar" para acessar.',
    );
  };

  const handleFillFirstAccessTestAccount = () => {
    switchMode('first-access');
    setMatricula('ELOY2026002');
    setBirthDate('22/09/2008');
    setSuccessMsg(
      'Dados da conta de teste sem senha preenchidos. Clique em "Validar cadastro local".',
    );
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await loginWithCredentials(matricula, password);
      if (!res.ok) {
        setErrorMsg(res.message);
        return;
      }
      onAuthenticated(res.student);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFirstAccessValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await validateAccountForFirstAccess(matricula, birthDate);
      if (!res.ok) {
        setErrorMsg(res.message);
        return;
      }
      setValidatedStudent(res.student);
      setSuccessMsg(
        `Cadastro encontrado para ${res.student.nomeCompleto}. Defina agora sua senha local.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleFirstAccessSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatedStudent) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    if (newPassword !== confirmPassword) {
      setErrorMsg('As senhas digitadas não coincidem.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await completeFirstAccess(validatedStudent.id, newPassword);
      if (!res.ok) {
        setErrorMsg(res.message);
        return;
      }
      saveSession(res.student.id);
      onAuthenticated(res.student);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoveryValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await validateAccountForRecovery(matricula, birthDate);
      if (!res.ok) {
        setErrorMsg(res.message);
        return;
      }
      setValidatedStudent(res.student);
      setSuccessMsg(
        `Identidade demonstrativa validada para ${res.student.nomeCompleto}. Defina uma nova senha local.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoverySavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatedStudent) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    if (newPassword !== confirmPassword) {
      setErrorMsg('A confirmação da nova senha não confere.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await resetLocalPassword(validatedStudent.id, newPassword);
      if (!res.ok) {
        setErrorMsg(res.message);
        return;
      }
      switchMode('login');
      setMatricula(res.student.matricula);
      setPassword('');
      setSuccessMsg(
        'Nova senha local definida com sucesso. Faça login utilizando sua matrícula e nova senha.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#F5F7FA] text-[#0F294A] dark:bg-[#0B1320] dark:text-[#F1F5F9]">
      <ConnectivityBanner
        isOnline={isOnline}
        diagnostics={offlineDiagnostics}
        onRetry={onRetryOffline}
        onApplyUpdate={onApplyUpdate}
      />

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Top institutional bar */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <EloyLogo size={44} className="shrink-0" />
            <div>
              <p className="text-lg font-bold tracking-tight text-[#0F294A] dark:text-[#F1F5F9]">
                Eloy Conecta
              </p>
              <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                Escola Parceira · Ambiente Demonstrativo
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={() => setShowLimitationsModal(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2 text-xs font-medium text-[#0F294A] transition-colors hover:bg-[#EAF3FC] dark:border-[#243652] dark:bg-[#121E31] dark:text-[#F1F5F9] dark:hover:bg-[#19273E]"
            >
              <Info className="h-4 w-4 text-[#1769AA] dark:text-[#5FA8F5]" />
              <span>Sobre o projeto</span>
            </button>
            <PWAInstallButton />
          </div>
        </header>

        {/* Main 2-column grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left column: Auth Card */}
          <section className="rounded-2xl border border-[#DCE4EE] bg-white p-6 sm:p-8 dark:border-[#243652] dark:bg-[#121E31] lg:col-span-7">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-[#0F294A] text-balance dark:text-[#F1F5F9]">
                Bem-vindo ao Portal do Aluno
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                Consulte notas, calendário letivo, comunicados e solicitações de documentos da
                Escola Parceira.
              </p>
            </div>

            {/* Segmented Mode Selector */}
            <div
              role="tablist"
              aria-label="Opções de acesso"
              className="mb-6 grid grid-cols-3 gap-1 rounded-xl bg-[#F5F7FA] p-1 dark:bg-[#19273E]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`min-h-[40px] rounded-lg px-2 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  mode === 'login'
                    ? 'bg-white text-[#0F294A] shadow-xs dark:bg-[#121E31] dark:text-[#F1F5F9]'
                    : 'text-[#5A6A85] hover:text-[#0F294A] dark:text-[#9FB0C9] dark:hover:text-[#F1F5F9]'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'first-access'}
                onClick={() => switchMode('first-access')}
                className={`min-h-[40px] rounded-lg px-2 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  mode === 'first-access'
                    ? 'bg-white text-[#0F294A] shadow-xs dark:bg-[#121E31] dark:text-[#F1F5F9]'
                    : 'text-[#5A6A85] hover:text-[#0F294A] dark:text-[#9FB0C9] dark:hover:text-[#F1F5F9]'
                }`}
              >
                Primeiro acesso
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'recovery'}
                onClick={() => switchMode('recovery')}
                className={`min-h-[40px] rounded-lg px-2 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  mode === 'recovery'
                    ? 'bg-white text-[#0F294A] shadow-xs dark:bg-[#121E31] dark:text-[#F1F5F9]'
                    : 'text-[#5A6A85] hover:text-[#0F294A] dark:text-[#9FB0C9] dark:hover:text-[#F1F5F9]'
                }`}
              >
                Recuperar acesso
              </button>
            </div>

            {/* Demo Notice Banner */}
            <div className="mb-5 rounded-xl border border-[#BBD9F7] bg-[#EAF3FC] p-3.5 text-xs leading-relaxed text-[#0F294A] dark:border-[#294B77] dark:bg-[#173254] dark:text-[#F1F5F9]">
              <p className="font-semibold">Ambiente demonstrativo local (IndexedDB)</p>
              <p className="mt-0.5 text-[#5A6A85] dark:text-[#B9CCE3]">
                Esta autenticação é exclusivamente demonstrativa. Não utilize CPF ou senhas reais;
                todos os dados ficam salvos apenas neste dispositivo e navegador.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-900 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700 dark:text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* LOGIN FORM */}
            {mode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-matricula"
                    className="mb-1.5 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Matrícula escolar fictícia
                  </label>
                  <input
                    id="login-matricula"
                    type="text"
                    autoComplete="username"
                    value={matricula}
                    onChange={(e) => setMatricula(formatMatriculaInput(e.target.value))}
                    placeholder="Ex: ELOY2026001"
                    required
                    className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F294A] placeholder:text-[#8A98B0] focus:border-[#1769AA] focus:outline-2 focus:outline-[#1769AA]/20 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:placeholder:text-[#6E82A0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Senha local
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Digite sua senha demonstrativa"
                      required
                      className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white py-2.5 pl-3.5 pr-11 text-sm text-[#0F294A] placeholder:text-[#8A98B0] focus:border-[#1769AA] focus:outline-2 focus:outline-[#1769AA]/20 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:placeholder:text-[#6E82A0]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#5A6A85] hover:bg-[#F5F7FA] dark:text-[#9FB0C9] dark:hover:bg-[#223554]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1769AA] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0F294A] disabled:opacity-60 dark:hover:bg-[#1E7BC4]"
                >
                  <Lock className="h-4 w-4" />
                  <span>{submitting ? 'Validando acesso...' : 'Entrar no portal'}</span>
                </button>
              </form>
            )}

            {/* FIRST ACCESS FORM */}
            {mode === 'first-access' && !validatedStudent && (
              <form onSubmit={handleFirstAccessValidate} className="space-y-4">
                <p className="text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                  Informe a matrícula fictícia e a data de nascimento de uma conta demonstrativa
                  ainda sem senha cadastrada para criar sua senha local.
                </p>
                <div>
                  <label
                    htmlFor="fa-matricula"
                    className="mb-1.5 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Matrícula escolar fictícia
                  </label>
                  <input
                    id="fa-matricula"
                    type="text"
                    value={matricula}
                    onChange={(e) => setMatricula(formatMatriculaInput(e.target.value))}
                    placeholder="Ex: ELOY2026002"
                    required
                    className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-2 focus:outline-[#1769AA]/20 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="fa-birth"
                    className="mb-1.5 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Data de nascimento (DD/MM/AAAA)
                  </label>
                  <input
                    id="fa-birth"
                    type="text"
                    inputMode="numeric"
                    value={birthDate}
                    onChange={(e) => setBirthDate(formatBirthDateMask(e.target.value))}
                    placeholder="22/09/2008"
                    required
                    className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F294A] tabular-nums focus:border-[#1769AA] focus:outline-2 focus:outline-[#1769AA]/20 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1769AA] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0F294A] disabled:opacity-60 dark:hover:bg-[#1E7BC4]"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>{submitting ? 'Verificando...' : 'Validar cadastro local'}</span>
                </button>
              </form>
            )}

            {mode === 'first-access' && validatedStudent && (
              <form onSubmit={handleFirstAccessSavePassword} className="space-y-4">
                <div>
                  <label
                    htmlFor="fa-new-pass"
                    className="mb-1.5 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Definir senha local (mínimo 6 caracteres)
                  </label>
                  <input
                    id="fa-new-pass"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Digite sua senha local"
                    required
                    minLength={6}
                    className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-2 focus:outline-[#1769AA]/20 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="fa-confirm-pass"
                    className="mb-1.5 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Confirmar senha local
                  </label>
                  <input
                    id="fa-confirm-pass"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha digitada"
                    required
                    minLength={6}
                    className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-2 focus:outline-[#1769AA]/20 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                  />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setValidatedStudent(null)}
                    className="min-h-[44px] rounded-xl border border-[#DCE4EE] bg-white px-4 py-2 text-sm font-medium text-[#0F294A] hover:bg-[#F5F7FA] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#1769AA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F294A] dark:hover:bg-[#1E7BC4]"
                  >
                    <UserCheck className="h-4 w-4" />
                    <span>Salvar senha e acessar</span>
                  </button>
                </div>
              </form>
            )}

            {/* RECOVERY FORM */}
            {mode === 'recovery' && !validatedStudent && (
              <form onSubmit={handleRecoveryValidate} className="space-y-4">
                <p className="text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                  Fluxo demonstrativo sem envio de SMS ou e-mail: confirme matrícula fictícia e data
                  de nascimento registradas localmente para redefinir sua senha.
                </p>
                <div>
                  <label
                    htmlFor="rec-matricula"
                    className="mb-1.5 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Matrícula escolar fictícia
                  </label>
                  <input
                    id="rec-matricula"
                    type="text"
                    value={matricula}
                    onChange={(e) => setMatricula(formatMatriculaInput(e.target.value))}
                    placeholder="Ex: ELOY2026001"
                    required
                    className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-2 focus:outline-[#1769AA]/20 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rec-birth"
                    className="mb-1.5 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Data de nascimento (DD/MM/AAAA)
                  </label>
                  <input
                    id="rec-birth"
                    type="text"
                    inputMode="numeric"
                    value={birthDate}
                    onChange={(e) => setBirthDate(formatBirthDateMask(e.target.value))}
                    placeholder="15/05/2008"
                    required
                    className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F294A] tabular-nums focus:border-[#1769AA] focus:outline-2 focus:outline-[#1769AA]/20 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1769AA] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0F294A] dark:hover:bg-[#1E7BC4]"
                >
                  <KeyRound className="h-4 w-4" />
                  <span>{submitting ? 'Validando...' : 'Validar para recuperação'}</span>
                </button>
              </form>
            )}

            {mode === 'recovery' && validatedStudent && (
              <form onSubmit={handleRecoverySavePassword} className="space-y-4">
                <div>
                  <label
                    htmlFor="rec-new-pass"
                    className="mb-1.5 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Nova senha local (mínimo 6 caracteres)
                  </label>
                  <input
                    id="rec-new-pass"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Digite a nova senha"
                    required
                    minLength={6}
                    className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-2 focus:outline-[#1769AA]/20 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rec-confirm-pass"
                    className="mb-1.5 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Confirmar nova senha
                  </label>
                  <input
                    id="rec-confirm-pass"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a nova senha"
                    required
                    minLength={6}
                    className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-2 focus:outline-[#1769AA]/20 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                  />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setValidatedStudent(null)}
                    className="min-h-[44px] rounded-xl border border-[#DCE4EE] bg-white px-4 py-2 text-sm font-medium text-[#0F294A] hover:bg-[#F5F7FA] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#1769AA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F294A] dark:hover:bg-[#1E7BC4]"
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>Redefinir senha local</span>
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Right column: Demo Account Card & Offline Verification */}
          <aside className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-[#DCE4EE] bg-white p-6 dark:border-[#243652] dark:bg-[#121E31]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                    Conta demonstrativa
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                    Dados exclusivamente fictícios para apresentação
                  </p>
                </div>
                <Sparkles className="h-5 w-5 shrink-0 text-[#1769AA] dark:text-[#5FA8F5]" />
              </div>

              <dl className="mt-4 space-y-2.5 rounded-xl border border-[#ECEFF5] bg-[#F5F7FA] p-4 text-sm dark:border-[#243652] dark:bg-[#19273E]">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">Matrícula:</dt>
                  <dd className="font-mono font-semibold text-[#0F294A] tabular-nums dark:text-[#F1F5F9]">
                    ELOY2026001
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                    Data de nascimento:
                  </dt>
                  <dd className="font-semibold text-[#0F294A] tabular-nums dark:text-[#F1F5F9]">
                    15/05/2008
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">Senha inicial:</dt>
                  <dd className="font-mono font-semibold text-[#0F294A] tabular-nums dark:text-[#F1F5F9]">
                    123456
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={handleFillDemoCredentials}
                className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1769AA] dark:bg-[#1769AA] dark:hover:bg-[#1E7BC4]"
              >
                <span>Preencher conta demonstrativa</span>
              </button>

              <div className="mt-5 border-t border-[#ECEFF5] pt-4 dark:border-[#243652]">
                <p className="text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                  Conta de teste para Primeiro Acesso
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                  Para demonstrar o cadastro inicial de senha sem alterar a conta principal, utilize{' '}
                  <span className="font-mono font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                    ELOY2026002
                  </span>{' '}
                  · Nasc.{' '}
                  <span className="font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                    22/09/2008
                  </span>
                  .
                </p>
                <button
                  type="button"
                  onClick={handleFillFirstAccessTestAccount}
                  className="mt-2.5 min-h-[40px] w-full rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] px-3 py-2 text-xs font-semibold text-[#0F294A] transition-colors hover:bg-[#EAF3FC] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]"
                >
                  Testar Primeiro Acesso com ELOY2026002
                </button>
              </div>
            </div>

            <OfflineReadinessCard
              isOnline={isOnline}
              diagnostics={offlineDiagnostics}
              onVerify={onVerifyOffline}
              onRetry={onRetryOffline}
            />
          </aside>
        </div>
      </div>

      {/* About / Limitations Modal on Login */}
      {showLimitationsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F294A]/55 p-4 backdrop-blur-xs dark:bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-about-title"
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE4EE] bg-white p-6 shadow-xl dark:border-[#243652] dark:bg-[#121E31]">
            <h2
              id="login-about-title"
              className="text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]"
            >
              Sobre o Projeto — Eloy Conecta
            </h2>
            <p className="mt-1 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Protótipo acadêmico PWA · Escola Parceira
            </p>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#0F294A] dark:text-[#F1F5F9]">
              <li className="rounded-xl bg-[#F5F7FA] p-3 dark:bg-[#19273E]">
                Os dados ficam armazenados exclusivamente no navegador e dispositivo onde foram
                cadastrados (IndexedDB).
              </li>
              <li className="rounded-xl bg-[#F5F7FA] p-3 dark:bg-[#19273E]">
                Não há sincronização automática entre celular, computador ou outros navegadores.
              </li>
              <li className="rounded-xl bg-[#F5F7FA] p-3 dark:bg-[#19273E]">
                Limpar os dados do navegador ou desinstalar o aplicativo pode remover os registros
                locais.
              </li>
              <li className="rounded-xl bg-[#F5F7FA] p-3 dark:bg-[#19273E]">
                Não existe envio real de solicitações, mensagens, notas ou documentos para a
                secretaria verdadeira da escola.
              </li>
              <li className="rounded-xl bg-[#F5F7FA] p-3 dark:bg-[#19273E]">
                A demonstração utiliza apenas informações fictícias. Não informe dados pessoais
                reais ou CPF.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowLimitationsModal(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1769AA] dark:bg-[#1769AA] dark:hover:bg-[#1E7BC4]"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
