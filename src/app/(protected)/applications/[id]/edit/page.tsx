import { notFound } from "next/navigation";
import Link from "next/link";
import { getApplicationById } from "@/lib/data/applications";
import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { applicationToInput } from "@/lib/types/application";
import { ArrowLeft } from "lucide-react";

export default async function EditApplicationPage({
  params,
}: {
  params: { id: string };
}) {
  const application = await getApplicationById(params.id);

  if (!application) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={`/applications/${application.id}`}>
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Application</span>
          </Button>
        </Link>
      </div>

      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>Edit Application</CardTitle>
          <CardDescription>Update details for {application.company_name}</CardDescription>
        </CardHeader>
        <CardContent>
          <ApplicationForm
            mode="edit"
            applicationId={application.id}
            initialValues={applicationToInput(application)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
