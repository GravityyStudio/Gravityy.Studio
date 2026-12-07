import CmsShapePage from "@/components/admin/CmsShapePage";

export const metadata = { title: "Testimonials" };

export default function Page() {
  return <CmsShapePage
      entryKey="testimonials"
      title="Testimonials"
      intro="Real client quotes only, with their permission. Upload a photo or paste its URL (optional; initials are shown without one). The section appears on the home, work and testimonials pages once there is at least one."
      template={{ quote: "", name: "", role: "", company: "", photo: "" }}
    />;
}
