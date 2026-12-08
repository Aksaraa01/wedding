import type { Metadata } from "next"

export const metadata: Metadata = {
  manifest: "/manifest-organizer.webmanifest",
}

export default function OrganizerLayout({ children }: { children: React.ReactNode }) {
  return children
}
