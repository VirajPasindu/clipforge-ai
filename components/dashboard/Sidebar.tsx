import Link from "next/link";
import { LogoutButton } from "@/components/auth/LogoutButton";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/create", label: "Create Video" },
  { href: "/projects", label: "Projects" },
  { href: "/clips", label: "Clips" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar({ userEmail }: { userEmail?: string }) {
  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-base-800 bg-base-900 md:flex">
      <div className="p-6">
        <Link href="/" className="font-display text-lg font-semibold">
          ClipForge <span className="text-paper-400">AI</span>
        </Link>
      </div>
      <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-1 px-3">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-card px-3 py-2 text-sm text-paper-400 hover:bg-base-800 hover:text-paper-100"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-base-800 p-3">
        {userEmail ? (
          <p className="truncate px-3 pb-1 text-xs text-paper-400" title={userEmail}>
            {userEmail}
          </p>
        ) : null}
        <LogoutButton />
      </div>
    </aside>
  );
}

/** Bottom nav shown on small screens instead of the sidebar. */
export function MobileNav() {
  return (
    <nav
      aria-label="Dashboard"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-base-800 bg-base-900 py-2 md:hidden"
    >
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="px-3 py-1.5 text-xs text-paper-400 hover:text-paper-100"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
