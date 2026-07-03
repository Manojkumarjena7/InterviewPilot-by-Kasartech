import { Spinner } from "@/components/ui/Spinner";

export default function Loading() {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-gray-500">
      <Spinner />
      <span className="text-sm">Loading…</span>
    </div>
  );
}
