import { LoadingShell } from '@/components/layout/LoadingShell';
import { Container, Section } from '@/components/layout/primitives';
import { Skeleton } from '@/components/ui/States';

export default function CartLoading() {
  return (
    <LoadingShell showMobileNav>
      <Section spacing="sm" surface="background" className="pt-5 md:pt-6">
        <Container>
          <div className="flex flex-col gap-5 md:gap-6">
            <div className="flex flex-col gap-2 max-w-xl">
              <Skeleton className="h-8 w-44" />
              <Skeleton className="h-4 w-72 max-w-full" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 divide-y divide-border border-y border-border">
                {Array.from({ length: 2 }).map((_, idx) => (
                  <div key={idx} className="py-4 flex gap-4">
                    <Skeleton className="w-20 sm:w-24 aspect-3/4 shrink-0" />
                    <div className="flex-1 flex flex-col justify-between gap-2">
                      <div className="flex flex-col gap-1.5">
                        <Skeleton className="h-3 w-32" />
                        <Skeleton className="h-5 w-3/4" />
                      </div>
                      <div className="flex items-center justify-between">
                        <Skeleton className="h-8 w-24" />
                        <Skeleton className="h-5 w-20" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-border pt-6 lg:pt-0 lg:pl-8 flex flex-col gap-3">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-10 w-full" />
                <div className="grid grid-cols-2 gap-3">
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-9 w-full" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-9 w-full" />
                </div>
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </LoadingShell>
  );
}
