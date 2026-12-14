import React, {useMemo, useState} from 'react';
import {AlertCircle, CheckCircle2, Clock, Edit3, Search, X} from 'lucide-react';
import type {AcademicStatus, SubjectGrade} from '../data/types';
import {
  calculateOverallAverage,
  calculateSubjectAverage,
  getSubjectStatus,
  PASSING_GRADE,
  updateSubjectGradesLocally,
} from '../services/academicService';

interface GradesPageProps {
  grades: SubjectGrade[];
  onGradeUpdated: (updated: SubjectGrade) => void;
}

type StatusFilter = 'Todas' | AcademicStatus;

function StatusIndicator({status}: {status: AcademicStatus}) {
  if (status === 'Aprovado') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>Aprovado</span>
      </span>
    );
  }
  if (status === 'Em recuperação') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>Em recuperação</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769AA] dark:text-[#5FA8F5]">
      <Clock className="h-3.5 w-3.5 shrink-0" />
      <span>Cursando</span>
    </span>
  );
}

function formatGradeValue(val: number | null): string {
  if (val === null || Number.isNaN(val)) return '—';
  return val.toFixed(1).replace('.', ',');
}

export const GradesPage: React.FC<GradesPageProps> = ({grades, onGradeUpdated}) => {
  const [filter, setFilter] = useState<StatusFilter>('Todas');
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<SubjectGrade | null>(null);

  // Edit modal form state
  const [editB1, setEditB1] = useState('');
  const [editB2, setEditB2] = useState('');
  const [editB3, setEditB3] = useState('');
  const [editB4, setEditB4] = useState('');
  const [editObs, setEditObs] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const overallAverage = useMemo(() => calculateOverallAverage(grades), [grades]);

  const bimesterAverages = useMemo(() => {
    const keys: Array<'b1' | 'b2' | 'b3' | 'b4'> = ['b1', 'b2', 'b3', 'b4'];
    return keys.map((key, idx) => {
      const vals = grades
        .map((g) => g[key])
        .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v));
      const avg = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      return {
        label: `${idx + 1}º Bim`,
        avg: Number(avg.toFixed(1)),
      };
    });
  }, [grades]);

  const filteredGrades = useMemo(() => {
    return grades.filter((g) => {
      const status = getSubjectStatus(g);
      const matchesStatus = filter === 'Todas' || status === filter;
      const matchesSearch =
        search.trim().length === 0 ||
        g.nome.toLowerCase().includes(search.trim().toLowerCase()) ||
        g.professor.toLowerCase().includes(search.trim().toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [grades, filter, search]);

  const openEditor = (subject: SubjectGrade) => {
    setSelectedSubject(subject);
    setEditB1(subject.b1 !== null ? String(subject.b1) : '');
    setEditB2(subject.b2 !== null ? String(subject.b2) : '');
    setEditB3(subject.b3 !== null ? String(subject.b3) : '');
    setEditB4(subject.b4 !== null ? String(subject.b4) : '');
    setEditObs(subject.observacao);
    setEditError(null);
  };

  const parseInputGrade = (
    raw: string,
    label: string,
  ): {ok: true; val: number | null} | {ok: false; msg: string} => {
    const trimmed = raw.trim().replace(',', '.');
    if (trimmed === '') return {ok: true, val: null};
    const num = Number(trimmed);
    if (Number.isNaN(num) || num < 0 || num > 10) {
      return {
        ok: false,
        msg: `A nota do ${label} deve estar entre 0,0 e 10,0 (ou vazia para "Cursando").`,
      };
    }
    return {ok: true, val: Number(num.toFixed(1))};
  };

  const handleSaveGrades = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject) return;
    setEditError(null);

    const p1 = parseInputGrade(editB1, '1º bimestre');
    if (!p1.ok) return setEditError(p1.msg);
    const p2 = parseInputGrade(editB2, '2º bimestre');
    if (!p2.ok) return setEditError(p2.msg);
    const p3 = parseInputGrade(editB3, '3º bimestre');
    if (!p3.ok) return setEditError(p3.msg);
    const p4 = parseInputGrade(editB4, '4º bimestre');
    if (!p4.ok) return setEditError(p4.msg);

    setSaving(true);
    try {
      const updated: SubjectGrade = {
        ...selectedSubject,
        b1: p1.val,
        b2: p2.val,
        b3: p3.val,
        b4: p4.val,
        observacao: editObs.trim() || selectedSubject.observacao,
      };
      await updateSubjectGradesLocally(updated);
      onGradeUpdated(updated);
      setSelectedSubject(null);
    } catch {
      setEditError('Não foi possível salvar as notas no banco local IndexedDB.');
    } finally {
      setSaving(false);
    }
  };

  const statusCounts = useMemo(() => {
    const counts = {Aprovado: 0, 'Em recuperação': 0, Cursando: 0};
    for (const g of grades) {
      counts[getSubjectStatus(g)] += 1;
    }
    return counts;
  }, [grades]);

  return (
    <div className="space-y-6">
      {/* Summary & Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* SVG Bar Chart: Averages across 11 subjects */}
        <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31] lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                Desempenho por disciplina
              </h2>
              <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                Média final calculada automaticamente · Linha de aprovação em 6,0
              </p>
            </div>
            <p className="text-sm font-bold tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
              Média geral: {overallAverage.toFixed(1).replace('.', ',')}
            </p>
          </div>

          <div className="mt-4 overflow-x-auto">
            <svg
              viewBox="0 0 640 245"
              className="h-56 w-full min-w-[500px]"
              role="img"
              aria-label="Gráfico de barras com a média final de cada uma das 11 disciplinas"
            >
              {/* Grid lines */}
              {[0, 2, 4, 6, 8, 10].map((val) => {
                const y = 200 - (val / 10) * 170;
                const isPassing = val === PASSING_GRADE;
                return (
                  <g key={val}>
                    <line
                      x1="36"
                      y1={y}
                      x2="626"
                      y2={y}
                      className={
                        isPassing
                          ? 'stroke-amber-600 dark:stroke-amber-400'
                          : 'stroke-[#E6ECF3] dark:stroke-[#243652]'
                      }
                      strokeWidth={isPassing ? '1.5' : '1'}
                      strokeDasharray={isPassing ? '4 4' : undefined}
                    />
                    <text
                      x="28"
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      className={
                        isPassing
                          ? 'fill-amber-700 dark:fill-amber-400'
                          : 'fill-[#5A6A85] dark:fill-[#9FB0C9]'
                      }
                      fontWeight={isPassing ? '600' : '400'}
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {grades.map((g, idx) => {
                const avg = calculateSubjectAverage(g) ?? 0;
                const status = getSubjectStatus(g);
                const barWidth = 32;
                const gap = 20;
                const x = 48 + idx * (barWidth + gap);
                const barHeight = (avg / 10) * 170;
                const y = 200 - barHeight;
                const barClass =
                  status === 'Em recuperação'
                    ? 'fill-amber-600 dark:fill-amber-500'
                    : status === 'Cursando'
                      ? 'fill-[#1769AA] dark:fill-[#5FA8F5]'
                      : 'fill-[#0F294A] dark:fill-[#3B82C4]';
                const shortLabel = g.codigo.split('-')[0];

                return (
                  <g key={g.id} className="cursor-pointer" onClick={() => openEditor(g)}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={Math.max(barHeight, 2)}
                      rx="6"
                      className={barClass}
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      className="fill-[#0F294A] dark:fill-[#F1F5F9]"
                    >
                      {avg.toFixed(1)}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y="220"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      className="fill-[#5A6A85] dark:fill-[#9FB0C9]"
                    >
                      {shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* SVG Trend Chart: Bimester evolution + Status summary */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31] lg:col-span-5">
          <div>
            <h2 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Evolução por bimestre
            </h2>
            <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Média do estudante ao longo dos 4 bimestres
            </p>

            <div className="mt-4">
              <svg
                viewBox="0 0 360 155"
                className="h-40 w-full"
                role="img"
                aria-label="Gráfico de linha com a média por bimestre"
              >
                {[4, 6, 8, 10].map((val) => {
                  const y = 125 - ((val - 2) / 8) * 105;
                  return (
                    <g key={val}>
                      <line
                        x1="34"
                        y1={y}
                        x2="340"
                        y2={y}
                        className="stroke-[#ECEFF5] dark:stroke-[#243652]"
                        strokeWidth="1"
                      />
                      <text
                        x="26"
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        className="fill-[#5A6A85] dark:fill-[#9FB0C9]"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}
                {(() => {
                  const pts = bimesterAverages.map((b, i) => {
                    const x = 64 + i * 84;
                    const clamped = Math.max(2, Math.min(10, b.avg));
                    const y = 125 - ((clamped - 2) / 8) * 105;
                    return {...b, x, y};
                  });
                  const polyline = pts.map((p) => `${p.x},${p.y}`).join(' ');
                  return (
                    <>
                      <polyline
                        fill="none"
                        className="stroke-[#1769AA] dark:stroke-[#5FA8F5]"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={polyline}
                      />
                      {pts.map((p) => (
                        <g key={p.label}>
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="5"
                            className="fill-white stroke-[#0F294A] dark:fill-[#121E31] dark:stroke-[#5FA8F5]"
                            strokeWidth="2.5"
                          />
                          <text
                            x={p.x}
                            y={p.y - 10}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="700"
                            className="fill-[#0F294A] dark:fill-[#F1F5F9]"
                          >
                            {p.avg.toFixed(1)}
                          </text>
                          <text
                            x={p.x}
                            y="145"
                            textAnchor="middle"
                            fontSize="11"
                            className="fill-[#5A6A85] dark:fill-[#9FB0C9]"
                          >
                            {p.label}
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#ECEFF5] pt-4 text-center dark:border-[#243652]">
            <div className="rounded-xl bg-[#F5F7FA] p-2.5 dark:bg-[#19273E]">
              <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">Aprovado</p>
              <p className="mt-0.5 text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {statusCounts.Aprovado}
              </p>
            </div>
            <div className="rounded-xl bg-[#F5F7FA] p-2.5 dark:bg-[#19273E]">
              <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">Recuperação</p>
              <p className="mt-0.5 text-lg font-bold tabular-nums text-amber-700 dark:text-amber-400">
                {statusCounts['Em recuperação']}
              </p>
            </div>
            <div className="rounded-xl bg-[#F5F7FA] p-2.5 dark:bg-[#19273E]">
              <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">Cursando</p>
              <p className="mt-0.5 text-lg font-bold tabular-nums text-[#1769AA] dark:text-[#5FA8F5]">
                {statusCounts.Cursando}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Filter & Search Bar */}
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Boletim das 11 disciplinas
            </h2>
            <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Selecione qualquer disciplina para consultar detalhes ou editar notas localmente no
              IndexedDB
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A6A85] dark:text-[#9FB0C9]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar disciplina ou docente"
              aria-label="Buscar disciplina ou professor"
              className="min-h-[40px] w-full rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] pl-9 pr-3 text-xs text-[#0F294A] placeholder:text-[#8A98B0] focus:border-[#1769AA] focus:bg-white focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:placeholder:text-[#6E82A0] dark:focus:bg-[#19273E]"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por situação">
          {(['Todas', 'Aprovado', 'Em recuperação', 'Cursando'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filter === tab
                  ? 'bg-[#0F294A] text-white dark:bg-[#1769AA]'
                  : 'bg-[#F5F7FA] text-[#5A6A85] hover:bg-[#EAF3FC] hover:text-[#0F294A] dark:bg-[#19273E] dark:text-[#9FB0C9] dark:hover:bg-[#223554] dark:hover:text-[#F1F5F9]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="mt-5 hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCE4EE] text-xs font-semibold text-[#5A6A85] dark:border-[#243652] dark:text-[#9FB0C9]">
                <th className="py-3 pr-4">Disciplina</th>
                <th className="px-3 py-3 text-right">1º Bim</th>
                <th className="px-3 py-3 text-right">2º Bim</th>
                <th className="px-3 py-3 text-right">3º Bim</th>
                <th className="px-3 py-3 text-right">4º Bim</th>
                <th className="px-3 py-3 text-right">Média</th>
                <th className="px-3 py-3">Situação</th>
                <th className="py-3 pl-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFF5] dark:divide-[#243652]">
              {filteredGrades.map((g) => {
                const avg = calculateSubjectAverage(g);
                const status = getSubjectStatus(g);
                return (
                  <tr
                    key={g.id}
                    className="transition-colors hover:bg-[#F5F7FA] dark:hover:bg-[#19273E]"
                  >
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-[#0F294A] dark:text-[#F1F5F9]">{g.nome}</p>
                      <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">{g.professor}</p>
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                      {formatGradeValue(g.b1)}
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                      {formatGradeValue(g.b2)}
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                      {formatGradeValue(g.b3)}
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                      {formatGradeValue(g.b4)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-bold tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                      {formatGradeValue(avg)}
                    </td>
                    <td className="px-3 py-3.5">
                      <StatusIndicator status={status} />
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEditor(g)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DCE4EE] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F294A] transition-colors hover:bg-[#EAF3FC] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554] whitespace-nowrap"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[#1769AA] dark:text-[#5FA8F5]" />
                        <span>Detalhes / Editar</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="mt-4 space-y-3 md:hidden">
          {filteredGrades.map((g) => {
            const avg = calculateSubjectAverage(g);
            const status = getSubjectStatus(g);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => openEditor(g)}
                className="w-full rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] p-4 text-left transition-colors hover:border-[#1769AA] dark:border-[#243652] dark:bg-[#19273E] dark:hover:border-[#5FA8F5]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                      {g.nome}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                      {g.professor}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[#5A6A85] dark:text-[#9FB0C9]">Média</p>
                    <p className="text-base font-bold tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                      {formatGradeValue(avg)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2 rounded-lg bg-white p-2.5 text-center text-xs dark:bg-[#121E31]">
                  <div>
                    <span className="block text-[10px] text-[#5A6A85] dark:text-[#9FB0C9]">
                      1º Bim
                    </span>
                    <strong className="tabular-nums dark:text-[#F1F5F9]">
                      {formatGradeValue(g.b1)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#5A6A85] dark:text-[#9FB0C9]">
                      2º Bim
                    </span>
                    <strong className="tabular-nums dark:text-[#F1F5F9]">
                      {formatGradeValue(g.b2)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#5A6A85] dark:text-[#9FB0C9]">
                      3º Bim
                    </span>
                    <strong className="tabular-nums dark:text-[#F1F5F9]">
                      {formatGradeValue(g.b3)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#5A6A85] dark:text-[#9FB0C9]">
                      4º Bim
                    </span>
                    <strong className="tabular-nums dark:text-[#F1F5F9]">
                      {formatGradeValue(g.b4)}
                    </strong>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <StatusIndicator status={status} />
                  <span className="text-xs font-semibold text-[#1769AA] dark:text-[#5FA8F5]">
                    Editar notas
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {filteredGrades.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-sm font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Nenhuma disciplina encontrada
            </p>
            <p className="mt-1 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Ajuste o filtro ou o termo de busca para visualizar as notas.
            </p>
          </div>
        )}
      </section>

      {/* Subject Detail & Local Grade Editor Modal */}
      {selectedSubject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F294A]/55 p-4 backdrop-blur-xs dark:bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="grade-editor-title"
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE4EE] bg-white p-6 shadow-xl dark:border-[#243652] dark:bg-[#121E31]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#5A6A85] dark:text-[#9FB0C9]">
                  {selectedSubject.codigo} · Carga horária {selectedSubject.cargaHoraria}h ·{' '}
                  {selectedSubject.faltas} faltas
                </p>
                <h3
                  id="grade-editor-title"
                  className="mt-0.5 text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  {selectedSubject.nome}
                </h3>
                <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                  {selectedSubject.professor}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSubject(null)}
                aria-label="Fechar detalhes da disciplina"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5A6A85] hover:bg-[#F5F7FA] dark:text-[#9FB0C9] dark:hover:bg-[#19273E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveGrades} className="mt-5 space-y-4">
              {editError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  {editError}
                </div>
              )}

              <div className="rounded-xl border border-[#BBD9F7] bg-[#EAF3FC] p-3 text-xs text-[#0F294A] dark:border-[#294B77] dark:bg-[#173254] dark:text-[#F1F5F9]">
                Edição local para demonstração: altere qualquer bimestre (0 a 10) ou deixe em branco
                para simular status “Cursando”. Os gráficos e médias são recalculados e salvos no
                IndexedDB.
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  {id: 'b1', label: '1º Bimestre', val: editB1, set: setEditB1},
                  {id: 'b2', label: '2º Bimestre', val: editB2, set: setEditB2},
                  {id: 'b3', label: '3º Bimestre', val: editB3, set: setEditB3},
                  {id: 'b4', label: '4º Bimestre', val: editB4, set: setEditB4},
                ].map((field) => (
                  <div key={field.id}>
                    <label
                      htmlFor={`grade-${field.id}`}
                      className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                    >
                      {field.label}
                    </label>
                    <input
                      id={`grade-${field.id}`}
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={field.val}
                      onChange={(e) => field.set(e.target.value)}
                      placeholder="0.0"
                      className="min-h-[44px] w-full rounded-xl border border-[#DCE4EE] bg-white px-3 py-2 text-sm tabular-nums text-[#0F294A] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label
                  htmlFor="grade-obs"
                  className="mb-1 block text-xs font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  Observação pedagógica (demonstrativa)
                </label>
                <textarea
                  id="grade-obs"
                  rows={2}
                  value={editObs}
                  onChange={(e) => setEditObs(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE4EE] bg-white px-3 py-2 text-sm text-[#0F294A] focus:border-[#1769AA] focus:outline-none dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9]"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedSubject(null)}
                  className="min-h-[44px] rounded-xl border border-[#DCE4EE] bg-white px-4 py-2 text-sm font-medium text-[#0F294A] hover:bg-[#F5F7FA] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] rounded-xl bg-[#1769AA] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0F294A] disabled:opacity-60 dark:hover:bg-[#1E7BC4]"
                >
                  {saving ? 'Salvando...' : 'Salvar notas locais'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
