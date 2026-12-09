'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';
import type { ThemeId } from '@/themes';
import { CartProvider } from './CartProvider';
import { ThemeProvider } from './ThemeProvider';
import { ToastProvider } from './ToastProvider';
import { WishlistProvider } from './WishlistProvider';

export function AppProviders({
  initialTheme,
  allowCustomerThemeSwitch,
  children,
}: {
  initialTheme: ThemeId;
  allowCustomerThemeSwitch: boolean;
  children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider
        initialTheme={initialTheme}
        allowCustomerThemeSwitch={allowCustomerThemeSwitch}
      >
        <ToastProvider>
          <WishlistProvider>
            <CartProvider>{children}</CartProvider>
          </WishlistProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
