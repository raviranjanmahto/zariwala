'use client';

import React, { useEffect, useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, Stack } from '@/components/layout/primitives';
import { Button } from '@/components/ui/Button';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handlePrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handlePrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function PWAInstallButton({ className = '' }: { className?: string }) {
  const t = useTranslations('common');
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={install}
        className={className}
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        {t('installApp')}
      </Button>
    );
  }

  if (isIOS) {
    return (
      <>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowIOSGuide(true)}
          className={className}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {t('installApp')}
        </Button>

        {showIOSGuide ? (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4">
            <Card padding="lg" className="w-full max-w-sm">
              <Stack gap="md">
                <Stack direction="horizontal" justify="between" align="center">
                  <h4 className="text-foreground">{t('iosInstallTitle')}</h4>
                  <button
                    type="button"
                    onClick={() => setShowIOSGuide(false)}
                    aria-label={t('closeInstallGuide')}
                    className="p-2 text-muted hover:text-foreground cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Stack>
                <p className="text-sm text-muted">
                  {t('iosInstallStep1')}
                  <br />
                  {t('iosInstallStep2')}
                </p>
                <Button variant="primary" fullWidth onClick={() => setShowIOSGuide(false)}>
                  {t('gotIt')}
                </Button>
              </Stack>
            </Card>
          </div>
        ) : null}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const t = useTranslations('common');
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-50 theme-card px-4 py-2 flex items-center gap-2 text-xs font-medium text-warning border-warning"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{t('offlineBanner')}</span>
    </div>
  );
}
