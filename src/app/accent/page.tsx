import type { Metadata } from "next";
import { getUser } from "@/lib/server/auth";
import { PageTitle } from "@/components/ui";
import { AccentTrainer } from "@/components/AccentTrainer";

export const metadata: Metadata = { title: "Accent training" };

export default async function AccentPage() {
  const user = await getUser();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle
        title="Accent training"
        subtitle="IELTS Listening uses many English accents. Talk out loud with a British or an American tutor to tune your ear, and shadow sentences that sound different in each accent."
      />
      <AccentTrainer signedIn={Boolean(user)} />
    </div>
  );
}
