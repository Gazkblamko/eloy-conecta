import React from 'react';
import {ShieldAlert, Smartphone, WifiOff} from 'lucide-react';
import {EloyLogo} from '../components/EloyLogo';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
        <div className="flex items-center gap-3.5">
          <EloyLogo size={48} className="shrink-0" />
          <div>
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-[#F1F5F9]">
              Sobre o Projeto Eloy Conecta
            </h2>
            <p className="text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
              Protótipo Acadêmico · Escola Parceira
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[#0F294A] dark:text-[#E2E8F0]">
          O Eloy Conecta é um protótipo acadêmico desenvolvido como Progressive Web App (PWA) para
          demonstrar como a Escola Parceira pode oferecer acesso moderno, organizado e offline-first
          a boletim escolar, calendário letivo, avisos, solicitações de documentos e canal de
          atendimento estudantil.
        </p>
        <div className="mt-4 border-t border-[#DCE4EE] pt-4 dark:border-[#243652]">
  <h3 className="text-sm font-bold text-[#0F294A] dark:text-[#F1F5F9]">
    Idealização e autoria do projeto
  </h3>
  <p className="mt-2 text-sm text-[#0F294A] dark:text-[#E2E8F0]">
    Gabriel Silva
  </p>
  <p className="text-sm text-[#5A6A85] dark:text-[#9FB0C9]">
    Engenharia de Software — Projeto Integrador 2026
  </p>
  <p className="mt-3 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
    © 2026 Gabriel Silva.
  </p>
</div>
      </section>

      <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-[#1769AA] dark:text-[#5FA8F5]" />
          <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
            Limitações obrigatórias e funcionamento demonstrativo
          </h3>
        </div>
        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#0F294A] dark:text-[#E2E8F0]">
          <li className="rounded-xl bg-[#F5F7FA] p-3.5 dark:bg-[#19273E]">
            Os dados ficam armazenados somente no navegador e no dispositivo em que foram
            cadastrados, por meio do banco local IndexedDB.
          </li>
          <li className="rounded-xl bg-[#F5F7FA] p-3.5 dark:bg-[#19273E]">
            Os dados não são sincronizados automaticamente entre celular, computador ou outros
            navegadores.
          </li>
          <li className="rounded-xl bg-[#F5F7FA] p-3.5 dark:bg-[#19273E]">
            Limpar os dados do navegador, desinstalar o aplicativo ou apagar o armazenamento do site
            pode remover os dados locais.
          </li>
          <li className="rounded-xl bg-[#F5F7FA] p-3.5 dark:bg-[#19273E]">
            Não existe envio real de solicitações, mensagens, notas ou documentos para a secretaria
            verdadeira da escola.
          </li>
          <li className="rounded-xl bg-[#F5F7FA] p-3.5 dark:bg-[#19273E]">
            Não utilize dados pessoais verdadeiros, CPF ou senhas reais; toda a demonstração utiliza
            exclusivamente informações fictícias.
          </li>
        </ul>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
          <div className="flex items-center gap-2.5">
            <WifiOff className="h-5 w-5 text-[#1769AA] dark:text-[#5FA8F5]" />
            <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Arquitetura 100% offline
            </h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
            Após o primeiro acesso, o Service Worker armazena em cache local todos os scripts,
            estilos, ícones e a estrutura HTML do aplicativo. Todas as telas, gráficos SVG, fontes
            nativas do sistema e operações em IndexedDB funcionam sem acesso à internet.
          </p>
        </section>

        <section className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 dark:border-[#243652] dark:bg-[#121E31]">
          <div className="flex items-center gap-2.5">
            <Smartphone className="h-5 w-5 text-[#1769AA] dark:text-[#5FA8F5]" />
            <h3 className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Instalação no celular e PC
            </h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
            Utilize o botão “Instalar Aplicativo” no navegador Chrome ou Edge (Android e Windows) ou
            a opção “Adicionar à Tela de Início” no Safari (iOS). O Eloy Conecta abre em modo
            standalone, como um aplicativo nativo.
          </p>
        </section>
      </div>
    </div>
  );
};
