import React, {useEffect, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {CheckCircle2, Clock, MessageSquarePlus, Send, X} from 'lucide-react';
import type {StudentProfile, SupportCategory, SupportStatus, SupportTicket} from '../data/types';
import {
  createSupportTicket,
  formatDateTimeBR,
  simulateSupportReply,
} from '../services/academicService';

interface SupportPageProps {
  student: StudentProfile;
  tickets: SupportTicket[];
  onTicketCreated: (ticket: SupportTicket) => void;
  onTicketUpdated: (ticket: SupportTicket) => void;
}

const SUPPORT_CATEGORIES: SupportCategory[] = [
  'Dúvidas acadêmicas',
  'Documentação',
  'Secretaria',
  'Calendário escolar',
  'Outros assuntos',
];

function SupportStatusLabel({status}: {status: SupportStatus}) {
  if (status === 'Respondido') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>Respondido</span>
      </span>
    );
  }
  if (status === 'Em atendimento') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
        <Clock className="h-3.5 w-3.5" />
        <span>Em atendimento</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769AA] dark:text-[#5FA8F5]">
      <Send className="h-3.5 w-3.5" />
      <span>Enviado</span>
    </span>
  );
}

export const SupportPage: React.FC<SupportPageProps> = ({
  student,
  tickets,
  onTicketCreated,
  onTicketUpdated,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<'novo' | 'lista'>(
    tabParam === 'lista' ? 'lista' : 'novo',
  );

  useEffect(() => {
    if (tabParam === 'lista' || tabParam === 'novo') {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const [categoria, setCategoria] = useState<SupportCategory>('Dúvidas acadêmicas');
  const [assunto, setAssunto] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<SupportTicket | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [simulatingReply, setSimulatingReply] = useState(false);

  const switchTab = (tab: 'novo' | 'lista') => {
    setActiveTab(tab);
    setSearchParams({tab});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (assunto.trim().length < 4) {
      setErrorMsg('Informe um assunto descritivo (mínimo 4 caracteres).');
      return;
    }
    if (mensagem.trim().length < 10) {
      setErrorMsg('Descreva sua dúvida ou solicitação com pelo menos 10 caracteres.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createSupportTicket({
        studentId: student.id,
        categoria,
        assunto,
        mensagem,
        existingProtocols: tickets.map((t) => t.protocolo),
      });
      onTicketCreated(created);
      setCreatedTicket(created);
      setAssunto('');
      setMensagem('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulateReply = async (ticket: SupportTicket) => {
    setSimulatingReply(true);
    try {
      const updated = await simulateSupportReply(ticket);
      onTicketUpdated(updated);
      setSelectedTicket(updated);
    } finally {
      setSimulatingReply(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]">
              Fale com a Escola
            </h2>
            <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Atendimento escolar simulado localmente · Sem uso de WhatsApp, e-mail ou servidor
              externo
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Opções de atendimento escolar"
            className="grid grid-cols-2 gap-1 rounded-xl bg-[#F5F7FA] p-1 dark:bg-[#19273E] sm:w-80"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'novo'}
              onClick={() => switchTab('novo')}
              className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                activeTab === 'novo'
                  ? 'bg-white text-[#0F294A] shadow-xs dark:bg-[#121E31] dark:text-[#F1F5F9]'
                  : 'text-[#5A6A85] hover:text-[#0F294A] dark:text-[#9FB0C9] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Nova mensagem
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'lista'}
              onClick={() => switchTab('lista')}
              className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold tabular-nums transition-colors ${
                activeTab === 'lista'
                  ? 'bg-white text-[#0F294A] shadow-xs dark:bg-[#121E31] dark:text-[#F1F5F9]'
                  : 'text-[#5A6A85] hover:text-[#0F294A] dark:text-[#9FB0C9] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Meus atendimentos ({tickets.length})
            </button>
          </div>
        </div>
      </section>

      {activeTab === 'novo' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31] lg:col-span-7">
            <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Enviar mensagem escolar
            </h3>
            <p className="mt-1 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Preencha o formulário para registrar um atendimento demonstrativo no IndexedDB.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  {errorMsg}
                </div>
              )}

              <div>
                <label
                  htmlFor="sup-category"
                  className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  Categoria do atendimento
                </label>
                <select
                  id="sup-category"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value as SupportCategory)}
                  className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                >
                  {SUPPORT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="sup-subject"
                  className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  Assunto
                </label>
                <input
                  id="sup-subject"
                  type="text"
                  value={assunto}
                  onChange={(e) => setAssunto(e.target.value)}
                  placeholder="Ex: Dúvida sobre data do simulado de Física"
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2 text-sm text-[#0F294A] placeholder:text-[#8A98B0] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:placeholder:text-[#6E82A0]"
                />
              </div>

              <div>
                <label
                  htmlFor="sup-message"
                  className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  Descrição da mensagem
                </label>
                <textarea
                  id="sup-message"
                  rows={4}
                  value={mensagem}
                  onChange={(e) => setMensagem(e.target.value)}
                  placeholder="Descreva sua dúvida ou solicitação para a escola..."
                  required
                  className="w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F294A] placeholder:text-[#8A98B0] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:placeholder:text-[#6E82A0]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1769AA] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0F294A] disabled:opacity-60 dark:hover:bg-[#1E7BC4]"
              >
                <MessageSquarePlus className="h-4 w-4" />
                <span>{submitting ? 'Registrando mensagem...' : 'Enviar mensagem'}</span>
              </button>
            </form>
          </section>

          <aside className="space-y-4 lg:col-span-5">
            {createdTicket ? (
              <div
                role="status"
                className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6 dark:border-emerald-800/70 dark:bg-[#121E31]"
              >
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <h3 className="text-base font-bold">Mensagem registrada localmente</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                  Seu atendimento foi salvo no dispositivo e pode ser acompanhado na aba “Meus
                  atendimentos”.
                </p>
                <dl className="mt-4 space-y-2 rounded-xl bg-[#F5F7FA] p-4 text-xs dark:bg-[#19273E]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Protocolo:</dt>
                    <dd className="font-mono font-bold tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                      {createdTicket.protocolo}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Categoria:</dt>
                    <dd className="font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                      {createdTicket.categoria}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Status:</dt>
                    <dd className="font-semibold text-[#1769AA] dark:text-[#5FA8F5]">
                      {createdTicket.status}
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => switchTab('lista')}
                  className="mt-4 min-h-[42px] w-full rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1769AA] dark:bg-[#1769AA] dark:hover:bg-[#1E7BC4]"
                >
                  Ver em Meus atendimentos
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
                <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                  Informações sobre o suporte
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                  Este canal demonstra como os estudantes da Escola Parceira poderiam registrar
                  dúvidas para a coordenação ou secretaria sem depender de aplicativos terceiros.
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                  Na aba “Meus atendimentos”, também é possível visualizar exemplos respondidos e
                  simular uma resposta local durante a apresentação.
                </p>
              </div>
            )}
          </aside>
        </div>
      )}

      {activeTab === 'lista' && (
        <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                Meus Atendimentos
              </h3>
              <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                Selecione um atendimento para ler a mensagem completa e a resposta demonstrativa
              </p>
            </div>
            <button
              type="button"
              onClick={() => switchTab('novo')}
              className="min-h-[40px] rounded-xl bg-[#1769AA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F294A] dark:hover:bg-[#1E7BC4]"
            >
              Nova mensagem
            </button>
          </div>

          {tickets.length === 0 ? (
            <div className="mt-6 rounded-xl bg-[#F5F7FA] p-8 text-center dark:bg-[#19273E]">
              <p className="text-sm font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                Nenhum atendimento enviado ainda
              </p>
              <p className="mt-1 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                Envie sua primeira mensagem na aba “Nova mensagem”.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#ECEFF5] dark:divide-[#243652]">
              {tickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTicket(t)}
                  className="-mx-2 flex w-full flex-col gap-2 rounded-xl px-2 py-4 text-left transition-colors hover:bg-[#F5F7FA] dark:hover:bg-[#19273E] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                      {t.assunto}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                      <span>{t.categoria}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono font-semibold tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                        {t.protocolo}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{formatDateTimeBR(t.criadoEm)}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                    <SupportStatusLabel status={t.status} />
                    <span className="text-xs font-semibold text-[#1769AA] dark:text-[#5FA8F5]">
                      Abrir
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F294A]/55 p-4 backdrop-blur-xs dark:bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ticket-detail-title"
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE4EE] bg-white p-6 shadow-xl dark:border-[#243652] dark:bg-[#121E31]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold tabular-nums text-[#1769AA] dark:text-[#5FA8F5]">
                  {selectedTicket.protocolo} · {selectedTicket.categoria}
                </p>
                <h3
                  id="ticket-detail-title"
                  className="mt-0.5 text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  {selectedTicket.assunto}
                </h3>
                <p className="mt-1 text-xs tabular-nums text-[#5A6A85] dark:text-[#9FB0C9]">
                  Enviado em {formatDateTimeBR(selectedTicket.criadoEm)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                aria-label="Fechar atendimento"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5A6A85] hover:bg-[#F5F7FA] dark:text-[#9FB0C9] dark:hover:bg-[#19273E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-[#F5F7FA] p-4 dark:bg-[#19273E]">
              <p className="text-xs font-semibold text-[#5A6A85] dark:text-[#9FB0C9]">
                Sua mensagem
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#0F294A] dark:text-[#F1F5F9]">
                {selectedTicket.mensagem}
              </p>
            </div>

            {selectedTicket.respostaSimulada ? (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/40">
                <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                  {selectedTicket.respostaSimulada.autor} ·{' '}
                  <span className="tabular-nums">
                    {formatDateTimeBR(selectedTicket.respostaSimulada.data)}
                  </span>
                </p>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-emerald-950 dark:text-emerald-100">
                  {selectedTicket.respostaSimulada.texto}
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-[#DCE4EE] bg-[#EAF3FC] p-4 text-xs text-[#0F294A] dark:border-[#294B77] dark:bg-[#173254] dark:text-[#F1F5F9]">
                Aguardando resposta demonstrativa. Como não há servidor real, você pode simular o
                retorno da secretaria abaixo para fins de apresentação.
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-between">
              {selectedTicket.status !== 'Respondido' ? (
                <button
                  type="button"
                  onClick={() => handleSimulateReply(selectedTicket)}
                  disabled={simulatingReply}
                  className="min-h-[44px] rounded-xl bg-[#1769AA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F294A] dark:hover:bg-[#1E7BC4]"
                >
                  {simulatingReply ? 'Simulando...' : 'Simular resposta da secretaria'}
                </button>
              ) : (
                <SupportStatusLabel status={selectedTicket.status} />
              )}
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="min-h-[44px] rounded-xl border border-[#DCE4EE] bg-white px-4 py-2 text-xs font-semibold text-[#0F294A] hover:bg-[#F5F7FA] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
