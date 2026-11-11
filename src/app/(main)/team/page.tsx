import { Metadata } from "next";
import TeamPageContent from "@/components/team";
import { getTeamMembersDynamic } from "@/lib/payload";

export const metadata: Metadata = {
  title: "Our Team | Fire Watch",
  description:
    "Get to know the experienced professionals working together to deliver reliable fire detection and protection solutions.",
};

export const revalidate = 60;

export default async function TeamPage() {
  const members = await getTeamMembersDynamic();
  return <TeamPageContent members={members} />;
}
