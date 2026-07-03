import { notFound } from "next/navigation";
import { getApplicationById } from "@/lib/data/applications";
import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { applicationToInput } from "@/lib/types/application";

export default async function EditApplicationPage({ params }: { params: { id: string } }) {
  const application = await getApplicationById(params.id);

  if (!application) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-gray-900">
        Edit application — {application.company_name}
      </h1>
      <ApplicationForm
        mode="edit"
        applicationId={application.id}
        initialValues={applicationToInput(application)}
      />
    </div>
  );
}
