import React from 'react';
import {Link} from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  FileText,
  GraduationCap,
  MessageSquare,
} from 'lucide-react';
import {StudentAvatar} from '../components/EloyLogo';
import type {Announcement, CalendarEvent, StudentProfile, SubjectGrade} from '../data/types';
import {
  CALENDAR_CATEGORY_META,
  calculateOverallAverage,
  formatDateBR,
  getSubjectStatus,
} from '../services/academicService';

interface DashboardPageProps {
  student: StudentProfile;
  grades: SubjectGrade[];
  events: CalendarEvent[];
  announcements: Announcement[];
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  student,
  grades,
  events,
  announcements,
}) => {
  const overallAvg = calculateOverallAverage(grades);
  const approvedCount = grades.filter((g) => getSubjectStatus(g) === 'Aprovado').length;
  const recoveryCount = grades.filter((g) => getSubjectStatus(g) === 'Em recuperação').length;
  const unreadCount = announcements.filter((a) => !a.lido).length;

  const todayIso = new Date().toISOString().slice(0, 10);
  const upcomingEvents = events.filter((ev) => ev.data >= todayIso).slice(0, 4);
  const displayedEvents = upcomingEvents.length > 0 ? upcomingEvents : events.slice(0, 4);

  const recentAnnouncements = [...announcements]
    .sort((a, b) => Number(a.lido) - Number(b.lido) || b.dataPublicacao.localeCompare(a.dataPublicacao))
    .slice(0, 3);

  const firstName = student.nomeCompleto.split(' ')[0];

  return (
    <div className="space-y-6">
      {/* Welcome Hero Card */}
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <StudentAvatar
              avatarId={student.avatarId}
              name={student.nomeCompleto}
              size={64}
              className="shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#5A6A85] dark:text-[#9FB0C9]">
                Bem-vindo de volta · Escola Parceira
              </p>
              <h2 className="mt-0.5 text-xl font-bold tracking-tight text-[#0F294A] sm:text-2xl dark:text-[#F1F5F9]">
                Olá, {firstName}
              </h2>
              <p className="mt-1 text-sm text-[#5A6A85] dark:text-[#9FB0C9]">
                {student.nomeCompleto} · {student.turma} · Ano letivo{' '}
                <span className="tabular-nums">{student.anoEscolar}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <Link
              to="/notas"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1769AA] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F294A] dark:hover:bg-[#1E7BC4] whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-4 w-4" />
              <span>Ver boletim</span>
            </Link>
            <Link
              to="/documentos"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] px-4 py-2 text-sm font-semibold text-[#0F294A] transition-colors hover:bg-[#EAF3FC] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554] whitespace-nowrap shrink-0"
            >
              <FileText className="h-4 w-4 text-[#1769AA] dark:text-[#5FA8F5]" />
              <span>Solicitar documento</span>
            </Link>
          </div>
        </div>

        {/* Academic Summary Row */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#ECEFF5] pt-5 dark:border-[#243652] lg:grid-cols-4">
          <div className="rounded-xl bg-[#F5F7FA] p-3.5 dark:bg-[#19273E]">
            <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">Média geral</p>
            <p className="mt-1 text-2xl font-bold text-[#0F294A] tabular-nums dark:text-[#F1F5F9]">
              {overallAvg.toFixed(1).replace('.', ',')}
            </p>
            <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">Escala 0 a 10</p>
          </div>
          <div className="rounded-xl bg-[#F5F7FA] p-3.5 dark:bg-[#19273E]">
            <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">Frequência demonstrativa</p>
            <p className="mt-1 text-2xl font-bold text-[#0F294A] tabular-nums dark:text-[#F1F5F9]">
              {student.frequencia.toFixed(1).replace('.', ',')}%
            </p>
            <p className="mt-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Regular (mín. 75%)
            </p>
          </div>
          <div className="rounded-xl bg-[#F5F7FA] p-3.5 dark:bg-[#19273E]">
            <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">Situação das matérias</p>
            <p className="mt-1 text-2xl font-bold text-[#0F294A] tabular-nums dark:text-[#F1F5F9]">
              {approvedCount}/{grades.length}
            </p>
            <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              {recoveryCount > 0 ? `${recoveryCount} em recuperação` : 'Todas aprovadas'}
            </p>
          </div>
          <div className="rounded-xl bg-[#F5F7FA] p-3.5 dark:bg-[#19273E]">
            <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">Avisos não lidos</p>
            <p className="mt-1 text-2xl font-bold text-[#1769AA] tabular-nums dark:text-[#5FA8F5]">
              {unreadCount}
            </p>
            <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              {unreadCount > 0 ? 'Novos comunicados' : 'Tudo em dia'}
            </p>
          </div>
        </div>
      </section>

      {/* Main 4 Service Shortcut Cards */}
      <section aria-labelledby="quick-services-heading">
        <h3
          id="quick-services-heading"
          className="mb-3 text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
        >
          Acesso rápido aos serviços
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/notas"
            className="group flex flex-col justify-between rounded-2xl border border-[#DCE4EE] bg-white p-5 transition-colors hover:border-[#1769AA] dark:border-[#243652] dark:bg-[#121E31] dark:hover:border-[#5FA8F5]"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3FC] text-[#1769AA] dark:bg-[#173254] dark:text-[#5FA8F5]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h4 className="mt-3.5 text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                Minhas notas
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                Boletim completo das 11 disciplinas com gráficos e simulação local.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769AA] transition-transform group-hover:translate-x-0.5 dark:text-[#5FA8F5]">
              Consultar notas <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            to="/calendario"
            className="group flex flex-col justify-between rounded-2xl border border-[#DCE4EE] bg-white p-5 transition-colors hover:border-[#1769AA] dark:border-[#243652] dark:bg-[#121E31] dark:hover:border-[#5FA8F5]"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3FC] text-[#1769AA] dark:bg-[#173254] dark:text-[#5FA8F5]">
                <Calendar className="h-5 w-5" />
              </div>
              <h4 className="mt-3.5 text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                Calendário escolar
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                Provas, feriados, sábados letivos, entregas e reuniões escolares.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769AA] transition-transform group-hover:translate-x-0.5 dark:text-[#5FA8F5]">
              Abrir calendário <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            to="/documentos"
            className="group flex flex-col justify-between rounded-2xl border border-[#DCE4EE] bg-white p-5 transition-colors hover:border-[#1769AA] dark:border-[#243652] dark:bg-[#121E31] dark:hover:border-[#5FA8F5]"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3FC] text-[#1769AA] dark:bg-[#173254] dark:text-[#5FA8F5]">
                <FileText className="h-5 w-5" />
              </div>
              <h4 className="mt-3.5 text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                Solicitar documentos
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                Declaração de matrícula, histórico escolar e acompanhamento por protocolo.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769AA] transition-transform group-hover:translate-x-0.5 dark:text-[#5FA8F5]">
              Solicitar agora <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            to="/suporte"
            className="group flex flex-col justify-between rounded-2xl border border-[#DCE4EE] bg-white p-5 transition-colors hover:border-[#1769AA] dark:border-[#243652] dark:bg-[#121E31] dark:hover:border-[#5FA8F5]"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3FC] text-[#1769AA] dark:bg-[#173254] dark:text-[#5FA8F5]">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h4 className="mt-3.5 text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                Fale com a escola
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                Atendimento escolar simulado para dúvidas acadêmicas e secretaria.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769AA] transition-transform group-hover:translate-x-0.5 dark:text-[#5FA8F5]">
              Enviar mensagem <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* Two-column section: Upcoming Events + Recent Announcements */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Upcoming Events */}
        <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Próximos eventos
            </h3>
            <Link
              to="/calendario"
              className="text-xs font-semibold text-[#1769AA] hover:underline dark:text-[#5FA8F5] whitespace-nowrap shrink-0"
            >
              Ver calendário completo
            </Link>
          </div>

          <div className="mt-4 divide-y divide-[#ECEFF5] dark:divide-[#243652]">
            {displayedEvents.map((ev) => {
              const meta = CALENDAR_CATEGORY_META[ev.categoria];
              return (
                <Link
                  key={ev.id}
                  to={`/calendario?date=${ev.data}`}
                  className="-mx-2 flex items-start justify-between gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-[#F5F7FA] dark:hover:bg-[#19273E]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                      {ev.titulo}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                      <span className="tabular-nums">{formatDateBR(ev.data)}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{ev.horario}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{meta.label}</span>
                    </p>
                  </div>
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${meta.dotClass}`}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recent Announcements */}
        <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                Avisos recentes
              </h3>
              {unreadCount > 0 && (
                <span className="text-xs font-semibold tabular-nums text-[#1769AA] dark:text-[#5FA8F5]">
                  {unreadCount} não lido{unreadCount > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <Link
              to="/avisos"
              className="text-xs font-semibold text-[#1769AA] hover:underline dark:text-[#5FA8F5] whitespace-nowrap shrink-0"
            >
              Todos os avisos
            </Link>
          </div>

          <div className="mt-4 divide-y divide-[#ECEFF5] dark:divide-[#243652]">
            {recentAnnouncements.map((ann) => (
              <Link
                key={ann.id}
                to={`/avisos?id=${ann.id}`}
                className="-mx-2 block rounded-xl px-2 py-3 transition-colors hover:bg-[#F5F7FA] dark:hover:bg-[#19273E]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                      {ann.titulo}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                      {ann.resumo}
                    </p>
                    <p className="mt-1 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                      <span>{ann.categoria}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{formatDateBR(ann.dataPublicacao)}</span>
                      {!ann.lido && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="font-semibold text-[#1769AA] dark:text-[#5FA8F5]">
                            Não lido
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                  <Bell
                    className={`mt-1 h-4 w-4 shrink-0 ${
                      ann.lido
                        ? 'text-[#8A98B0] dark:text-[#6E82A0]'
                        : 'text-[#1769AA] dark:text-[#5FA8F5]'
                    }`}
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
