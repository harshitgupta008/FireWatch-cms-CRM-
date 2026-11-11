import TeamHero from "./TeamHero";
import OurCulture from "./OurCulture";
import MeetOurTeam from "./MeetOurTeam";
import type { TeamMemberItem } from "./types";

export default function TeamPageContent({
  members,
}: {
  members?: TeamMemberItem[];
}) {
  return (
    <main className="w-full flex flex-col">
      <TeamHero />
      <OurCulture />
      <MeetOurTeam members={members} />
    </main>
  );
}
