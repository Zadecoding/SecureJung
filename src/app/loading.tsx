import { Skeleton } from "@/components/ui/skeleton";

export default function GlobalLoading() {
  return (
    <div className="min-h-screen px-6 py-10 sm:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <Skeleton className="h-16 w-56 rounded-full" />
        <Skeleton className="h-[320px] rounded-[2rem]" />
        <div className="grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-52 rounded-[1.75rem]" />
          <Skeleton className="h-52 rounded-[1.75rem]" />
          <Skeleton className="h-52 rounded-[1.75rem]" />
        </div>
      </div>
    </div>
  );
}

