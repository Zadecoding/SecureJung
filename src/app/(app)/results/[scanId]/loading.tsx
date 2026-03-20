import { Skeleton } from "@/components/ui/skeleton";

export default function ResultLoading() {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 xl:grid-cols-[0.78fr_1.22fr]">
        <Skeleton className="h-[420px] rounded-[1.75rem]" />
        <Skeleton className="h-[420px] rounded-[1.75rem]" />
      </div>
      <Skeleton className="h-[220px] rounded-[1.75rem]" />
      <Skeleton className="h-[700px] rounded-[1.75rem]" />
    </div>
  );
}
