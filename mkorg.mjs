import fs from 'node:fs'
import { randomBytes, scrypt as scryptCb } from 'node:crypto'
import { promisify } from 'node:util'
const scrypt = promisify(scryptCb)
function load(file){const out={};for(const line of fs.readFileSync(file,'utf8').split('\n')){const m=line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)\s*$/);if(!m)continue;out[m[1]]=m[2].replace(/^["']|["']$/g,'')}return out}
const env={...load('.env.build.prod'),...load('.env.runtime.prod')}
const { createClient } = await import('@supabase/supabase-js')
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const slug = 'whitelabel-test'
const { data: existing } = await sb.from('organizations').select('id, slug').eq('slug', slug).maybeSingle()
if (existing) { console.log('already exists', existing.id); process.exit(0) }
const salt = randomBytes(16).toString('hex')
const key = await scrypt('demo12345', salt, 64)
const password_hash = `scrypt$${salt}$${key.toString('hex')}`
const { data: org, error: orgErr } = await sb.from('organizations').insert({
  slug, name: 'White Label Test', vertical: 'wedding',
  tagline: 'Undangan dan website dengan brand kami sendiri.',
  description: 'Organizer testing untuk memastikan white label berjalan.',
  city: 'Jakarta', service_area: 'Jakarta dan sekitarnya',
  whatsapp: '081234567800', email: 'hello@whitelabel.test',
  primary_color: '#2F5D50', accent_color: '#C8A24A',
  plan_code: 'starter', billing_status: 'trial', max_active_projects: 5,
  status: 'active', is_active: true,
}).select('id, slug, name').single()
if (orgErr) { console.error('org failed', orgErr.message); process.exit(1) }
const { error: memErr } = await sb.from('organization_members').insert({
  organization_id: org.id, email: 'owner@whitelabel.test', name: 'Owner White Label',
  role: 'owner', status: 'active', password_hash,
})
if (memErr) { console.error('member failed', memErr.message); process.exit(1) }
const { error: siteErr } = await sb.from('organization_sites').insert({
  organization_id: org.id, theme_id: 'editorial', status: 'published', content: {}, published_at: new Date().toISOString(),
})
if (siteErr) { console.error('site failed', siteErr.message); process.exit(1) }
const pkgs = [
  { name: 'Test Silver', price: 25000000, inclusions: ['Konsep acara', 'Koordinasi vendor', 'Undangan digital'], is_featured: false, sort_order: 1 },
  { name: 'Test Gold', price: 45000000, inclusions: ['All Silver', 'Dekorasi bunga', 'Guest management', 'Undangan digital'], is_featured: true, sort_order: 2 },
]
const { error: pkgErr } = await sb.from('wo_packages').insert(pkgs.map((p) => ({ ...p, organization_id: org.id, is_active: true, media: [] })))
if (pkgErr) { console.error('packages failed', pkgErr.message); process.exit(1) }
console.log(JSON.stringify({ org }))
fs.writeFileSync('/tmp/test-org.json', JSON.stringify({ orgId: org.id, slug: org.slug }))
