import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/server/auth";
import { aiConfigured } from "@/lib/server/ai";
import { ObjectiveRunner } from "@/components/runners/ObjectiveRunner";
import { WritingRunner } from "@/components/runners/WritingRunner";
import { SpeakingRunner } from "@/components/runners/SpeakingRunner";

async function load(slug: string) {
  const [test] = await db.select().from(schema.tests).where(eq(schema.tests.slug, slug)).limit(1);
  return test;
}

export async function generateMetadata({ params }: PageProps<"/tests/[slug]">): Promise<Metadata> {
  const test = await load((await params).slug);
  return { title: test?.title ?? "Test" };
}

export default async function TestPage({ params }: PageProps<"/tests/[slug]">) {
  const { slug } = await params;
  await requireUser(`/tests/${slug}`);
  const test = await load(slug);
  if (!test) notFound();
  const c = test.content;
  const common = { slug: test.slug, title: test.title, durationMin: test.durationMin };
  if (c.module === "reading" || c.module === "listening") return <ObjectiveRunner {...common} content={c} />;
  if (c.module === "writing") return <WritingRunner {...common} tasks={c.tasks} aiOn={aiConfigured()} />;
  return <SpeakingRunner {...common} parts={c.parts} aiOn={aiConfigured()} />;
}
