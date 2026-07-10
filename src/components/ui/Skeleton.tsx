import { cn } from "@/lib/utils/format";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

const Skeleton = ({ className, ...props }: SkeletonProps) => (
  <div
    className={cn("animate-pulse rounded-md bg-neutral-200", className)}
    {...props}
  />
);

export { Skeleton };
