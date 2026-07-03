import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { EMPTY_APPLICATION_INPUT } from "@/lib/types/application";

export default function NewApplicationPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-gray-900">Add application</h1>
      <ApplicationForm mode="create" initialValues={EMPTY_APPLICATION_INPUT} />
    </div>
  );
}
