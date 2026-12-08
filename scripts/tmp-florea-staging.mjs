import fs from "node:fs"

function env(file) {
  const out = {}
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (m) out[m[1]] = m[2].replace(/^"|"$/g, "")
  }
  return out
}

const e = env(".env.staging")
const url = e.NEXT_PUBLIC_SUPABASE_URL
const key = e.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) throw new Error("staging env incomplete")

const row = {
  code: "florea",
  name: "Florea",
  description:
    "Undangan taman hutan: film pembuka, sampul berfoto, kertas krem bertekstur dan lumut hijau, ornamen bunga serta air terjun, potret mempelai berbingkai mutiara, hitung mundur, galeri, dan ucapan.",
  preview_image_url: "/templates/florea/thumbnail.webp",
  demo_url: "/templates/florea/preview",
  sort_order: 47,
  category: "Floral",
  source_type: "inhouse",
  package_eligibility: [
    "essential", "signature", "prestige", "elite", "cetak_undangan_bonus",
    "bonus_full_custom", "dgb_sistem", "dgb_pro", "dgb_premium", "dgb_prestige", "gt",
  ],
  tier: "Baru",
  is_active: true,
  no_photo: false,
}

const upsert = await fetch(`${url}/rest/v1/web_templates?on_conflict=code`, {
  method: "POST",
  headers: {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=representation",
  },
  body: JSON.stringify(row),
})
const body = await upsert.text()
if (!upsert.ok) throw new Error(`upsert ${upsert.status}: ${body}`)
const saved = JSON.parse(body)
console.log("upserted", saved.map((r) => ({ code: r.code, id: r.id, sort_order: r.sort_order })))

const check = await fetch(`${url}/rest/v1/web_templates?code=eq.florea&select=code,id,name,sort_order,category,tier,source_type,is_active,preview_image_url,demo_url`, {
  headers: { apikey: key, Authorization: `Bearer ${key}` },
})
console.log("verify", await check.text())
