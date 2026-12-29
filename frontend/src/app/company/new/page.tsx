import { Studio } from "@/features/company/components/studio";
export const instant = false; // the id is only known per request

export default async function Page({ searchParams }: { searchParams: Promise<{ paper?: string }> }) {
  return <Studio paperId={(await searchParams).paper} />;
}
