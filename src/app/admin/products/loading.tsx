import { LoadingShell } from '@/components/layout/LoadingShell';
import { Container, Section } from '@/components/layout/primitives';
import { Skeleton } from '@/components/ui/States';

export default function AdminProductsLoading() {
  return (
    <LoadingShell showMobileNav={false}>
      <Section spacing="sm" surface="background" className="pt-5 md:pt-6">
        <Container size="wide">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border">
              <div className="flex flex-col gap-2">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-8 w-48" />
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-2">
                <Skeleton className="h-9 w-32" />
                <Skeleton className="h-9 w-28" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Skeleton className="h-9 flex-1 max-w-md" />
              <Skeleton className="h-9 w-44 sm:w-56" />
            </div>

            <div className="divide-y divide-border border-y border-border">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="py-3.5 flex items-center gap-3">
                  <Skeleton className="w-12 aspect-3/4 shrink-0" />
                  <div className="flex-1 flex flex-col gap-1.5">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                  <Skeleton className="h-6 w-14" />
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>
    </LoadingShell>
  );
}
