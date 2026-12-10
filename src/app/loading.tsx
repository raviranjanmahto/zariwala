import { LoadingShell } from '@/components/layout/LoadingShell';
import { Container, Section } from '@/components/layout/primitives';
import { CatalogGridSkeleton, Skeleton } from '@/components/ui/States';

export default function Loading() {
  return (
    <LoadingShell showMobileNav>
      <div className="hero-stage border-b border-border bg-surface-alt animate-pulse" />
      <Section spacing="md" surface="background" borderBottom>
        <Container>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-8 w-56 max-w-full" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="flex flex-col gap-2">
                  <Skeleton className="aspect-3/4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>
      <Section spacing="md" surface="surface">
        <Container>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-8 w-48 max-w-full" />
            </div>
            <CatalogGridSkeleton count={4} />
          </div>
        </Container>
      </Section>
    </LoadingShell>
  );
}
