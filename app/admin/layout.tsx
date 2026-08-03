import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/guard";
import { AdminShell } from "./components/AdminShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — ResearchOS",
  description: "ResearchOS platform administration dashboard",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  if (!admin) redirect("/dashboard");
  return <AdminShell>{children}</AdminShell>;
}
