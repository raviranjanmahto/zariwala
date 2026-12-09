import type { Metadata } from 'next';
import { DesignSystemShowcase } from '@/components/design-system/DesignSystemShowcase';

export const metadata: Metadata = {
  title: 'Design System',
  description: 'Internal token, typography, component, and 8-theme visual verification showcase.',
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  return <DesignSystemShowcase />;
}
