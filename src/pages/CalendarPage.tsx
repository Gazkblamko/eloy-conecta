import React, {useMemo, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, MapPin} from 'lucide-react';
import type {CalendarCategory, CalendarEvent} from '../data/types';
import {CALENDAR_CATEGORY_META, formatDateBR} from '../services/academicService';

interface CalendarPageProps {
  events: CalendarEvent[];
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const CalendarPage: React.FC<CalendarPageProps> = ({events}) => {
  const [searchParams] = useSearchParams();
  const queryDate = searchParams.get('date');

  const initialDate = useMemo(() => {
    if (queryDate && /^\d{4}-\d{2}-\d{2}$/.test(queryDate)) {
      const [y, m] = queryDate.split('-').map(Number);
      return {year: y, month: m - 1, selected: queryDate};
    }
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      selected: toIsoDate(now.getFullYear(), now.getMonth(), now.getDate()),
    };
  }, [queryDate]);

  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);
  const [selectedDate, setSelectedDate] = useState(initialDate.selected);
  const [categoryFilter, setCategoryFilter] = useState<'all' | CalendarCategory>('all');

  const filteredEvents = useMemo(() => {
    if (categoryFilter === 'all') return events;
    return events.filter((ev) => ev.categoria === categoryFilter);
  }, [events, categoryFilter]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of filteredEvents) {
      const arr = map.get(ev.data) ?? [];
      arr.push(ev);
      map.set(ev.data, arr);
    }
    return map;
  }, [filteredEvents]);

  const daysGrid = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{day: number | null; iso: string | null}> = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push({day: null, iso: null});
    }
    for (let d = 1; d <= totalDays; d++) {
      cells.push({day: d, iso: toIsoDate(viewYear, viewMonth, d)});
    }
    while (cells.length % 7 !== 0) {
      cells.push({day: null, iso: null});
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const monthEvents = useMemo(
    () => filteredEvents.filter((ev) => ev.data.startsWith(monthPrefix)),
    [filteredEvents, monthPrefix],
  );

  const selectedDayEvents = eventsByDate.get(selectedDate) ?? [];

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDate(toIsoDate(now.getFullYear(), now.getMonth(), now.getDate()));
  };

  const todayIso = toIsoDate(
    new Date().getFullYear(),
    new Date().getMonth(),
    new Date().getDate(),
  );

  return (
    <div className="space-y-6">
      {/* Category Filter & Legend */}
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243652] dark:bg-[#121E31]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Calendário Letivo 2026
            </h2>
            <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Selecione um dia no calendário para visualizar atividades, provas, feriados e eventos
            </p>
          </div>
          <button
            type="button"
            onClick={goToday}
            className="min-h-[38px] rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] px-3.5 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-[#EAF3FC] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]"
          >
            Ir para hoje
          </button>
        </div>

        <div
          className="mt-4 flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filtrar eventos por categoria"
        >
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              categoryFilter === 'all'
                ? 'bg-[#0F294A] text-white dark:bg-[#1769AA]'
                : 'bg-[#F5F7FA] text-[#5A6A85] hover:bg-[#EAF3FC] dark:bg-[#19273E] dark:text-[#9FB0C9] dark:hover:bg-[#223554]'
            }`}
          >
            Todas as categorias
          </button>
          {(Object.keys(CALENDAR_CATEGORY_META) as CalendarCategory[]).map((cat) => {
            const meta = CALENDAR_CATEGORY_META[cat];
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#0F294A] text-white dark:bg-[#1769AA]'
                    : 'bg-[#F5F7FA] text-[#0F294A] hover:bg-[#EAF3FC] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} aria-hidden="true" />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Monthly Grid */}
        <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31] lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Mês anterior"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DCE4EE] bg-white text-[#0F294A] hover:bg-[#F5F7FA] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Próximo mês"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DCE4EE] bg-white text-[#0F294A] hover:bg-[#F5F7FA] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#5A6A85] dark:text-[#9FB0C9]">
            {WEEKDAYS.map((dayName) => (
              <div key={dayName} className="py-2">
                {dayName}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {daysGrid.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <div key={`empty-${idx}`} className="min-h-[52px]" />;
              }
              const dayEvents = eventsByDate.get(cell.iso) ?? [];
              const isSelected = cell.iso === selectedDate;
              const isToday = cell.iso === todayIso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso!)}
                  aria-label={`Dia ${cell.day}, ${dayEvents.length} evento(s)`}
                  className={`flex min-h-[54px] flex-col items-center justify-between rounded-xl border p-1.5 transition-colors ${
                    isSelected
                      ? 'border-[#1769AA] bg-[#EAF3FC] text-[#0F294A] dark:border-[#5FA8F5] dark:bg-[#173254] dark:text-[#F1F5F9]'
                      : isToday
                        ? 'border-[#0F294A]/40 bg-white text-[#0F294A] dark:border-[#5FA8F5]/50 dark:bg-[#121E31] dark:text-[#F1F5F9]'
                        : 'border-transparent bg-[#F5F7FA]/70 text-[#0F294A] hover:bg-[#EAF3FC]/60 dark:bg-[#19273E]/80 dark:text-[#F1F5F9] dark:hover:bg-[#223554]'
                  }`}
                >
                  <span
                    className={`text-xs tabular-nums ${
                      isSelected || isToday
                        ? 'font-bold text-[#0F294A] dark:text-[#F1F5F9]'
                        : 'font-medium'
                    }`}
                  >
                    {cell.day}
                  </span>

                  <div className="flex flex-wrap items-center justify-center gap-1">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <span
                        key={ev.id}
                        className={`h-2 w-2 rounded-full ${CALENDAR_CATEGORY_META[ev.categoria].dotClass}`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Date Events + Monthly List */}
        <aside className="space-y-5 lg:col-span-5">
          <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-[#1769AA] dark:text-[#5FA8F5]" />
              <h3 className="text-base font-semibold tabular-nums text-[#0F294A] dark:text-[#F1F5F9]">
                Eventos em {formatDateBR(selectedDate)}
              </h3>
            </div>

            {selectedDayEvents.length === 0 ? (
              <div className="mt-4 rounded-xl bg-[#F5F7FA] p-4 text-xs leading-relaxed text-[#5A6A85] dark:bg-[#19273E] dark:text-[#9FB0C9]">
                Nenhum evento ou avaliação registrada para esta data no filtro atual. Selecione um
                dia marcado no calendário para ver os detalhes.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {selectedDayEvents.map((ev) => {
                  const meta = CALENDAR_CATEGORY_META[ev.categoria];
                  return (
                    <div
                      key={ev.id}
                      className={`rounded-xl border p-4 ${meta.borderClass} ${meta.bgClass}`}
                    >
                      <p className="text-xs font-semibold text-[#5A6A85] dark:text-[#CBD5E1]">
                        {meta.label}
                      </p>
                      <h4 className={`mt-0.5 text-sm font-bold ${meta.textClass}`}>{ev.titulo}</h4>
                      <p className={`mt-1.5 text-xs leading-relaxed opacity-90 ${meta.textClass}`}>
                        {ev.descricao}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#5A6A85] dark:text-[#CBD5E1]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {ev.horario}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {ev.local}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
            <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Agenda de {MONTH_NAMES[viewMonth]}
            </h3>
            {monthEvents.length === 0 ? (
              <p className="mt-3 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                Sem eventos cadastrados para este mês no filtro selecionado.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#ECEFF5] dark:divide-[#243652]">
                {monthEvents.map((ev) => {
                  const meta = CALENDAR_CATEGORY_META[ev.categoria];
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedDate(ev.data)}
                      className="-mx-2 flex w-full items-start justify-between gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-[#F5F7FA] dark:hover:bg-[#19273E]"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                          {ev.titulo}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                          <span className="tabular-nums">{formatDateBR(ev.data)}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{meta.label}</span>
                        </p>
                      </div>
                      <span
                        className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${meta.dotClass}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};
