import { Container, Section, Stack } from '@/components/layout/primitives';
import { CatalogGridSkeleton, Skeleton } from '@/components/ui/States';

export default function Loading() {
  return (
    <Section spacing="md" surface="background">
      <Container>
        <Stack gap="xl">
          <Stack gap="sm">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-80" />
            <Skeleton className="h-4 w-96 max-w-full" />
          </Stack>
          <CatalogGridSkeleton count={6} />
        </Stack>
      </Container>
    </Section>
  );
}
