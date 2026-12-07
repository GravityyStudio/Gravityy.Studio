import CmsShapePage from "@/components/admin/CmsShapePage";

export const metadata = { title: "Site settings" };

export default function Page() {
  return (
    <CmsShapePage
      entryKey="site"
      pick={["email", "social", "clientLoginHref", "stats", "metrics"]}
      title="Site settings"
      intro="Contact email, footer social icons (add one item per network: label LinkedIn, Instagram, X, GitHub, YouTube, Facebook or Dribbble, plus the full profile URL; an icon appears once the URL is a real profile), the client login link, the headline stats and the sample analytics dashboard numbers."
    />
  );
}
