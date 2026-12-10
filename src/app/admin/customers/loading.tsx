import { AdminLoadingFrame } from '@/components/admin/AdminLoadingFrame';
import { Skeleton } from '@/components/ui/States';

export default function AdminCustomersLoading() {
  return (
    <AdminLoadingFrame>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-8 w-44" />
          </div>
          <Skeleton className="h-9 w-full sm:w-72" />
        </div>

        <div className="divide-y divide-border border-y border-border">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1.5 flex-1">
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-3 w-64 max-w-full" />
              </div>
              <Skeleton className="h-9 w-24 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </AdminLoadingFrame>
  );
}
