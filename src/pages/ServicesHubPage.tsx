import React from 'react';
import {Link} from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  ClipboardList,
  FilePlus2,
  Headphones,
  Info,
  MessageSquarePlus,
} from 'lucide-react';

interface ServicesHubPageProps {
  requestsCount: number;
  ticketsCount: number;
  unreadNoticesCount: number;
}

export const ServicesHubPage: React.FC<ServicesHubPageProps> = ({
  requestsCount,
  ticketsCount,
  unreadNoticesCount,
}) => {
  const items = [
    {
      title: 'Solicitar documentos',
      description:
        'Peça declaração de matrícula, histórico escolar, declaração de frequência ou conclusão com geração de protocolo.',
      to: '/documentos?tab=novo',
      icon: FilePlus2,
      meta: 'Protocolo demonstrativo instantâneo',
    },
    {
      title: 'Minhas solicitações',
      description:
        'Acompanhe o status dos pedidos realizados e simule a evolução de atendimento da secretaria.',
      to: '/documentos?tab=lista',
      icon: ClipboardList,
      meta: `${requestsCount} solicitação(ões) registrada(s)`,
    },
    {
      title: 'Fale com a escola',
      description:
        'Envie dúvidas acadêmicas ou solicitações para a coordenação e secretaria no ambiente demonstrativo.',
      to: '/suporte?tab=novo',
      icon: MessageSquarePlus,
      meta: 'Atendimento local sem envio externo',
    },
    {
      title: 'Meus atendimentos',
      description:
        'Consulte mensagens enviadas, números de protocolo e respostas simuladas registradas no dispositivo.',
      to: '/suporte?tab=lista',
      icon: Headphones,
      meta: `${ticketsCount} atendimento(s) salvo(s)`,
    },
    {
      title: 'Avisos escolares',
      description:
        'Leia comunicados oficiais fictícios da Escola Parceira sobre provas, reuniões e calendário.',
      to: '/avisos',
      icon: Bell,
      meta:
        unreadNoticesCount > 0
          ? `${unreadNoticesCount} aviso(s) não lido(s)`
          : 'Todos os avisos lidos',
    },
    {
      title: 'Sobre o projeto',
      description:
        'Consulte as limitações do protótipo, funcionamento offline e instruções de uso local.',
      to: '/sobre',
      icon: Info,
      meta: 'Documentação do protótipo acadêmico',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
        <h2 className="text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]">
          Central de Serviços Escolares
        </h2>
        <p className="mt-1 text-sm text-[#5A6A85] dark:text-[#9FB0C9]">
          Acesse solicitações de documentos, atendimentos de suporte e comunicados da Escola
          Parceira. Todas as operações funcionam localmente e offline.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className="group flex flex-col justify-between rounded-2xl border border-[#DCE4EE] bg-[#F5F7FA] p-5 transition-colors hover:border-[#1769AA] hover:bg-white dark:border-[#243652] dark:bg-[#19273E] dark:hover:border-[#5FA8F5] dark:hover:bg-[#1E2E49]"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3FC] text-[#1769AA] dark:bg-[#173254] dark:text-[#5FA8F5]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                    {item.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#DCE4EE] pt-3 text-xs dark:border-[#243652]">
                  <span className="tabular-nums text-[#5A6A85] dark:text-[#9FB0C9]">
                    {item.meta}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#1769AA] transition-transform group-hover:translate-x-0.5 dark:text-[#5FA8F5]" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};
