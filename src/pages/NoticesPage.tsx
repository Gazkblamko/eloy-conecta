import React, {useEffect, useMemo, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {Bell, CheckCheck, MailOpen, X} from 'lucide-react';
import type {Announcement} from '../data/types';
import {formatDateBR, markAnnouncementAsRead} from '../services/academicService';

interface NoticesPageProps {
  announcements: Announcement[];
  onAnnouncementUpdated: (updated: Announcement) => void;
}

export const NoticesPage: React.FC<NoticesPageProps> = ({
  announcements,
  onAnnouncementUpdated,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [selectedNotice, setSelectedNotice] = useState<Announcement | null>(null);

  const unreadCount = useMemo(
    () => announcements.filter((a) => !a.lido).length,
    [announcements],
  );

  const openNotice = async (notice: Announcement) => {
    setSelectedNotice(notice);
    if (!notice.lido) {
      const updated = await markAnnouncementAsRead(notice);
      onAnnouncementUpdated(updated);
      setSelectedNotice(updated);
    }
  };

  useEffect(() => {
    const idParam = searchParams.get('id');
    if (idParam) {
      const found = announcements.find((a) => a.id === idParam);
      if (found) {
        void openNotice(found);
        setSearchParams({}, {replace: true});
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const filtered = useMemo(() => {
    return announcements.filter((a) => {
      if (filter === 'unread') return !a.lido;
      if (filter === 'read') return a.lido;
      return true;
    });
  }, [announcements, filter]);

  const handleMarkAllRead = async () => {
    const unread = announcements.filter((a) => !a.lido);
    for (const ann of unread) {
      const updated = await markAnnouncementAsRead(ann);
      onAnnouncementUpdated(updated);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]">
              Avisos Escolares
            </h2>
            <p className="mt-0.5 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Comunicados institucionais demonstrativos ·{' '}
              <span className="font-semibold tabular-nums text-[#1769AA] dark:text-[#5FA8F5]">
                {unreadCount} não lido{unreadCount === 1 ? '' : 's'}
              </span>
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] px-3.5 py-2 text-xs font-semibold text-[#0F294A] hover:bg-[#EAF3FC] dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554]"
            >
              <CheckCheck className="h-4 w-4 text-[#1769AA] dark:text-[#5FA8F5]" />
              <span>Marcar todos como lidos</span>
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Filtrar avisos">
          {[
            {id: 'all' as const, label: `Todos (${announcements.length})`},
            {id: 'unread' as const, label: `Não lidos (${unreadCount})`},
            {id: 'read' as const, label: `Lidos (${announcements.length - unreadCount})`},
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                filter === tab.id
                  ? 'bg-[#0F294A] text-white dark:bg-[#1769AA]'
                  : 'bg-[#F5F7FA] text-[#5A6A85] hover:bg-[#EAF3FC] dark:bg-[#19273E] dark:text-[#9FB0C9] dark:hover:bg-[#223554]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-6 rounded-xl bg-[#F5F7FA] p-8 text-center dark:bg-[#19273E]">
            <p className="text-sm font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Nenhum aviso nesta categoria
            </p>
            <p className="mt-1 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Altere o filtro acima para visualizar outros comunicados escolares.
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#ECEFF5] dark:divide-[#243652]">
            {filtered.map((ann) => (
              <button
                key={ann.id}
                type="button"
                onClick={() => void openNotice(ann)}
                className="-mx-2 flex w-full items-start justify-between gap-4 rounded-xl px-2 py-4 text-left transition-colors hover:bg-[#F5F7FA] dark:hover:bg-[#19273E]"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                    <span>{ann.categoria}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">{formatDateBR(ann.dataPublicacao)}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{ann.autor}</span>
                    {!ann.lido && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="font-bold text-[#1769AA] dark:text-[#5FA8F5]">
                          Novo comunicado
                        </span>
                      </>
                    )}
                  </p>
                  <h3
                    className={`mt-1 text-sm sm:text-base ${
                      ann.lido
                        ? 'font-medium text-[#0F294A] dark:text-[#E2E8F0]'
                        : 'font-bold text-[#0F294A] dark:text-[#FFFFFF]'
                    }`}
                  >
                    {ann.titulo}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                    {ann.resumo}
                  </p>
                </div>

                <div className="mt-1 shrink-0">
                  {ann.lido ? (
                    <MailOpen className="h-4 w-4 text-[#8A98B0] dark:text-[#6E82A0]" />
                  ) : (
                    <Bell className="h-4 w-4 text-[#1769AA] dark:text-[#5FA8F5]" />
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Notice Reader Modal */}
      {selectedNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F294A]/55 p-4 backdrop-blur-xs dark:bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notice-reader-title"
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE4EE] bg-white p-6 shadow-xl dark:border-[#243652] dark:bg-[#121E31]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#5A6A85] dark:text-[#9FB0C9]">
                  {selectedNotice.categoria} ·{' '}
                  <span className="tabular-nums">{formatDateBR(selectedNotice.dataPublicacao)}</span>
                </p>
                <h3
                  id="notice-reader-title"
                  className="mt-1 text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  {selectedNotice.titulo}
                </h3>
                <p className="mt-1 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                  {selectedNotice.autor}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                aria-label="Fechar comunicado"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5A6A85] hover:bg-[#F5F7FA] dark:text-[#9FB0C9] dark:hover:bg-[#19273E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-[#F5F7FA] p-4 dark:bg-[#19273E]">
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#0F294A] dark:text-[#F1F5F9]">
                {selectedNotice.conteudo}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedNotice(null)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1769AA] dark:bg-[#1769AA] dark:hover:bg-[#1E7BC4]"
            >
              Fechar leitura
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
