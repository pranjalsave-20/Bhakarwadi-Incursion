import { PaperDesk } from "@/features/company/components/paper-desk";
export const instant = false; // the id is only known per request

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <PaperDesk id={(await params).id} />;
}
