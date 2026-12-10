import { AdminLoadingFrame } from '@/components/admin/AdminLoadingFrame';
import { Skeleton } from '@/components/ui/States';

export default function AdminSettingsLoading() {
  return (
    <AdminLoadingFrame>
      <div className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4 pb-4 border-b border-border">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-48" />
          </div>
          <Skeleton className="h-9 w-32" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44 w-full" />
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
    </AdminLoadingFrame>
  );
}
