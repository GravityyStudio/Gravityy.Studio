import CmsShapePage from "@/components/admin/CmsShapePage";

export const metadata = { title: "Team" };

export default function Page() {
  return (
    <CmsShapePage
      entryKey="team"
      title="Team"
      intro="Real team members only. Photo is a portrait image URL (3:4 works best); alt describes the photo; LinkedIn is optional. The first four appear on the home page, everyone on /team."
      template={{ name: "", role: "", photo: "", alt: "", linkedin: "" }}
    />
  );
}
