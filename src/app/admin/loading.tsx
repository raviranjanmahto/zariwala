import { LoadingShell } from '@/components/layout/LoadingShell';
import { Container, Section } from '@/components/layout/primitives';
import { Skeleton } from '@/components/ui/States';

export default function AdminLoading() {
  return (
    <LoadingShell showMobileNav={false}>
      <Section spacing="sm" surface="background" className="pt-5 md:pt-6">
        <Container size="wide">
          <div className="flex flex-col gap-6">
            <div className="flex items-end justify-between gap-4 pb-4 border-b border-border">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-8 w-48" />
              </div>
              <Skeleton className="h-9 w-28" />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="p-4 md:p-5 border border-border rounded-theme-sm bg-surface flex flex-col gap-2"
                >
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-8 w-16" />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
          </div>
        </Container>
      </Section>
    </LoadingShell>
  );
}
