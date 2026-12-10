import { LoadingShell } from '@/components/layout/LoadingShell';
import { Container, Section } from '@/components/layout/primitives';
import { CatalogGridSkeleton, Skeleton } from '@/components/ui/States';

export default function WishlistLoading() {
  return (
    <LoadingShell showMobileNav>
      <Section spacing="sm" surface="background" className="pt-5 md:pt-6">
        <Container>
          <div className="flex flex-col gap-5 md:gap-6">
            <Skeleton className="h-8 w-36" />
            <CatalogGridSkeleton count={4} />
          </div>
        </Container>
      </Section>
    </LoadingShell>
  );
}
