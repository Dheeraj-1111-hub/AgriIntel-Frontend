import { Skeleton } from "@/components/ui/skeleton";

interface SkeletonLoaderProps {
  type: "card" | "list" | "chart" | "form";
  count?: number;
}

export const CardSkeleton = () => (
  <div className="rounded-lg border bg-card p-5 space-y-4">
    <Skeleton className="h-4 w-24" />
    <Skeleton className="h-8 w-32" />
    <Skeleton className="h-4 w-20" />
  </div>
);

export const ListItemSkeleton = () => (
  <div className="flex items-center justify-between rounded-lg border bg-card p-4">
    <div className="flex items-center gap-4 flex-1">
      <Skeleton className="h-10 w-10 rounded-md" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
    <Skeleton className="h-6 w-16" />
  </div>
);

export const ChartSkeleton = () => (
  <div className="rounded-lg border bg-card p-6 space-y-4">
    <Skeleton className="h-4 w-32" />
    <Skeleton className="h-64 w-full" />
  </div>
);

export const FormSkeleton = () => (
  <div className="space-y-4">
    <Skeleton className="h-10 w-full" />
    <Skeleton className="h-10 w-full" />
    <Skeleton className="h-10 w-24" />
  </div>
);

const SkeletonLoader = ({ type, count = 1 }: SkeletonLoaderProps) => {
  const items = Array(count).fill(null);

  switch (type) {
    case "card":
      return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      );
    case "list":
      return (
        <div className="space-y-3">
          {items.map((_, i) => (
            <ListItemSkeleton key={i} />
          ))}
        </div>
      );
    case "chart":
      return (
        <div className="grid gap-6 lg:grid-cols-2">
          {items.map((_, i) => (
            <ChartSkeleton key={i} />
          ))}
        </div>
      );
    case "form":
      return <FormSkeleton />;
    default:
      return null;
  }
};

export default SkeletonLoader;
