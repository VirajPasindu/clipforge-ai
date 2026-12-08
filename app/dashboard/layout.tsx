import { redirect } from "next/navigation";
import { Sidebar, MobileNav } from "@/components/dashboard/Sidebar";
import { createClient } from "@/lib/supabase/server";

// Middleware already redirects unauthenticated requests before this layout
// renders. This check is defense-in-depth (e.g. if the matcher config ever
// drifts from PROTECTED_PREFIXES) — cheap, and it's how we get `user` down
// to the sidebar without a second round trip.
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar userEmail={user.email ?? ""} />
      <div className="flex-1 pb-16 md:pb-0">
        <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
      </div>
      <MobileNav />
    </div>
  );
}
