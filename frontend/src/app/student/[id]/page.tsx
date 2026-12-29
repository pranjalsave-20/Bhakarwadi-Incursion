import { StudentBooklet } from "@/features/student/components/booklet-page";
export const instant = false; // the id is only known per request

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <StudentBooklet id={(await params).id} />;
}
