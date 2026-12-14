import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { getUser } from "@/lib/server/auth";
import { logout } from "@/app/actions";
import { NavLinks } from "./NavLinks";

export async function SiteHeader() {
  const user = await getUser();
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <GraduationCap className="h-6 w-6 text-indigo-600" aria-hidden />
          BandUp
        </Link>
        <NavLinks signedIn={Boolean(user)} />
        <div className="ml-auto flex items-center gap-2 text-sm">
          {user ? (
            <>
              <span className="hidden text-slate-600 sm:inline">{user.name}</span>
              <form action={logout}>
                <button className="rounded-lg px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-100">Sign out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100">Sign in</Link>
              <Link href="/signup" className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700">Start free</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
