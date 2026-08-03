import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

export async function requireAdmin(): Promise<
  { user: { id?: string; name?: string | null; email?: string | null } } | null
> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!session || !isAdminEmail(email)) return null;
  return session as { user: { id?: string; name?: string | null; email?: string | null } };
}
