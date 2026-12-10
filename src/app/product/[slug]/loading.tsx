import { LoadingShell } from '@/components/layout/LoadingShell';
import { Container, Section } from '@/components/layout/primitives';
import { Skeleton } from '@/components/ui/States';

export default function ProductDetailLoading() {
  return (
    <LoadingShell showMobileNav={false}>
      <Section spacing="sm" surface="background" className="pt-5 md:pt-6 pb-24 md:pb-10">
        <Container>
          <div className="flex flex-col gap-5 md:gap-6">
            <Skeleton className="h-4 w-48 max-w-full" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 flex flex-col gap-3">
                <Skeleton className="aspect-3/4 w-full" />
                <div className="grid grid-cols-4 gap-3">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <Skeleton key={idx} className="aspect-3/4 w-full" />
                  ))}
                </div>
              </div>
              <div className="lg:col-span-6 flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-3 w-48 max-w-full" />
                  <Skeleton className="h-8 w-3/4" />
                  <Skeleton className="h-5 w-24" />
                </div>
                <div className="py-4 border-y border-border grid grid-cols-2 gap-4">
                  <Skeleton className="h-10 w-28" />
                  <Skeleton className="h-10 w-28" />
                </div>
                <Skeleton className="h-16 w-full" />
                <div className="flex gap-2">
                  <Skeleton className="h-9 w-20" />
                  <Skeleton className="h-9 w-20" />
                  <Skeleton className="h-9 w-20" />
                </div>
                <Skeleton className="h-10 w-full" />
                <div className="grid grid-cols-2 gap-3">
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-9 w-full" />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </LoadingShell>
  );
}
