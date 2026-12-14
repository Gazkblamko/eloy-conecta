import React, {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  LogOut,
  Moon,
  RotateCcw,
  Save,
  Sun,
} from 'lucide-react';
import {ConfirmDialog} from '../components/ConfirmDialog';
import {AVATAR_OPTIONS, StudentAvatar} from '../components/EloyLogo';
import {OfflineReadinessCard, PWAInstallButton} from '../components/PWAControls';
import type {StudentProfile} from '../data/types';
import {maskMatricula} from '../services/academicService';
import {
  changeCurrentPassword,
  formatBirthDateMask,
  formatIsoDateToBR,
  parseBirthDateToIso,
} from '../services/authService';
import type {OfflineDiagnostics} from '../services/pwaService';
import type {ThemeMode} from '../services/themeService';
import {resetDemoDatabase, saveStudentProfile} from '../storage/db';

interface ProfilePageProps {
  student: StudentProfile;
  isOnline: boolean;
  offlineDiagnostics: OfflineDiagnostics;
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  onVerifyOffline: () => Promise<OfflineDiagnostics>;
  onRetryOffline: () => Promise<OfflineDiagnostics>;
  onProfileUpdated: (updated: StudentProfile) => void;
  onDemoReset: () => Promise<void>;
  onLogout: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  student,
  isOnline,
  offlineDiagnostics,
  theme,
  onSetTheme,
  onVerifyOffline,
  onRetryOffline,
  onProfileUpdated,
  onDemoReset,
  onLogout,
}) => {
  const [revealMatricula, setRevealMatricula] = useState(false);

  // Profile edit form
  const [nomeCompleto, setNomeCompleto] = useState(student.nomeCompleto);
  const [birthDateBR, setBirthDateBR] = useState(formatIsoDateToBR(student.dataNascimento));
  const [turma, setTurma] = useState(student.turma);
  const [turno, setTurno] = useState(student.turno);
  const [avatarId, setAvatarId] = useState(student.avatarId);
  const [profileMsg, setProfileMsg] = useState<{type: 'ok' | 'err'; text: string} | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Sync form fields when student changes (e.g., after demo reset)
  useEffect(() => {
    setNomeCompleto(student.nomeCompleto);
    setBirthDateBR(formatIsoDateToBR(student.dataNascimento));
    setTurma(student.turma);
    setTurno(student.turno);
    setAvatarId(student.avatarId);
  }, [student]);

  // Password change form
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState<{type: 'ok' | 'err'; text: string} | null>(null);
  const [savingPass, setSavingPass] = useState(false);

  // Confirm dialogs
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    if (nomeCompleto.trim().length < 4) {
      setProfileMsg({type: 'err', text: 'Informe um nome completo fictício válido.'});
      return;
    }
    const isoBirth = parseBirthDateToIso(birthDateBR);
    if (!isoBirth) {
      setProfileMsg({type: 'err', text: 'Data de nascimento inválida. Use o formato DD/MM/AAAA.'});
      return;
    }

    setSavingProfile(true);
    try {
      const updated: StudentProfile = {
        ...student,
        nomeCompleto: nomeCompleto.trim(),
        dataNascimento: isoBirth,
        turma: turma.trim() || student.turma,
        turno: turno.trim() || student.turno,
        avatarId,
      };
      await saveStudentProfile(updated);
      onProfileUpdated(updated);
      setProfileMsg({
        type: 'ok',
        text: 'Dados demonstrativos atualizados e salvos localmente no IndexedDB.',
      });
    } catch {
      setProfileMsg({type: 'err', text: 'Erro ao salvar alterações no IndexedDB.'});
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (newPass !== confirmPass) {
      setPassMsg({type: 'err', text: 'A confirmação da nova senha não confere.'});
      return;
    }
    setSavingPass(true);
    try {
      const res = await changeCurrentPassword(student.id, currentPass, newPass);
      if (!res.ok) {
        setPassMsg({type: 'err', text: res.message});
        return;
      }
      onProfileUpdated(res.student);
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setPassMsg({type: 'ok', text: 'Senha local alterada com sucesso neste dispositivo.'});
    } finally {
      setSavingPass(false);
    }
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetDemoDatabase();
      await onDemoReset();
      setConfirmResetOpen(false);
      setProfileMsg({
        type: 'ok',
        text: 'Dados de demonstração padrão restaurados com sucesso no IndexedDB.',
      });
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Institutional Header Card */}
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <StudentAvatar avatarId={avatarId} name={nomeCompleto} size={68} className="shrink-0" />
            <div>
              <h2 className="text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]">
                {student.nomeCompleto}
              </h2>
              <p className="mt-0.5 text-sm text-[#5A6A85] dark:text-[#9FB0C9]">
                {student.turma} · Ano letivo{' '}
                <span className="tabular-nums">{student.anoEscolar}</span>
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                <span>
                  Matrícula:{' '}
                  <strong className="font-mono tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                    {revealMatricula ? student.matricula : maskMatricula(student.matricula)}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setRevealMatricula((p) => !p)}
                  className="inline-flex items-center gap-1 font-semibold text-[#1769AA] hover:underline dark:text-[#5FA8F5]"
                >
                  {revealMatricula ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Ocultar
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Mostrar
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <PWAInstallButton />
            <Link
              to="/sobre"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] px-3.5 py-2 text-xs font-semibold text-[#0F294A] hover:bg-[#EAF3FC] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]"
            >
              <Info className="h-4 w-4 text-[#1769AA] dark:text-[#5FA8F5]" />
              <span>Sobre o projeto</span>
            </Link>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-[#F5F7FA] p-3.5 text-xs text-[#5A6A85] dark:bg-[#19273E] dark:text-[#9FB0C9]">
          Instituição:{' '}
          <strong className="text-[#0F294A] dark:text-[#F1F5F9]">Escola Parceira</strong> · Dados
          armazenados apenas neste navegador e dispositivo.
        </div>
      </section>

      {/* Theme Appearance Setting */}
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Aparência do aplicativo
            </h3>
            <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Escolha entre o modo claro ou escuro. A preferência fica salva neste dispositivo.
            </p>
          </div>

          <div
            role="group"
            aria-label="Selecionar tema de exibição"
            className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F5F7FA] p-1 dark:bg-[#19273E] sm:w-72"
          >
            <button
              type="button"
              onClick={() => onSetTheme('light')}
              aria-pressed={theme === 'light'}
              className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                theme === 'light'
                  ? 'bg-white text-[#0F294A] shadow-xs'
                  : 'text-[#5A6A85] hover:text-[#0F294A] dark:text-[#9FB0C9] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <Sun className="h-4 w-4 text-amber-500" />
              <span>Modo claro</span>
            </button>
            <button
              type="button"
              onClick={() => onSetTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                theme === 'dark'
                  ? 'bg-[#121E31] text-[#F1F5F9] shadow-xs ring-1 ring-[#294B77]'
                  : 'text-[#5A6A85] hover:text-[#0F294A] dark:text-[#9FB0C9] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <Moon className="h-4 w-4 text-[#5FA8F5]" />
              <span>Modo escuro</span>
            </button>
          </div>
        </div>
      </section>

      {/* Edit Profile & Change Password */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31] lg:col-span-7">
          <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
            Editar informações demonstrativas
          </h3>
          <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
            Utilize apenas dados fictícios. As alterações são salvas no IndexedDB local.
          </p>

          <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
            {profileMsg && (
              <div
                role="status"
                className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-medium ${
                  profileMsg.type === 'ok'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-200'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{profileMsg.text}</span>
              </div>
            )}

            <div>
              <p className="mb-2 text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                Avatar ilustrativo local
              </p>
              <div className="flex flex-wrap gap-2.5">
                {AVATAR_OPTIONS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    aria-label={av.label}
                    className={`rounded-2xl border-2 p-1 transition-colors ${
                      avatarId === av.id
                        ? 'border-[#1769AA] dark:border-[#5FA8F5]'
                        : 'border-transparent'
                    }`}
                  >
                    <StudentAvatar avatarId={av.id} name={av.label} size={46} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="prof-name"
                className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
              >
                Nome completo fictício
              </label>
              <input
                id="prof-name"
                type="text"
                value={nomeCompleto}
                onChange={(e) => setNomeCompleto(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="prof-birth"
                  className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  Data de nascimento
                </label>
                <input
                  id="prof-birth"
                  type="text"
                  inputMode="numeric"
                  value={birthDateBR}
                  onChange={(e) => setBirthDateBR(formatBirthDateMask(e.target.value))}
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2 text-sm tabular-nums text-[#0F294A] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-class"
                  className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  Turma
                </label>
                <input
                  id="prof-class"
                  type="text"
                  value={turma}
                  onChange={(e) => setTurma(e.target.value)}
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-shift"
                  className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  Turno
                </label>
                <select
                  id="prof-shift"
                  value={turno}
                  onChange={(e) => setTurno(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                >
                  <option value="Matutino">Matutino</option>
                  <option value="Vespertino">Vespertino</option>
                  <option value="Noturno">Noturno</option>
                  <option value="Integral">Integral</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1769AA] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F294A] disabled:opacity-60 dark:hover:bg-[#1E7BC4]"
            >
              <Save className="h-4 w-4" />
              <span>{savingProfile ? 'Salvando...' : 'Salvar alterações'}</span>
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31] lg:col-span-5">
          <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
            Alterar senha local
          </h3>
          <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
            Atualize a senha demonstrativa armazenada neste navegador.
          </p>

          <form onSubmit={handleChangePassword} className="mt-4 space-y-3.5">
            {passMsg && (
              <div
                role="status"
                className={`rounded-xl border p-3 text-xs font-medium ${
                  passMsg.type === 'ok'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-200'
                }`}
              >
                {passMsg.text}
              </div>
            )}

            <div>
              <label
                htmlFor="pass-current"
                className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
              >
                Senha atual
              </label>
              <input
                id="pass-current"
                type="password"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
              />
            </div>

            <div>
              <label
                htmlFor="pass-new"
                className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
              >
                Nova senha (mínimo 6 caracteres)
              </label>
              <input
                id="pass-new"
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                required
                minLength={6}
                className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
              />
            </div>

            <div>
              <label
                htmlFor="pass-confirm"
                className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
              >
                Confirmar nova senha
              </label>
              <input
                id="pass-confirm"
                type="password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                required
                minLength={6}
                className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
              />
            </div>

            <button
              type="submit"
              disabled={savingPass}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1769AA] disabled:opacity-60 dark:bg-[#1769AA] dark:hover:bg-[#1E7BC4]"
            >
              <KeyRound className="h-4 w-4" />
              <span>{savingPass ? 'Atualizando...' : 'Alterar senha local'}</span>
            </button>
          </form>
        </section>
      </div>

      {/* Offline diagnostics & Account actions */}
      <OfflineReadinessCard
        isOnline={isOnline}
        diagnostics={offlineDiagnostics}
        onVerify={onVerifyOffline}
        onRetry={onRetryOffline}
      />

      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
        <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
          Controle da demonstração
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
          Restaure os dados fictícios originais após uma apresentação ou encerre sua sessão local.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] px-4 py-2.5 text-sm font-semibold text-[#0F294A] hover:bg-[#EAF3FC] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]"
          >
            <RotateCcw className="h-4 w-4 text-[#1769AA] dark:text-[#5FA8F5]" />
            <span>Restaurar dados de demonstração padrão</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmLogoutOpen(true)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-200 dark:hover:bg-rose-900/60"
          >
            <LogOut className="h-4 w-4" />
            <span>Sair da conta</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Restaurar dados de demonstração padrão"
        description="Todas as notas editadas, solicitações criadas, mensagens de suporte e senhas alteradas neste navegador voltarão ao estado inicial da demonstração. Deseja continuar?"
        confirmLabel="Restaurar padrão"
        variant="danger"
        loading={resetting}
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <ConfirmDialog
        open={confirmLogoutOpen}
        title="Sair da conta local"
        description="Deseja encerrar a sessão ativa e retornar para a tela de login? Seus dados permanecerão salvos no IndexedDB deste dispositivo."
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
