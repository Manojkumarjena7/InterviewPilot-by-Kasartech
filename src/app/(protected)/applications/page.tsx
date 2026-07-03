import { redirect } from "next/navigation";

// The Dashboard already renders the full applications list (stats + table),
// exactly as specified. This route exists so /applications is a valid,
// bookmarkable URL without duplicating the table logic anywhere.
export default function ApplicationsIndexPage() {
  redirect("/dashboard");
}
