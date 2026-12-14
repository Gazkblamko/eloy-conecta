import {useCallback, useEffect, useState} from 'react';
import {registerSW} from 'virtual:pwa-register';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'; platform: string}>;
}

export type OfflinePrepState = 'checking' | 'preparing' | 'ready' | 'error' | 'unsupported';

export interface OfflineDiagnostics {
  state: OfflinePrepState;
  swSupported: boolean;
  swRegistered: boolean;
  swActive: boolean;
  swControlling: boolean;
  cacheNames: string[];
  cachedAssetCount: number;
  hasAppShell: boolean;
  hasScriptAsset: boolean;
  hasStyleOrManifest: boolean;
  hasEssentialAssets: boolean;
  errorMessage: string | null;
  lastVerifiedAt: string | null;
  needsUpdate: boolean;
}

const INITIAL_DIAGNOSTICS: OfflineDiagnostics = {
  state: 'checking',
  swSupported: typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
  swRegistered: false,
  swActive: false,
  swControlling: false,
  cacheNames: [],
  cachedAssetCount: 0,
  hasAppShell: false,
  hasScriptAsset: false,
  hasStyleOrManifest: false,
  hasEssentialAssets: false,
  errorMessage: null,
  lastVerifiedAt: null,
  needsUpdate: false,
};

export async function inspectOfflineReadiness(): Promise<OfflineDiagnostics> {
  const swSupported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
  const cachesSupported = typeof window !== 'undefined' && 'caches' in window;

  if (!swSupported || !cachesSupported) {
    return {
      ...INITIAL_DIAGNOSTICS,
      state: 'unsupported',
      swSupported,
      errorMessage:
        'Este navegador ou contexto não oferece suporte completo a Service Worker e Cache Storage.',
      lastVerifiedAt: new Date().toISOString(),
    };
  }

  try {
    const registration = await navigator.serviceWorker.getRegistration();
    const swRegistered = Boolean(registration);
    const swActive =
      Boolean(registration?.active) &&
      (registration?.active?.state === 'activated' || registration?.active?.state === 'activating');
    const swControlling = Boolean(navigator.serviceWorker.controller);

    const cacheNames = await caches.keys();
    let cachedAssetCount = 0;
    let hasAppShell = false;
    let hasScriptAsset = false;
    let hasStyleOrManifest = false;

    for (const cacheName of cacheNames) {
      const cache = await caches.open(cacheName);
      const keys = await cache.keys();
      cachedAssetCount += keys.length;

      for (const req of keys) {
        const cleanUrl = req.url.split('?')[0].toLowerCase();
        if (cleanUrl.endsWith('/') || cleanUrl.endsWith('/index.html') || cleanUrl.endsWith('index.html')) {
          hasAppShell = true;
        }
        if (
          cleanUrl.endsWith('.js') ||
          cleanUrl.endsWith('.mjs') ||
          cleanUrl.includes('/src/main.tsx')
        ) {
          hasScriptAsset = true;
        }
        if (
          cleanUrl.endsWith('.css') ||
          cleanUrl.endsWith('manifest.json') ||
          cleanUrl.endsWith('manifest.webmanifest')
        ) {
          hasStyleOrManifest = true;
        }
      }
    }

    // Strict check: requires active Service Worker AND verified essential app assets in Cache Storage
    const hasEssentialAssets =
      cachedAssetCount > 0 && hasAppShell && hasScriptAsset && hasStyleOrManifest;
    const isReady = swActive && hasEssentialAssets;

    return {
      state: isReady ? 'ready' : 'preparing',
      swSupported,
      swRegistered,
      swActive,
      swControlling,
      cacheNames,
      cachedAssetCount,
      hasAppShell,
      hasScriptAsset,
      hasStyleOrManifest,
      hasEssentialAssets,
      errorMessage: null,
      lastVerifiedAt: new Date().toISOString(),
      needsUpdate: false,
    };
  } catch (err) {
    return {
      ...INITIAL_DIAGNOSTICS,
      state: 'error',
      swSupported,
      errorMessage:
        err instanceof Error
          ? err.message
          : 'Não foi possível verificar o cache local dos arquivos do aplicativo.',
      lastVerifiedAt: new Date().toISOString(),
    };
  }
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const checkStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as {standalone?: boolean}).standalone === true;
    setIsInstalled(checkStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const {outcome} = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function useOfflineReadiness() {
  const [diagnostics, setDiagnostics] = useState<OfflineDiagnostics>(INITIAL_DIAGNOSTICS);
  const [updateRunner, setUpdateRunner] = useState<(() => Promise<void>) | null>(null);

  const verify = useCallback(async () => {
    setDiagnostics((prev) => ({
      ...prev,
      state: prev.state === 'ready' ? 'ready' : 'checking',
      errorMessage: null,
    }));
    const result = await inspectOfflineReadiness();
    setDiagnostics((prev) => ({
      ...result,
      needsUpdate: prev.needsUpdate,
    }));
    return result;
  }, []);

  const setupServiceWorker = useCallback(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      setDiagnostics({
        ...INITIAL_DIAGNOSTICS,
        state: 'unsupported',
        swSupported: false,
        errorMessage: 'Service Worker não é suportado neste navegador.',
        lastVerifiedAt: new Date().toISOString(),
      });
      return;
    }

    try {
      setDiagnostics((prev) => ({
        ...prev,
        state: 'preparing',
        errorMessage: null,
      }));

      const updateSW = registerSW({
        immediate: true,
        onOfflineReady() {
          void inspectOfflineReadiness().then((res) => {
            setDiagnostics((prev) => ({
              ...res,
              needsUpdate: prev.needsUpdate,
            }));
          });
        },
        onNeedRefresh() {
          setDiagnostics((prev) => ({
            ...prev,
            needsUpdate: true,
          }));
        },
        onRegisteredSW(_swUrl, registration) {
          if (registration) {
            void registration.update().catch(() => undefined);
          }
          void inspectOfflineReadiness().then((res) => {
            setDiagnostics((prev) => ({
              ...res,
              needsUpdate: prev.needsUpdate,
            }));
          });
        },
        onRegisterError(error) {
          setDiagnostics((prev) => ({
            ...prev,
            state: 'error',
            errorMessage:
              error instanceof Error
                ? `Falha ao registrar o modo offline: ${error.message}`
                : 'Falha ao preparar o cache offline do aplicativo.',
            lastVerifiedAt: new Date().toISOString(),
          }));
        },
      });

      setUpdateRunner(() => updateSW);
    } catch (err) {
      setDiagnostics((prev) => ({
        ...prev,
        state: 'error',
        errorMessage:
          err instanceof Error
            ? `Erro na inicialização offline: ${err.message}`
            : 'Erro inesperado ao configurar o Service Worker.',
        lastVerifiedAt: new Date().toISOString(),
      }));
    }
  }, []);

  useEffect(() => {
    setupServiceWorker();

    const timer = window.setTimeout(() => {
      void verify();
    }, 900);

    const handleControllerChange = () => {
      void verify();
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
    }

    return () => {
      window.clearTimeout(timer);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      }
    };
  }, [setupServiceWorker, verify]);

  const retry = useCallback(async () => {
    setupServiceWorker();
    await new Promise((resolve) => window.setTimeout(resolve, 400));
    return verify();
  }, [setupServiceWorker, verify]);

  const applyUpdate = useCallback(async () => {
    if (updateRunner) {
      await updateRunner();
    }
  }, [updateRunner]);

  return {
    diagnostics,
    verify,
    retry,
    applyUpdate,
  };
}
