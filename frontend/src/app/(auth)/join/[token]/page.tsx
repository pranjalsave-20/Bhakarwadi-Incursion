import type { Metadata } from "next";
import { SignUp } from "@/features/auth/components/sign-up";
export const metadata: Metadata = { title: "Join a team", referrer: "no-referrer" };
export const instant = false; // the token is only known per request
export default async function Page({ params }: { params: Promise<{ token: string }> }) { return <SignUp invite={(await params).token} />; }
