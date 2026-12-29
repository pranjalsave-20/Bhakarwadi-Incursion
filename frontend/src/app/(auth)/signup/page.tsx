import type { Metadata } from "next";
import { SignUp } from "@/features/auth/components/sign-up";
export const metadata: Metadata = { title: "Create account" };
export default function Page() { return <SignUp />; }
