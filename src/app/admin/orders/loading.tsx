import { AdminLoadingFrame } from '@/components/admin/AdminLoadingFrame';
import { Skeleton } from '@/components/ui/States';

export default function AdminOrdersLoading() {
  return (
    <AdminLoadingFrame>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-44" />
          </div>
          <Skeleton className="h-9 w-full sm:w-64" />
        </div>

        <div className="border-b border-border pb-2.5 flex items-center gap-6 overflow-hidden">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-4 w-20 shrink-0" />
          ))}
        </div>

        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="p-5 border border-border rounded-theme-sm bg-surface flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-4 pb-3 border-b border-border">
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-5 w-52" />
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-9 w-32" />
                  <Skeleton className="h-9 w-24" />
                </div>
              </div>
              <Skeleton className="h-16 w-full" />
            </div>
          ))}
        </div>
      </div>
    </AdminLoadingFrame>
  );
}
