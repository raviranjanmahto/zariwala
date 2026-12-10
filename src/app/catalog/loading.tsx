import { LoadingShell } from '@/components/layout/LoadingShell';
import { Container, Section } from '@/components/layout/primitives';
import { CatalogGridSkeleton, Skeleton } from '@/components/ui/States';

export default function CatalogLoading() {
  return (
    <LoadingShell showMobileNav>
      <Section spacing="sm" surface="background" className="pt-5 md:pt-6">
        <Container>
          <div className="flex flex-col gap-5 md:gap-6">
            <div className="flex flex-col gap-2 max-w-xl">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-8 w-52 max-w-full" />
              <Skeleton className="h-4 w-80 max-w-full" />
            </div>

            <div className="border-b border-border pb-3 flex items-center gap-6 overflow-hidden">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="h-4 w-24 shrink-0" />
              ))}
            </div>

            <div className="pb-3 border-b border-border flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <Skeleton className="h-9 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-9 w-36 sm:w-48" />
            </div>

            <CatalogGridSkeleton count={8} />
          </div>
        </Container>
      </Section>
    </LoadingShell>
  );
}
