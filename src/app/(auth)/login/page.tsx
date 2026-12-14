import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { Card } from "@/components/ui";
import { getUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  // Only follow same-site paths, never another domain.
  const safe = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : undefined;
  if (await getUser()) redirect(safe ?? "/dashboard");
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-center text-2xl font-bold text-slate-900">Sign in</h1>
      <Card>
        <AuthForm mode="login" next={safe} />
      </Card>
    </div>
  );
}
