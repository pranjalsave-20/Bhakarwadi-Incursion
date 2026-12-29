import { Brand } from "@/components/layout/brand";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <><header className="top"><Brand /></header><main id="main">{children}</main><div className="wipe" aria-hidden /></>;
}
