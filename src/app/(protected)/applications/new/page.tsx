import Link from "next/link";
import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { ArrowLeft } from "lucide-react";
import { EMPTY_APPLICATION_INPUT } from "@/lib/types/application";

export default function NewApplicationPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/applications">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Applications</span>
          </Button>
        </Link>
      </div>

      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>Create New Application</CardTitle>
          <CardDescription>Add a new job application to track your progress</CardDescription>
        </CardHeader>
        <CardContent>
          <ApplicationForm
            mode="create"
            initialValues={EMPTY_APPLICATION_INPUT}
          />
        </CardContent>
      </Card>
    </div>
  );
}
