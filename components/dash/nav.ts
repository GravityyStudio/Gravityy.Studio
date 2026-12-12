import {
  BarChart3,
  CalendarCheck,
  Braces,
  Briefcase,
  Columns3,
  ExternalLink,
  FileText,
  FolderKanban,
  Image,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Palette,
  PenLine,
  Puzzle,
  Quote,
  Radar,
  Receipt,
  Repeat,
  ScrollText,
  Send,
  Settings,
  Shield,
  Tag,
  Type,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { PAGE_KEYS } from "@/lib/page-keys";

export type NavGroup = { group: string; items: [label: string, href: string, icon: LucideIcon][] };

export const ADMIN_NAV: NavGroup[] = [
  {
    group: "Sales and operations",
    items: [
      ["Overview", "/admin", LayoutDashboard],
      ["Leads", "/admin/leads", Columns3],
      ["Bookings", "/admin/bookings", CalendarCheck],
      ["Discovery", "/admin/discovery", Radar],
      ["Outreach", "/admin/outreach", Send],
      ["Clients", "/admin/clients", Users],
      ["Subscriptions", "/admin/subscriptions", Repeat],
      ["Projects", "/admin/projects", FolderKanban],
      ["Tickets & requests", "/admin/tickets", LifeBuoy],
      ["Quotes & invoices", "/admin/documents", FileText],
      ["Payments", "/admin/invoices", Receipt],
    ],
  },
  {
    group: "Site CMS",
    items: [
      ["Pages", "/admin/cms/home", FileText],
      ["Media", "/admin/cms/media", Image],
      ["Theme", "/admin/cms/theme", Palette],
      ["Typography", "/admin/cms/typography", Type],
      ["Menu", "/admin/cms/navigation", Menu],
      ["Site settings", "/admin/cms/settings", Settings],
      ["Raw JSON", "/admin/cms/json", Braces],
    ],
  },
  {
    group: "Content",
    items: [
      ["Case studies", "/admin/content/case_studies", Briefcase],
      ["Blog", "/admin/content/posts", PenLine],
      ["Testimonials", "/admin/content/testimonials", Quote],
      ["Team", "/admin/content/team", Users],
      ["Plans", "/admin/content/plans", Tag],
      ["Add-ons", "/admin/content/addons", Puzzle],
    ],
  },
  {
    group: "System",
    items: [
      ["Audit log", "/admin/audit-log", ScrollText],
      ["Client portal", "/portal", ExternalLink],
    ],
  },
];

/** Extra paths that light up an item: "Pages" stays active on every page editor (/admin/cms/<page>). */
export const ADMIN_ALSO: Record<string, string[]> = { "/admin/cms/home": PAGE_KEYS.map((k) => `/admin/cms/${k}`) };

const PORTAL_NAV: NavGroup[] = [
  {
    group: "Workspace",
    items: [
      ["Overview", "/portal", LayoutDashboard],
      ["Projects", "/portal/projects", FolderKanban],
      ["Service requests", "/portal/requests", Send],
      ["Support tickets", "/portal/tickets", LifeBuoy],
      ["Reports", "/portal/reports", BarChart3],
    ],
  },
  {
    group: "Account",
    items: [
      ["Plan & billing", "/portal/billing", Wallet],
      ["Add-ons", "/portal/addons", Puzzle],
      ["Invoices", "/portal/invoices", Receipt],
      ["Settings", "/portal/settings", Settings],
    ],
  },
];

const TO_ADMIN: NavGroup = { group: "Studio", items: [["Admin panel", "/admin", Shield]] };

/** The admin link is only listed for admin accounts (the /admin layout enforces it anyway). */
export const portalNav = (admin: boolean) => (admin ? [...PORTAL_NAV, TO_ADMIN] : PORTAL_NAV);
