"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", auth: true },
  { href: "/tests", label: "Mock tests" },
  { href: "/coach", label: "AI coach", auth: true },
  { href: "/accent", label: "Accent" },
  { href: "/vocabulary", label: "Vocabulary" },
  { href: "/dictionary", label: "Dictionary" },
  { href: "/grammar", label: "Grammar" },
];

export function NavLinks({ signedIn }: { signedIn: boolean }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto text-sm" aria-label="Main">
      {LINKS.filter((l) => signedIn || !l.auth).map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={clsx("whitespace-nowrap rounded-lg px-3 py-1.5 font-medium", path.startsWith(l.href) ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100")}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
