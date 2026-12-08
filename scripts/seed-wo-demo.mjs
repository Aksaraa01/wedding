#!/usr/bin/env node
// Local review seed for Aksaraa Organizer.
//
// Usage (local Supabase):
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 \
//   SUPABASE_SERVICE_ROLE_KEY=<local service role> \
//   node scripts/seed-wo-demo.mjs
//
// Creates 3 published organizer sites (one per theme), an owner login for each,
// packages, a client project with timeline/tasks/guests, and a lead.
// Safe to re-run: it removes the demo organizations and their projects first.

import { createClient } from "@supabase/supabase-js"
import { randomBytes, scryptSync } from "crypto"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required")
  process.exit(1)
}
const db = createClient(url, key)

const PASSWORD = "demo12345"
const IMG = {
  hero: "/templates/evermore/assets/kalyana-gallery-1.webp",
  garden: "/templates/piano-garden/gallery-05.webp",
  studio: "/templates/evermore/assets/kalyana-gallery-7.webp",
  about: "/templates/evermore/assets/kalyana-gallery-7.webp",
  p1: "/templates/evermore/assets/kalyana-gallery-7.webp",
  p2: "/templates/evermore/assets/kalyana-gallery-3.webp",
  p3: "/templates/evermore/assets/kalyana-gallery-12.webp",
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex")
  const hash = scryptSync(password, salt, 64).toString("hex")
  return `scrypt$${salt}$${hash}`
}

function siteContent(org, theme) {
  return {
    hero: {
      eyebrow: `Wedding Organizer · ${org.city}`,
      headline: org.tagline,
      subheadline: org.description,
      imageUrl: theme === "garden" ? IMG.garden : theme === "studio" ? IMG.studio : IMG.hero,
      ctaLabel: "Konsultasi via WhatsApp",
    },
    about: {
      heading: "Perencanaan yang tenang, hasil yang personal.",
      body: org.description,
      imageUrl: IMG.about,
      stats: [
        { value: "120+", label: "Acara terselenggara" },
        { value: "8", label: "Tahun pengalaman" },
        { value: "98%", label: "Klien merekomendasikan" },
      ],
    },
    services: {
      heading: "Layanan",
      intro: "Pilih tingkat pendampingan yang paling sesuai.",
      items: [
        { title: "Full Wedding Planning", description: "Konsep, venue, vendor, undangan, dan koordinasi hari-H." },
        { title: "Partial Planning", description: "Bantuan untuk dekorasi, vendor, rundown, atau undangan." },
        { title: "Day-of Coordination", description: "Tim yang memastikan hari acara berjalan sesuai rencana." },
        { title: "Destination Wedding", description: "Perencanaan acara di luar kota dengan vendor lokal." },
      ],
    },
    packages: {
      heading: "Paket",
      intro: "Harga transparan, disesuaikan dengan skala acara.",
      note: "Semua paket dapat disesuaikan. Hubungi kami untuk penawaran lengkap.",
    },
    portfolio: {
      heading: "Selected Weddings",
      intro: "Sebagian acara yang kami dampingi.",
      items: [
        { title: "Alya & Dimas", venue: "The Langham, Jakarta", imageUrl: IMG.p1, packageName: "Gold - Full Planning", gallery: [IMG.p2, IMG.p3] },
        { title: "Nadia & Raka", venue: "Plataran, Bogor", imageUrl: IMG.p2 },
        { title: "Sinta & Bima", venue: "Katamama, Bali", imageUrl: IMG.p3 },
      ],
    },
    process: {
      heading: "Cara Kami Bekerja",
      intro: "Empat tahap yang membuat persiapan lebih ringan.",
      steps: [
        { title: "01. Konsultasi", description: "Kami mendengar visi, budget, dan prioritas Anda." },
        { title: "02. Konsep & Vendor", description: "Moodboard, rekomendasi vendor, dan rencana biaya." },
        { title: "03. Persiapan", description: "Koordinasi detail, undangan, tamu, dan gladi." },
        { title: "04. Hari-H", description: "Tim hadir penuh agar Anda menikmati acara." },
      ],
    },
    testimonials: {
      heading: "Kata Klien",
      items: [
        { quote: "Semua terasa tenang. Kami benar-benar bisa menikmati hari pernikahan.", author: "Alya & Dimas", event: "Jakarta, 2026" },
        { quote: "Detailnya rapi, komunikasinya jelas, dan timnya sangat membantu keluarga.", author: "Nadia & Raka", event: "Bogor, 2026" },
      ],
    },
    faq: {
      heading: "Pertanyaan yang Sering Diajukan",
      items: [
        { question: "Berapa lama sebelumnya sebaiknya menghubungi WO?", answer: "Idealnya 6–12 bulan sebelum hari-H, tetapi kami juga menerima proyek dengan waktu lebih singkat." },
        { question: "Apakah bisa hanya menggunakan jasa koordinasi hari-H?", answer: "Bisa. Kami menyediakan paket koordinasi hari-H." },
        { question: "Apakah undangan digital sudah termasuk?", answer: "Paket tertentu sudah termasuk undangan digital Aksaraa." },
      ],
    },
    contact: {
      heading: "Daftar / konsultasi",
      whatsapp: org.whatsapp,
      email: org.email,
      address: org.service_area,
      instagram: org.instagram,
    },
    sectionOrder: [],
    hiddenSections: [],
    _theme: theme,
  }
}

const THEME_ORDER = {
  editorial: ["hero", "portfolio", "about", "services", "process", "testimonials", "faq", "packages", "contact"],
  garden: ["hero", "about", "packages", "process", "portfolio", "testimonials", "faq", "contact"],
  studio: ["hero", "about", "services", "portfolio", "process", "testimonials", "packages", "faq", "contact"],
}

const STAGES = [
  ["new", "Proyek Masuk", "Masuk", "Data klien diterima dan proyek disiapkan.", 5],
  ["consultation", "Konsultasi", "Konsultasi", "Diskusi konsep, budget, tanggal, dan kebutuhan acara.", 15],
  ["booking", "Booking & DP", "Booking", "Paket dipilih dan DP dikonfirmasi.", 30],
  ["concept", "Konsep & Vendor", "Konsep", "Moodboard, vendor, dan rundown mulai disusun.", 45],
  ["design", "Desain & Undangan", "Desain", "Dekorasi, undangan, dan detail acara difinalisasi.", 60],
  ["production", "Produksi & Gladi", "Produksi", "Persiapan teknis, gladi, dan koordinasi hari-H.", 80],
  ["event", "Hari-H", "Hari-H", "Acara berlangsung dan tim mendampingi penuh.", 95],
  ["completed", "Selesai", "Selesai", "Acara selesai dan proyek diarsipkan.", 100],
]

const DEMOS = [
  {
    slug: "ever-after",
    name: "Ever After Wedding Organizer",
    tagline: "Merancang hari yang tak terlupakan, dengan ketenangan.",
    description:
      "Ever After adalah wedding organizer boutique di Jakarta yang percaya bahwa pernikahan indah lahir dari detail yang terencana. Kami mendampingi pasangan dari konsep hingga hari-H.",
    city: "Jakarta",
    service_area: "Jakarta, Bogor, Bali",
    whatsapp: "081234567890",
    email: "hello@everafter.test",
    instagram: "@everafter.wo",
    primary: "#8D4D39",
    accent: "#B89058",
    theme: "editorial",
    owner: "Nadia Pratama",
    ownerEmail: "owner@everafter.test",
    packages: [
      { name: "Silver - Day-of Coordination", price: 35000000, inclusions: ["Koordinasi hari-H", "Rundown acara", "1x gladi", "Tim 6 orang"], featured: false },
      { name: "Gold - Full Planning", price: 75000000, inclusions: ["Konsultasi unlimited", "Koordinasi vendor", "Dekorasi & bunga", "Undangan digital", "Tim 12 orang"], featured: true },
      { name: "Platinum - Destination", price: 150000000, inclusions: ["Full planning", "Destination coordination", "Vendor lokal", "Guest management", "Tim 20 orang"], featured: false },
    ],
    project: { bride: "Alya", groom: "Dimas", date: "2027-06-12", guests: 350, phone: "+628111111111", slug: "Alya-Dimas", package: 1, stage: "design", progress: 60 },
    lead: { name: "Rina & Fajar", phone: "+628122222222", date: "2027-02-20", guests: 250, message: "Kami sedang mencari WO untuk akad dan resepsi di Jakarta Selatan." },
  },
  {
    slug: "taman-saraswati",
    name: "Taman Saraswati Weddings",
    tagline: "Garden weddings, thoughtfully planned.",
    description:
      "Taman Saraswati merancang pernikahan taman yang hangat dan personal di Jawa Barat. Kami bekerja dengan florist, venue, dan keluarga untuk menciptakan hari yang terasa seperti rumah.",
    city: "Bogor",
    service_area: "Bogor, Bandung, Jakarta",
    whatsapp: "081298765432",
    email: "hello@saraswati.test",
    instagram: "@tamansaraswati",
    primary: "#6E7F5C",
    accent: "#C9A45C",
    theme: "garden",
    owner: "Saras Wati",
    ownerEmail: "owner@saraswati.test",
    packages: [
      { name: "Garden Essentials", price: 45000000, inclusions: ["Konsep taman", "Koordinasi vendor", "Dekorasi bunga", "Undangan digital"], featured: false },
      { name: "Garden Signature", price: 85000000, inclusions: ["Full planning", "Floral design", "Venue scouting", "Guest management", "Undangan digital"], featured: true },
      { name: "Garden Destination", price: 175000000, inclusions: ["Multi-day event", "Destination vendor", "Accommodation", "Tim 20 orang"], featured: false },
    ],
    project: { bride: "Nadia", groom: "Raka", date: "2027-08-07", guests: 280, phone: "+628133333333", slug: "Nadia-Raka", package: 1, stage: "concept", progress: 45 },
    lead: { name: "Sinta & Bima", phone: "+628144444444", date: "2027-05-15", guests: 180, message: "Kami ingin garden wedding di Bogor, budget sekitar 80 juta." },
  },
  {
    slug: "studio-lumen",
    name: "Studio Lumen Events",
    tagline: "Modern celebrations, engineered with care.",
    description:
      "Studio Lumen adalah tim perencana acara modern di Surabaya. Kami menggabungkan desain kontemporer, produksi rapi, dan komunikasi yang jelas untuk pasangan yang ingin acara terasa segar dan personal.",
    city: "Surabaya",
    service_area: "Surabaya, Malang, Bali",
    whatsapp: "081377778888",
    email: "hello@studiolumen.test",
    instagram: "@studiolumen",
    primary: "#1F3A5F",
    accent: "#D98E4A",
    theme: "studio",
    owner: "Lumen Adi",
    ownerEmail: "owner@lumen.test",
    packages: [
      { name: "Studio Start", price: 30000000, inclusions: ["Konsep modern", "Koordinasi vendor", "Rundown", "Undangan digital"], featured: false },
      { name: "Studio Pro", price: 68000000, inclusions: ["Full planning", "Creative direction", "Production", "Guest management", "Undangan digital"], featured: true },
      { name: "Studio Max", price: 125000000, inclusions: ["Multi-day", "Destination", "Full production", "Tim 18 orang"], featured: false },
    ],
    project: { bride: "Sinta", groom: "Bima", date: "2027-10-23", guests: 220, phone: "+628155555555", slug: "Sinta-Bima", package: 1, stage: "consultation", progress: 15 },
    lead: { name: "Dewi & Arif", phone: "+628166666666", date: "2027-08-08", guests: 300, message: "Butuh WO untuk acara modern di Surabaya." },
  },
]

const CHILD_TABLES = [
  "project_updates",
  "project_tasks",
  "guests",
  "wishes",
  "guest_photos",
  "gift_accounts",
  "gift_addresses",
  "feedback_submissions",
  "wa_blast_schedules",
  "feature_actions",
  "ops_queue",
]

async function deleteProfiles(ids) {
  if (!ids.length) return
  for (const table of CHILD_TABLES) {
    const { error } = await db.from(table).delete().in("wedding_profile_id", ids)
    if (error) console.warn(`cleanup ${table}:`, error.message)
  }
  const { error } = await db.from("wedding_profiles").delete().in("id", ids)
  if (error) throw error
}

async function cleanup(demo) {
  const slug = demo.slug
  const { data: org } = await db.from("organizations").select("id").eq("slug", slug).maybeSingle()

  // Remove only the demo project data. The organization and its members are
  // preserved: accepted team members must survive a seed re-run.
  if (org) {
    const { data: profiles } = await db.from("wedding_profiles").select("id").eq("organization_id", org.id)
    if (profiles?.length) await deleteProfiles(profiles.map((p) => p.id))
    await db.from("wo_packages").delete().eq("organization_id", org.id)
    await db.from("organization_leads").delete().eq("organization_id", org.id)
  }

  // An old run may have left the demo profile behind with organization_id NULL
  // after its organization was deleted (ON DELETE SET NULL).
  const { data: orphan } = await db.from("wedding_profiles").select("id").eq("slug", demo.project.slug)
  if (orphan?.length) await deleteProfiles(orphan.map((p) => p.id))

  return org
}

async function seed(demo) {
  const existing = await cleanup(demo)

  const orgPayload = {
    slug: demo.slug,
    name: demo.name,
    tagline: demo.tagline,
    description: demo.description,
    city: demo.city,
    service_area: demo.service_area,
    whatsapp: demo.whatsapp,
    email: demo.email,
    instagram: demo.instagram,
    primary_color: demo.primary,
    accent_color: demo.accent,
    plan_code: "growth",
    billing_status: "active",
    max_active_projects: 25,
    status: "active",
    is_active: true,
  }

  let org
  if (existing) {
    const { data, error } = await db.from("organizations").update(orgPayload).eq("id", existing.id).select("*").single()
    if (error) throw error
    org = data
  } else {
    const { data, error } = await db.from("organizations").insert(orgPayload).select("*").single()
    if (error) throw error
    org = data
  }

  const content = siteContent(org, demo.theme)
  content.sectionOrder = THEME_ORDER[demo.theme]
  const { data: existingSite } = await db
    .from("organization_sites")
    .select("id")
    .eq("organization_id", org.id)
    .maybeSingle()
  if (existingSite) {
    const { error: siteError } = await db
      .from("organization_sites")
      .update({
        theme_id: demo.theme,
        status: "published",
        published_at: new Date().toISOString(),
        content,
      })
      .eq("id", existingSite.id)
    if (siteError) throw siteError
  } else {
    const { error: siteError } = await db.from("organization_sites").insert({
      organization_id: org.id,
      theme_id: demo.theme,
      status: "published",
      published_at: new Date().toISOString(),
      content,
    })
    if (siteError) throw siteError
  }

  const { data: existingStages } = await db
    .from("organization_stages")
    .select("id")
    .eq("organization_id", org.id)
    .limit(1)
  if (!existingStages?.length) {
    await db.from("organization_stages").insert(
      STAGES.map(([code, label, short, description, progress], i) => ({
        organization_id: org.id,
        code,
        label,
        short_label: short,
        description,
        progress,
        sort_order: i,
      })),
    )
  }

  const { data: existingOwner } = await db
    .from("organization_members")
    .select("id")
    .ilike("email", demo.ownerEmail)
    .maybeSingle()
  if (!existingOwner) {
    const { error: ownerError } = await db.from("organization_members").insert({
      organization_id: org.id,
      email: demo.ownerEmail,
      name: demo.owner,
      role: "owner",
      status: "active",
      password_hash: hashPassword(PASSWORD),
    })
    if (ownerError) throw ownerError
  }

  const { data: pkgRows, error: pkgError } = await db
    .from("wo_packages")
    .insert(
      demo.packages.map((p, i) => ({
        organization_id: org.id,
        name: p.name,
        price: p.price,
        inclusions: p.inclusions,
        entitlement_package_code: i === 0 ? "essential" : i === 1 ? "signature" : "prestige",
        cover_url: i === 0 ? IMG.hero : i === 1 ? IMG.garden : IMG.studio,
        media: i === 1
          ? [
              { kind: "image", url: IMG.p1, name: "portfolio-1.jpg", mime: "image/webp", size: 0 },
              { kind: "image", url: IMG.p2, name: "portfolio-2.jpg", mime: "image/webp", size: 0 },
            ]
          : [],
        is_featured: p.featured,
        sort_order: i,
      })),
    )
    .select("*")
  if (pkgError) throw pkgError

  const p = demo.project
  let { data: user } = await db.from("users").select("id").eq("phone_number", p.phone).maybeSingle()
  if (!user) {
    const { data: created, error: userError } = await db
      .from("users")
      .insert({
        email: `${demo.slug}-${p.slug.toLowerCase()}@organizer.aksaraa.com`,
        password_hash: `wo-${p.slug}`,
        phone_number: p.phone,
        role: "CLIENT",
        pin: "123456",
      })
      .select("id")
      .single()
    if (userError) throw userError
    user = created
  } else {
    await db.from("users").update({ pin: "123456" }).eq("id", user.id)
  }

  const chosen = pkgRows[p.package] || pkgRows[0]
  const { data: profile, error: profileError } = await db
    .from("wedding_profiles")
    .insert({
      user_id: user.id,
      event_type: "wedding",
      bride_name: p.bride,
      groom_name: p.groom,
      estimated_wedding_date: p.date,
      estimated_guest_count: p.guests,
      slug: p.slug,
      whatsapp_number: p.phone,
      package_type: chosen.entitlement_package_code,
      payment_status: "PARTIAL_DP",
      total_project_cost: chosen.price,
      organization_id: org.id,
      wo_package_id: chosen.id,
      wo_stage: p.stage,
      wo_progress: p.progress,
      wo_project_price: chosen.price,
      wo_started_at: "2026-01-15",
      is_published: false,
    })
    .select("*")
    .single()
  if (profileError) throw profileError

  const { error: updatesError } = await db.from("project_updates").insert([
    { organization_id: org.id, wedding_profile_id: profile.id, stage_code: "new", title: "Proyek dibuat", body: `Selamat datang, ${p.bride} & ${p.groom}. Kami senang bisa mendampingi persiapan pernikahan Anda.`, progress: 5, visibility: "client", attachments: [], created_at: "2026-01-15T09:00:00Z" },
    { organization_id: org.id, wedding_profile_id: profile.id, stage_code: "booking", title: "Paket & DP dikonfirmasi", body: `Paket ${chosen.name} sudah dikonfirmasi. DP diterima dan slot tanggal Anda aman.`, progress: 30, visibility: "client", attachments: [], created_at: "2026-02-02T10:30:00Z" },
    { organization_id: org.id, wedding_profile_id: profile.id, stage_code: p.stage, title: "Moodboard disetujui", body: "Palet warna, bunga, dan arah dekorasi sudah disetujui. Berikutnya kami menyusun rundown dan detail vendor.", progress: p.progress, visibility: "client", created_at: "2026-03-10T14:00:00Z", attachments: [
      { kind: "image", url: IMG.about, name: "moodboard.webp", mime: "image/webp", size: 0 },
      { kind: "document", url: "/cs/pricelist/aksaraa-wedding-pricelist.pdf", name: "MoM-diskusi-10-Maret.pdf", mime: "application/pdf", size: 0 },
    ] },
    { organization_id: org.id, wedding_profile_id: profile.id, stage_code: p.stage, title: "Catatan internal", body: "Cek kontrak venue dan deadline pembayaran vendor berikutnya.", progress: p.progress, visibility: "internal", attachments: [], created_at: "2026-03-11T08:00:00Z" },
  ])
  if (updatesError) throw updatesError

  const { error: tasksError } = await db.from("project_tasks").insert([
    { organization_id: org.id, wedding_profile_id: profile.id, title: "Konfirmasi jumlah tamu final", status: "doing", client_visible: true, client_can_complete: true, requires_attachment: false, client_attachments: [], sort_order: 1, due_date: "2027-01-15" },
    { organization_id: org.id, wedding_profile_id: profile.id, title: "Upload daftar tamu", status: "todo", client_visible: true, client_can_complete: true, requires_attachment: true, attachment_prompt: "Upload daftar tamu (Excel/PDF) sebelum menyelesaikan task ini.", client_attachments: [], sort_order: 2, due_date: "2027-02-01" },
    { organization_id: org.id, wedding_profile_id: profile.id, title: "Pilih lagu masuk & video", status: "todo", client_visible: true, client_can_complete: true, requires_attachment: false, client_attachments: [], sort_order: 3, due_date: "2027-03-01" },
    { organization_id: org.id, wedding_profile_id: profile.id, title: "Finalisasi rundown", status: "todo", client_visible: false, client_can_complete: true, requires_attachment: false, client_attachments: [], sort_order: 4, due_date: "2027-04-01" },
    { organization_id: org.id, wedding_profile_id: profile.id, title: "Kirim link undangan ke tamu", status: "todo", client_visible: true, client_can_complete: true, requires_attachment: false, client_attachments: [], sort_order: 5, due_date: "2027-05-01" },
  ])
  if (tasksError) throw tasksError

  await db.from("guests").insert(
    [
      ["Budi Santoso", "HADIR", true],
      ["Sari Dewi", "HADIR", false],
      ["Andi Wijaya", "BELUM_RESPON", false],
      ["Maya Putri", "HADIR", true],
      ["Rizky Pratama", "TIDAK_HADIR", false],
    ].map(([name, rsvp, checked]) => ({
      wedding_profile_id: profile.id,
      name,
      phone_number: "",
      table_number: "TBA",
      category: "Umum",
      rsvp_status: rsvp,
      is_checked_in: checked,
      guest_count: 2,
    })),
  ).then(({ error }) => { if (error) throw error })

  await db.from("organization_leads").insert({
    organization_id: org.id,
    name: demo.lead.name,
    bride_name: demo.lead.name.split(" & ")[0] || null,
    groom_name: demo.lead.name.split(" & ")[1] || null,
    package_interest: demo.packages[1]?.name || null,
    phone: demo.lead.phone,
    wedding_date: demo.lead.date,
    guest_count: demo.lead.guests,
    message: demo.lead.message,
    source: "website",
    status: "new",
  })

  console.log(`✓ ${demo.slug} (${demo.theme}) owner: ${demo.ownerEmail} / ${PASSWORD}`)
  console.log(`  site   http://localhost:3000/o/${demo.slug}`)
  console.log(`  portal http://localhost:3000/portal/${demo.slug}`)
  console.log(`  client ${p.phone} / PIN 123456`)
}

for (const demo of DEMOS) {
  await seed(demo)
}

console.log("\nSelesai. Login WO di http://localhost:3000/organizer/login")
