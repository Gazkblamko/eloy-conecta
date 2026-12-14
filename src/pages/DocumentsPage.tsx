import React, {useEffect, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  FilePlus2,
  Forward,
  PackageCheck,
  X,
} from 'lucide-react';
import type {DocumentRequest, DocumentStatus, DocumentType, StudentProfile} from '../data/types';
import {
  advanceDocumentRequestStatus,
  createDocumentRequest,
  DOCUMENT_STATUS_FLOW,
  formatDateTimeBR,
} from '../services/academicService';

interface DocumentsPageProps {
  student: StudentProfile;
  requests: DocumentRequest[];
  onRequestCreated: (req: DocumentRequest) => void;
  onRequestUpdated: (req: DocumentRequest) => void;
}

const DOCUMENT_TYPES: DocumentType[] = [
  'Declaração de matrícula',
  'Histórico escolar',
  'Declaração de frequência',
  'Declaração de conclusão',
  'Outros documentos',
];

function DocumentStatusLabel({status}: {status: DocumentStatus}) {
  if (status === 'Concluída') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>Concluída</span>
      </span>
    );
  }
  if (status === 'Disponível para retirada') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769AA] dark:text-[#5FA8F5]">
        <PackageCheck className="h-3.5 w-3.5" />
        <span>Disponível para retirada</span>
      </span>
    );
  }
  if (status === 'Em análise') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
        <Clock className="h-3.5 w-3.5" />
        <span>Em análise</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6A85] dark:text-[#9FB0C9]">
      <FileCheck2 className="h-3.5 w-3.5" />
      <span>Recebida</span>
    </span>
  );
}

export const DocumentsPage: React.FC<DocumentsPageProps> = ({
  student,
  requests,
  onRequestCreated,
  onRequestUpdated,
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

  const [tipo, setTipo] = useState<DocumentType>('Declaração de matrícula');
  const [observacoes, setObservacoes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdProtocol, setCreatedProtocol] = useState<DocumentRequest | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<DocumentRequest | null>(null);
  const [advancing, setAdvancing] = useState(false);

  const switchTab = (tab: 'novo' | 'lista') => {
    setActiveTab(tab);
    setSearchParams({tab});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await createDocumentRequest({
        studentId: student.id,
        nomeAluno: student.nomeCompleto,
        turma: student.turma,
        tipo,
        observacoes,
        existingProtocols: requests.map((r) => r.protocolo),
      });
      onRequestCreated(created);
      setCreatedProtocol(created);
      setObservacoes('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdvanceStatus = async (req: DocumentRequest) => {
    setAdvancing(true);
    try {
      const updated = await advanceDocumentRequestStatus(req);
      onRequestUpdated(updated);
      setSelectedRequest(updated);
    } finally {
      setAdvancing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]">
              Solicitação de Documentos
            </h2>
            <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Ambiente demonstrativo local · Nenhuma solicitação é enviada à secretaria verdadeira
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Seções de documentos"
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
              Solicitar documento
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
              Minhas solicitações ({requests.length})
            </button>
          </div>
        </div>
      </section>

      {activeTab === 'novo' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31] lg:col-span-7">
            <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Nova solicitação
            </h3>
            <p className="mt-1 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Selecione o tipo de documento escolar para registrar um protocolo local no dispositivo.
            </p>

            {/* Quick document type cards */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DOCUMENT_TYPES.map((docType) => (
                <button
                  key={docType}
                  type="button"
                  onClick={() => setTipo(docType)}
                  className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                    tipo === docType
                      ? 'border-[#1769AA] bg-[#EAF3FC] text-[#0F294A] dark:border-[#5FA8F5] dark:bg-[#173254] dark:text-[#F1F5F9]'
                      : 'border-[#DCE4EE] bg-[#F5F7FA] text-[#5A6A85] hover:bg-white hover:text-[#0F294A] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#9FB0C9] dark:hover:bg-[#223554] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {docType}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="doc-student-name"
                    className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Nome do aluno
                  </label>
                  <input
                    id="doc-student-name"
                    type="text"
                    value={student.nomeCompleto}
                    readOnly
                    className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] px-3.5 py-2 text-sm text-[#5A6A85] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#9FB0C9]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="doc-student-class"
                    className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                  >
                    Turma
                  </label>
                  <input
                    id="doc-student-class"
                    type="text"
                    value={student.turma}
                    readOnly
                    className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] px-3.5 py-2 text-sm text-[#5A6A85] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#9FB0C9]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="doc-type-select"
                  className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  Tipo de documento selecionado
                </label>
                <select
                  id="doc-type-select"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as DocumentType)}
                  className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                >
                  {DOCUMENT_TYPES.map((dt) => (
                    <option key={dt} value={dt}>
                      {dt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="doc-obs"
                  className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  Observações (finalidade ou informações adicionais)
                </label>
                <textarea
                  id="doc-obs"
                  rows={3}
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Ex: Solicito para inscrição em curso técnico ou atualização de passe estudantil."
                  className="w-full rounded-xl border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F294A] placeholder:text-[#8A98B0] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:placeholder:text-[#6E82A0]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1769AA] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0F294A] disabled:opacity-60 dark:hover:bg-[#1E7BC4]"
              >
                <FilePlus2 className="h-4 w-4" />
                <span>{submitting ? 'Registrando protocolo...' : 'Confirmar solicitação'}</span>
              </button>
            </form>
          </section>

          <aside className="space-y-4 lg:col-span-5">
            {createdProtocol ? (
              <div
                role="status"
                className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6 dark:border-emerald-800/70 dark:bg-[#121E31]"
              >
                <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <h3 className="text-base font-bold">Solicitação registrada com sucesso</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                  Seu pedido foi salvo localmente no IndexedDB. Utilize o número de protocolo abaixo
                  para acompanhar na aba “Minhas solicitações”.
                </p>

                <dl className="mt-4 space-y-2 rounded-xl bg-[#F5F7FA] p-4 text-xs dark:bg-[#19273E]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Protocolo:</dt>
                    <dd className="font-mono font-bold tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                      {createdProtocol.protocolo}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Documento:</dt>
                    <dd className="font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                      {createdProtocol.tipo}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Data e hora:</dt>
                    <dd className="font-semibold tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                      {formatDateTimeBR(createdProtocol.criadoEm)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Status atual:</dt>
                    <dd className="font-semibold text-[#1769AA] dark:text-[#5FA8F5]">
                      {createdProtocol.status}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => switchTab('lista')}
                    className="min-h-[42px] flex-1 rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1769AA] dark:bg-[#1769AA] dark:hover:bg-[#1E7BC4]"
                  >
                    Acompanhar em Minhas solicitações
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
                <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                  Como funciona este serviço
                </h3>
                <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                  <li>Escolha o tipo de documento escolar desejado e confirme o pedido.</li>
                  <li>
                    Um protocolo fictício único (ex: <span className="font-mono">ELOY-2026-XXXX</span>)
                    é gerado e armazenado no dispositivo.
                  </li>
                  <li>
                    Na aba “Minhas solicitações”, você pode abrir o protocolo e simular o avanço de
                    etapas para demonstração à banca ou equipe escolar.
                  </li>
                </ol>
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
                Minhas solicitações
              </h3>
              <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                Toque em uma solicitação para visualizar o histórico e simular a atualização de
                status
              </p>
            </div>
            <button
              type="button"
              onClick={() => switchTab('novo')}
              className="min-h-[40px] rounded-xl bg-[#1769AA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F294A] dark:hover:bg-[#1E7BC4]"
            >
              Nova solicitação
            </button>
          </div>

          {requests.length === 0 ? (
            <div className="mt-6 rounded-xl bg-[#F5F7FA] p-8 text-center dark:bg-[#19273E]">
              <p className="text-sm font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                Nenhuma solicitação registrada neste dispositivo
              </p>
              <p className="mt-1 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                Crie uma nova solicitação de documento para gerar seu primeiro protocolo.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#ECEFF5] dark:divide-[#243652]">
              {requests.map((req) => (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => setSelectedRequest(req)}
                  className="-mx-2 flex w-full flex-col gap-2 rounded-xl px-2 py-4 text-left transition-colors hover:bg-[#F5F7FA] dark:hover:bg-[#19273E] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                      {req.tipo}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                      <span className="font-mono font-semibold tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                        {req.protocolo}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{formatDateTimeBR(req.criadoEm)}</span>
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <DocumentStatusLabel status={req.status} />
                    <span className="text-xs font-semibold text-[#1769AA] dark:text-[#5FA8F5]">
                      Ver detalhes
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Detail & Status Simulation Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F294A]/55 p-4 backdrop-blur-xs dark:bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="doc-detail-title"
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE4EE] bg-white p-6 shadow-xl dark:border-[#243652] dark:bg-[#121E31]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold tabular-nums text-[#1769AA] dark:text-[#5FA8F5]">
                  Protocolo {selectedRequest.protocolo}
                </p>
                <h3
                  id="doc-detail-title"
                  className="mt-0.5 text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  {selectedRequest.tipo}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                aria-label="Fechar detalhes da solicitação"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5A6A85] hover:bg-[#F5F7FA] dark:text-[#9FB0C9] dark:hover:bg-[#19273E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 space-y-2 rounded-xl bg-[#F5F7FA] p-4 text-xs dark:bg-[#19273E]">
              <div className="flex justify-between gap-3">
                <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Aluno:</dt>
                <dd className="text-right font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                  {selectedRequest.nomeAluno}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Turma:</dt>
                <dd className="text-right font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                  {selectedRequest.turma}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Solicitado em:</dt>
                <dd className="font-semibold tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                  {formatDateTimeBR(selectedRequest.criadoEm)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Status atual:</dt>
                <dd>
                  <DocumentStatusLabel status={selectedRequest.status} />
                </dd>
              </div>
              {selectedRequest.observacoes && (
                <div className="border-t border-[#DCE4EE] pt-2 dark:border-[#243652]">
                  <dt className="text-[#5A6A85] dark:text-[#9FB0C9]">Observações:</dt>
                  <dd className="mt-1 text-[#0F294A] dark:text-[#F1F5F9]">
                    {selectedRequest.observacoes}
                  </dd>
                </div>
              )}
            </dl>

            {/* Status Progress Stepper */}
            <div className="mt-5">
              <p className="text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                Andamento demonstrativo
              </p>
              <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                {DOCUMENT_STATUS_FLOW.map((step, idx) => {
                  const currentIdx = DOCUMENT_STATUS_FLOW.indexOf(selectedRequest.status);
                  const reached = idx <= currentIdx;
                  return (
                    <div key={step} className="text-center">
                      <div
                        className={`h-1.5 rounded-full ${
                          reached
                            ? 'bg-[#1769AA] dark:bg-[#5FA8F5]'
                            : 'bg-[#DCE4EE] dark:bg-[#243652]'
                        }`}
                      />
                      <span
                        className={`mt-1 block text-[10px] leading-tight ${
                          reached
                            ? 'font-semibold text-[#0F294A] dark:text-[#F1F5F9]'
                            : 'text-[#8A98B0] dark:text-[#6E82A0]'
                        }`}
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 space-y-2 border-t border-[#ECEFF5] pt-3 dark:border-[#243652]">
                {selectedRequest.historicoStatus.map((item, idx) => (
                  <div key={`${item.status}-${idx}`} className="text-xs">
                    <p className="font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                      {item.status}{' '}
                      <span className="font-normal tabular-nums text-[#5A6A85] dark:text-[#9FB0C9]">
                        · {formatDateTimeBR(item.data)}
                      </span>
                    </p>
                    <p className="text-[#5A6A85] dark:text-[#9FB0C9]">{item.nota}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-between">
              {selectedRequest.status !== 'Concluída' ? (
                <button
                  type="button"
                  onClick={() => handleAdvanceStatus(selectedRequest)}
                  disabled={advancing}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1769AA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F294A] disabled:opacity-60 dark:hover:bg-[#1E7BC4]"
                >
                  <Forward className="h-4 w-4" />
                  <span>{advancing ? 'Atualizando...' : 'Simular avanço de status'}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Fluxo demonstrativo concluído
                </span>
              )}

              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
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
