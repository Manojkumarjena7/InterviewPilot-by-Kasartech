import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <Card className="mx-auto mt-8 max-w-md text-center">
      <h2 className="text-base font-semibold text-gray-900">Application not found</h2>
      <p className="mt-2 text-sm text-gray-600">
        It may have been deleted, or the link is incorrect.
      </p>
      <Link href="/dashboard">
        <Button className="mt-4">Back to dashboard</Button>
      </Link>
    </Card>
  );
}
