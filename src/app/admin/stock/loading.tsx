import { AdminLoadingFrame } from '@/components/admin/AdminLoadingFrame';
import { Skeleton } from '@/components/ui/States';

export default function AdminStockLoading() {
  return (
    <AdminLoadingFrame>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 pb-4 border-b border-border">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-48" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 border border-border rounded-theme-sm bg-surface flex flex-col gap-4">
            <Skeleton className="h-6 w-44" />
            <Skeleton className="h-9 w-full" />
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-36" />
          </div>
          <div className="p-5 border border-border rounded-theme-sm bg-surface flex flex-col gap-3">
            <Skeleton className="h-6 w-40" />
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-10 w-full" />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <Skeleton className="h-6 w-44" />
            <Skeleton className="h-9 w-44" />
          </div>
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-12 w-full" />
          ))}
        </div>
      </div>
    </AdminLoadingFrame>
  );
}
