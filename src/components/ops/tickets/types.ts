import type { TicketCategory, TicketPriority, TicketStatus } from "@/lib/opsTickets"

export type TicketEmployee = { id: string; name: string; role: string }

export type TicketCouple = {
  id?: string
  bride_name: string | null
  groom_name: string | null
  event_type?: string | null
  slug?: string | null
}

export type Ticket = {
  id: string
  number: number
  title: string
  description: string | null
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  created_by: string
  assigned_to: string | null
  wedding_profile_id: string | null
  due_date: string | null
  closed_at: string | null
  created_at: string
  updated_at: string
  creator: TicketEmployee | null
  assignee: TicketEmployee | null
  wedding_profile?: TicketCouple | null
  comment_count?: number
  attachment_count?: number
}

export type TicketAttachment = {
  id?: string
  ticket_id?: string
  comment_id?: string | null
  uploaded_by?: string
  url: string
  name: string
  mime: string
  size: number
  kind: "image" | "document"
  created_at?: string
}

export type TicketComment = {
  id: string
  ticket_id: string
  author_id: string
  body: string
  created_at: string
  author: TicketEmployee | null
}

export type TicketEvent = {
  id: string
  kind: string
  from_value: string | null
  to_value: string | null
  created_at: string
  actor: { id: string; name: string | null } | null
}

export type TicketDetailData = {
  ticket: Ticket
  comments: TicketComment[]
  attachments: TicketAttachment[]
  events: TicketEvent[]
  me: TicketEmployee
}

export type TicketDraft = {
  title: string
  description: string
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  assigned_to: string | null
  due_date: string | null
  wedding_profile_id?: string | null
  attachments: Array<{ url: string; name: string; mime: string; size: number; kind: "image" | "document" }>
}

export type TicketPrefill = {
  status?: TicketStatus
  profileId?: string
  couple?: string | null
}
