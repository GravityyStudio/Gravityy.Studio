import { Cloud, Wrench } from "lucide-react";
import {
  siCloudflare,
  siDocker,
  siFigma,
  siFramer,
  siGoogleanalytics,
  siHubspot,
  siHotjar,
  siLooker,
  siMixpanel,
  siN8n,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPrisma,
  siReact,
  siRive,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siZapier,
  siZoho,
  type SimpleIcon,
} from "simple-icons";

// Tool names as the CMS stack lists them (lower-cased). AWS is not in simple-icons (Amazon's trademark terms), so it gets a cloud.
const ICONS: Record<string, SimpleIcon> = {
  figma: siFigma,
  framer: siFramer,
  rive: siRive,
  "next.js": siNextdotjs,
  react: siReact,
  typescript: siTypescript,
  tailwind: siTailwindcss,
  "tailwind css": siTailwindcss,
  "node.js": siNodedotjs,
  postgresql: siPostgresql,
  supabase: siSupabase,
  prisma: siPrisma,
  vercel: siVercel,
  cloudflare: siCloudflare,
  docker: siDocker,
  n8n: siN8n,
  zapier: siZapier,
  hubspot: siHubspot,
  zoho: siZoho,
  ga4: siGoogleanalytics,
  "google analytics": siGoogleanalytics,
  mixpanel: siMixpanel,
  "looker studio": siLooker,
  looker: siLooker,
  hotjar: siHotjar,
};

// Near-black marks (Next.js, Vercel, Rive, Prisma) take the text colour so they show in dark mode too.
const dark = (hex: string) => {
  const n = parseInt(hex, 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 70;
};

/** A tool's brand mark in its brand colour, by name; unknown tools get a neutral wrench. Decorative. */
export default function ToolIcon({ name, size = 18 }: { name: string; size?: number }) {
  const key = name.trim().toLowerCase();
  if (key === "aws") return <Cloud size={size} aria-hidden="true" className="text-[#FF9900]" />;
  const i = ICONS[key];
  if (!i) return <Wrench size={size} aria-hidden="true" className="text-muted" />;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={dark(i.hex) ? "currentColor" : `#${i.hex}`}>
      <path d={i.path} />
    </svg>
  );
}
