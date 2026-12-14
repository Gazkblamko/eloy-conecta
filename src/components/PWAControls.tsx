import React, {useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  HardDrive,
  Laptop,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import type {OfflineDiagnostics} from '../services/pwaService';
import {usePWAInstall} from '../services/pwaService';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  className = '',
}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#1769AA]/25 bg-[#EAF3FC] px-3.5 py-2 text-sm font-medium text-[#0F294A] transition-colors hover:bg-[#D8ECFF] focus-visible:outline-2 focus-visible:outline-[#1769AA] dark:border-[#294B77] dark:bg-[#173254] dark:text-[#F1F5F9] dark:hover:bg-[#1F406B] whitespace-nowrap shrink-0 ${className}`}
      >
        <Download className="h-4 w-4 text-[#1769AA] dark:text-[#5FA8F5] shrink-0" />
        <span>{compact ? 'Instalar app' : 'Instalar Aplicativo'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F294A]/55 p-4 backdrop-blur-xs dark:bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#DCE4EE] bg-white p-6 shadow-xl dark:border-[#243652] dark:bg-[#121E31]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="pwa-install-guide-title"
                  className="text-base font-semibold text-[#0F294A] dark:text-[#F1F5F9]"
                >
                  Instalar Eloy Conecta no dispositivo
                </h3>
                <p className="mt-1 text-xs text-[#5A6A85] dark:text-[#9FB0C9]">
                  Aplicativo Web Progressivo (PWA) compatível com modo offline
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fechar instruções de instalação"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5A6A85] hover:bg-[#F5F7FA] dark:text-[#9FB0C9] dark:hover:bg-[#19273E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-[#0F294A] dark:text-[#F1F5F9]">
              {isIOS ? (
                <div className="rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] p-3.5 dark:border-[#243652] dark:bg-[#19273E]">
                  <p className="font-semibold">iPhone e iPad (Safari)</p>
                  <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                    <li>Toque no ícone de Compartilhar na barra do navegador Safari.</li>
                    <li>Role as opções e selecione “Adicionar à Tela de Início”.</li>
                    <li>Confirme tocando em “Adicionar” no canto superior direito.</li>
                  </ol>
                </div>
              ) : (
                <>
                  <div className="rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] p-3.5 dark:border-[#243652] dark:bg-[#19273E]">
                    <div className="flex items-center gap-2 font-semibold">
                      <Smartphone className="h-4 w-4 text-[#1769AA] dark:text-[#5FA8F5]" />
                      <span>Android (Google Chrome)</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                      Toque no menu do navegador (três pontos) e escolha “Instalar aplicativo” ou
                      “Adicionar à tela inicial”.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] p-3.5 dark:border-[#243652] dark:bg-[#19273E]">
                    <div className="flex items-center gap-2 font-semibold">
                      <Laptop className="h-4 w-4 text-[#1769AA] dark:text-[#5FA8F5]" />
                      <span>Computador Windows (Chrome ou Edge)</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
                      Clique no ícone de instalação na barra de endereços do navegador ou acesse o
                      menu e selecione “Instalar Eloy Conecta”.
                    </p>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1769AA] dark:bg-[#1769AA] dark:hover:bg-[#1E7BC4]"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};

interface ConnectivityBannerProps {
  isOnline: boolean;
  diagnostics: OfflineDiagnostics;
  onRetry: () => void;
  onApplyUpdate: () => void;
}

export const ConnectivityBanner: React.FC<ConnectivityBannerProps> = ({
  isOnline,
  diagnostics,
  onRetry,
  onApplyUpdate,
}) => {
  if (diagnostics.needsUpdate) {
    return (
      <div className="border-b border-[#BBD9F7] bg-[#EAF3FC] px-4 py-2 text-xs text-[#0F294A] dark:border-[#294B77] dark:bg-[#173254] dark:text-[#F1F5F9]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <span>Nova versão do Eloy Conecta disponível em cache local.</span>
          <button
            type="button"
            onClick={onApplyUpdate}
            className="rounded-lg bg-[#1769AA] px-3 py-1 font-semibold text-white hover:bg-[#0F294A] dark:hover:bg-[#1E7BC4] whitespace-nowrap shrink-0"
          >
            Atualizar agora
          </button>
        </div>
      </div>
    );
  }

  if (!isOnline) {
    return (
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200">
        <div className="mx-auto flex max-w-6xl items-center gap-2">
          <WifiOff className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
          <span className="font-medium">
            Sem conexão com a internet · Operando com recursos em cache e dados locais do
            dispositivo.
          </span>
        </div>
      </div>
    );
  }

  if (diagnostics.state === 'error') {
    return (
      <div className="border-b border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-900 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-700 dark:text-rose-400" />
            <span>
              Falha ao preparar o cache offline:{' '}
              {diagnostics.errorMessage ?? 'Erro ao registrar Service Worker.'}
            </span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg border border-rose-300 bg-white px-2.5 py-1 font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-700 dark:bg-[#121E31] dark:text-rose-200 dark:hover:bg-rose-900/50 whitespace-nowrap shrink-0"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return null;
};

interface OfflineReadinessCardProps {
  isOnline: boolean;
  diagnostics: OfflineDiagnostics;
  onVerify: () => Promise<OfflineDiagnostics>;
  onRetry: () => Promise<OfflineDiagnostics>;
}

export const OfflineReadinessCard: React.FC<OfflineReadinessCardProps> = ({
  isOnline,
  diagnostics,
  onVerify,
  onRetry,
}) => {
  const [checking, setChecking] = useState(false);

  const handleCheck = async () => {
    setChecking(true);
    try {
      if (diagnostics.state === 'error' || !diagnostics.swActive) {
        await onRetry();
      } else {
        await onVerify();
      }
    } finally {
      setChecking(false);
    }
  };

  const isReady =
    diagnostics.state === 'ready' && diagnostics.swActive && diagnostics.hasEssentialAssets;

  return (
    <div className="rounded-2xl border border-[#DCE4EE] bg-white p-5 dark:border-[#243652] dark:bg-[#121E31]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              isReady
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                : diagnostics.state === 'error' || diagnostics.state === 'unsupported'
                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400'
                  : 'bg-[#EAF3FC] text-[#1769AA] dark:bg-[#173254] dark:text-[#5FA8F5]'
            }`}
          >
            {isReady ? (
              <ShieldCheck className="h-5 w-5" />
            ) : diagnostics.state === 'error' || diagnostics.state === 'unsupported' ? (
              <AlertCircle className="h-5 w-5" />
            ) : (
              <HardDrive className="h-5 w-5" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
              Disponibilidade offline e cache local
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-[#5A6A85] dark:text-[#9FB0C9]">
              {isReady
                ? `Pronto para uso offline · Service Worker ativo com ${diagnostics.cachedAssetCount} recursos em cache.`
                : diagnostics.state === 'error'
                  ? diagnostics.errorMessage ?? 'Não foi possível concluir o cache inicial.'
                  : diagnostics.state === 'unsupported'
                    ? diagnostics.errorMessage ?? 'Service Worker indisponível neste navegador.'
                    : 'Preparando modo offline · Aguardando ativação do Service Worker e armazenamento dos arquivos essenciais.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCheck}
          disabled={checking}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[#DCE4EE] bg-[#F5F7FA] px-3.5 py-2 text-xs font-semibold text-[#0F294A] transition-colors hover:bg-[#EAF3FC] disabled:opacity-60 dark:border-[#243652] dark:bg-[#19273E] dark:text-[#F1F5F9] dark:hover:bg-[#223554] whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
          <span>
            {diagnostics.state === 'error'
              ? 'Tentar novamente'
              : checking
                ? 'Verificando...'
                : 'Verificar novamente'}
          </span>
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 border-t border-[#ECEFF5] pt-3 text-xs text-[#5A6A85] dark:border-[#243652] dark:text-[#9FB0C9] sm:grid-cols-3">
        <div className="flex items-center justify-between sm:block">
          <span>Rede atual:</span>{' '}
          <strong className="font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
            {isOnline ? 'Conectado' : 'Offline (Modo local)'}
          </strong>
        </div>
        <div className="flex items-center justify-between sm:block">
          <span>Service Worker:</span>{' '}
          <strong className="font-semibold text-[#0F294A] dark:text-[#F1F5F9]">
            {diagnostics.swActive
              ? 'Ativo'
              : diagnostics.swRegistered
                ? 'Em ativação'
                : 'Aguardando'}
          </strong>
        </div>
        <div className="flex items-center justify-between sm:block">
          <span>Arquivos essenciais:</span>{' '}
          <strong className="font-semibold text-[#0F294A] dark:text-[#F1F5F9] tabular-nums">
            {diagnostics.hasEssentialAssets
              ? `Em cache (${diagnostics.cachedAssetCount} itens)`
              : 'Preparando cache'}
          </strong>
        </div>
      </div>

      {isReady && (
        <div className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
          <span>
            Verificação concluída: o aplicativo pode ser aberto e navegado sem internet mantendo
            seus dados locais.
          </span>
        </div>
      )}
    </div>
  );
};
