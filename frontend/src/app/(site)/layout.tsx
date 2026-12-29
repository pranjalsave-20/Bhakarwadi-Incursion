import { SiteHeader } from "@/components/layout/site-header";
export default function Layout({ children }: { children: React.ReactNode }) { return <><SiteHeader /><main id="main">{children}</main></>; }
