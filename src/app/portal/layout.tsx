import type { Metadata, Viewport } from "next"

export const metadata: Metadata = {
  manifest: "/portal/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Portal Klien",
    statusBarStyle: "default",
  },
}

export const viewport: Viewport = {
  themeColor: "#B34E3F",
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return children
}
