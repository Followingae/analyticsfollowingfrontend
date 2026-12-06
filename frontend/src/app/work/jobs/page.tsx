import { redirect } from "next/navigation"

// Retired: the Jobs board is now the Live briefs section of Client lists. One brief still
// opens at /work/jobs/{id}.
export default function JobsPage() {
  redirect("/work/areas")
}
