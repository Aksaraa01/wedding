# Deploy Sementara & Failover Rendah Risiko — Biznet VPS ⇄ Fly standby

Runbook permanen — dibuat 15 Des 2026, dipindahkan ke repo 16 Des 2026
(sebelumnya `~/.opencode/plan/deploy-sementara-failover-rendah-risiko.md`).
Ditautkan dari `docs/standby-fly.md` dan bagian Deploy di `AGENTS.md`.

> Status 16 Des 2026: Langkah 0 (§2) **selesai** — kode standby sudah ada di
> `origin/main` dan `origin/prod` (`ops/fly/fly.toml`, `scripts/ops/standby.sh`,
> `src/components/InvitationPaused.tsx`, `scripts/ops/failover.mjs`
> terverifikasi ada di kedua branch). §1 diperbarui 16 Des 2026; audit
> paritas failback (nol feature gap) ada di §4.3. Worktree standby kini
> permanen di `~/development/standby-build` (dipindah 16 Des 2026 dari temp
> macOS).

Selama origin utama (Biznet VPS `103.93.135.176`) mati, dokumen ini menggantikan
alur deploy di `AGENTS.md`. Setelah Biznet pulih, alur normal `AGENTS.md` berlaku
lagi, ditambah bagian "Failover rutin" di bawah agar Fly tetap sinkron.

---

## 0. Prinsip yang menjaga risiko tetap rendah

1. **Satu artefak, dua origin.** Satu build `build:env --env prod` dari satu commit
   `origin/prod` dikirim ke VPS (via `scripts/deploy.sh`) dan ke Fly (via
   `scripts/ops/standby.sh`). `BUILD_ID`, `RELEASE.json`, `node_modules` harus
   identik. Tidak ada build kedua khusus Fly (Dockerfile hanya `COPY`).
2. **`prod` tetap satu-satunya sumber rilis.** Alur `main` → verifikasi staging →
   `release:pick` ke `prod` → deploy tidak berubah. Tidak ada commit langsung ke
   `prod` khusus keadaan darurat.
3. **Fly = prod selama Biznet mati; setelah Biznet pulih Fly tetap hidup sebagai
   standby panas.** Jangan pernah menghapus app, machine, certificate, secret,
   DNS validation record, atau snapshot failover.
4. **Kode standby inert di VPS.** Semua perilaku khusus standby digate oleh
   `STANDBY_ORIGIN=1` (di `ops/fly/fly.toml`) atau `FLY_APP_NAME` (disuntik Fly).
   VPS tidak pernah punya kedua variabel itu → kode yang sama berjalan normal di
   Biznet tanpa cabang rilis terpisah.
5. **DNS hanya berubah lewat `scripts/ops/failover.mjs`.** Default-nya dry-run;
   `--apply` wajib eksplisit. Snapshot record Biznet disimpan di
   `.ops-state/failover-latest.json` dan tidak pernah ditimpa nilai standby.
6. **Deploy ke origin yang sedang tidak melayani lebih dulu.** Smoke-test di sana,
   baru deploy origin yang sedang menerima tamu.
7. **Failback hanya dari bukti paritas (§4.3).** Fitur yang naik ke Fly selama
   Biznet mati selalu lewat `prod` (§0.2), jadi tidak ada commit liar di Fly.
   Sebelum DNS kembali, paritas commit/secret/schema dibuktikan read-only —
   VPS tidak pernah menerima build yang tertinggal dari Fly.

---

## 1. Kondisi terkini (diperbarui 16 Des 2026; snapshot asli 15 Des ditandai)

| Hal | Status |
|---|---|
| Biznet `103.93.135.176` | **masih mati per 16 Des 2026** (SSH outage; `wedding-stg`/`wp`/`cdn` tak terjangkau; edge Cloudflare hidup). Snapshot asli: mati dari 2 jaringan |
| `wedding.aksaraa.com` + `*.wedding.aksaraa.com` | DNS ke Fly `66.241.125.46`, `origin: standby` |
| `wp.aksaraa.com`, `cdn`, `staging`, `wedding-stg` | tak terjangkau — tetap di Biznet (mati). `education.aksaraa.com` kini **menjawab (HTTP 307)** per 16 Des — tidak lagi 522 seperti snapshot 15 Des |
| Canonical redirect `*.aksaraa.com` → `*.wedding.aksaraa.com` | terpasang di Cloudflare edge |
| Profil WP di standby | halaman maintenance 200 (bukan undangan) |
| Worker di Fly | mati (`STANDBY_ORIGIN=1`): WP sync, project completion, CS re-engage |
| Fly image | `deployment-01M9YPFV1CA8A578ZPT26B6EM9` (16 Des), machine `e820794ce46128` (sin). Snapshot asli: `deployment-01M9STZS78659B5J4Q4C9AG488` |
| Fly build live | commit `0debb320` = tip `origin/prod` (16 Des 2026, `buildId 9_c_Wk2R4BbocLUIbMysH`). Snapshot asli: `d4f05af5` di `feat/fly-standby` |
| Kode standby di `origin/prod` | **SUDAH ADA (diperbarui 16 Des 2026)** — snapshot asli 15 Des: BELUM ADA, hanya di `feat/fly-standby` (9 commit di atas `prod`; tip `c2cd8b66` hanya mengubah skrip redirect, app tidak berubah). Langkah 0 (§2) kini selesai di `main` dan `prod` |
| `origin/main` / `origin/prod` | tip `3f7c2eaf` / `0debb320` (16 Des 2026). Snapshot asli: `main` 755 commit di depan `prod`, satu-satunya overlap standby di `page.tsx` |
| Working tree utama | branch `wip/organizer-local-20261212-2133` (stale) — **jangan build/deploy dari sini**; hanya ambil `.env.*` darinya |
| `.ops-state/` | di worktree permanen `~/development/standby-build/.ops-state` (gitignored; `standby-secrets.json` 600, direktori 700; berisi snapshot DNS + secret standby) |

> **Konsekuensi penting (historis — sudah selesai lewat Langkah 0):** saat
> dokumen dibuat `origin/prod` belum memuat `src/proxy.ts` host routing,
> `InvitationPaused`, `wpPostCache` timeout, `ops/fly/*`, atau skrip failover.
> Build dari `origin/prod` lalu mengirimnya ke Fly akan menghilangkan perilaku
> standby (host `{slug}.wedding.aksaraa.com` tidak dirutekan). Karena itu Langkah 0
> wajib sekali sebelum deploy prod pertama lewat Fly.

---

## 2. Langkah 0 — Masukkan kode standby ke `main` dan `prod` (sekali saja)

Di worktree standby, branch `feat/fly-standby` = `prod` + 9 commit standby; 4 commit
terakhir belum di-push ke `origin/feat/fly-standby`.

Fakta pendukung: dari 15 file yang disentuh commit standby, **14 file identik
antara `prod` dan `main`** (tidak pernah berubah di main). Hanya
`src/app/w/[slug]/page.tsx` yang berbeda (main 783 baris vs prod 757). Jadi
hanya ada satu konflik kecil, bukan 755 commit konflik.

Solusi dua langkah: `prod` di-fast-forward ke branch standby (prod adalah
leluhur branch itu, jadi nol konflik dan branch prod langsung sama dengan yang
sudah berjalan di Fly), lalu 9 commit yang sama di-cherry-pick ke `main` dengan
satu resolusi manual di `page.tsx`.

**Peringatan worktree (cek 15 Des — jangan `git switch` di sembarang worktree):**

| Branch | Checked out di | Kondisi |
|---|---|---|
| `feat/fly-standby` | `.../standby-build` | worktree ini; ahead 4 dari origin |
| `main` | `.../wt-port` | bersih, behind 1 dari origin/main |
| `prod` | `.../wt-prod-reconcile` | **ahead 1 dari origin/prod** — ada commit lokal `450c6c03 fix(notify): require an explicit WA_SALES_GROUP_JID` yang belum di-push |

Karena `main` dan `prod` sudah di-checkout di worktree lain, `git switch main` /
`git switch prod` di `standby-build` akan ditolak git. Dan commit lokal
`450c6c03` di `prod` **tidak boleh hilang** — konfirmasi dulu ke pemiliknya
sebelum menyentuh branch `prod`.

```bash
export DEVELOPER_DIR=/Library/Developer/CommandLineTools
WT="/Users/delanataliamalau/development/standby-build"

# 1. amankan branch standby (4 commit terakhir belum di-push)
git -C "$WT" push origin feat/fly-standby

# 2. prod: periksa worktree prod dulu
git -C /private/var/folders/h9/00699n8j5_72btn55c8dfg400000gn/T/opencode/wt-prod-reconcile \
  status -sb
git -C /private/var/folders/h9/00699n8j5_72btn55c8dfg400000gn/T/opencode/wt-prod-reconcile \
  log --oneline origin/prod..HEAD          # harus 450c6c03
# Setelah commit 450c6c03 diamankan/dikoordinasikan, fast-forward origin/prod ke
# feat/fly-standby (origin/prod f7e6a47f adalah leluhur branch; linear push):
git -C "$WT" push origin feat/fly-standby:prod
# Lalu wt-prod-reconcile tinggal di-rebase/pull oleh pemiliknya (jangan reset paksa).

# 3. main: pakai worktree sementara (main sedang checkout di wt-port), lalu
#    cherry-pick 9 commit standby (515b5255..c2cd8b66). 8 commit bersih;
#    commit f1b8a2da konflik hanya di page.tsx.
git -C "$WT" worktree add --detach /tmp/wt-standby-main origin/main
cd /tmp/wt-standby-main
git cherry-pick 515b5255^..c2cd8b66
```

Resolusi konflik `page.tsx` (ambil versi main, lalu port 3 sisipan):

1. Import setelah `InvitationAccessClosed`:
   `import InvitationPaused from "@/components/InvitationPaused"`
2. Setelah `export const revalidate = 60`:
   `const standbyOrigin = process.env.STANDBY_ORIGIN === "1" || Boolean(process.env.FLY_APP_NAME)`
3. Sisipkan blok ini **sebelum** `const wpPostAlive = ...` (bukan setelahnya —
   tujuannya melewati probe 5 detik):
   ```tsx
   if (standbyOrigin && !isInhouse && profile.active_wp_post_id) {
     return <InvitationPaused coupleName={resolveCoupleName(profile)} language={lang} />
   }
   ```
   `resolveCoupleName` dan `lang` sudah ada di versi main (baris ~543).
   Konteks lain (access gate, publish gate) tidak perlu diubah.

```bash
# lanjutkan cherry-pick setelah resolusi
git add 'src/app/w/[slug]/page.tsx'
git cherry-pick --continue
# ulangi sampai 9 commit selesai

# 4. verifikasi tidak ada perilaku VPS yang berubah
grep -rn "STANDBY_ORIGIN\|FLY_APP_NAME" src/ | cat   # semua harus digate
npx tsc --noEmit                                     # typecheck
npm run build:env -- --env staging                   # contract build bersih (lokal)

# 5. push ke main (HEAD detached -> update origin/main fast-forward)
git push origin HEAD:main
# worktree sementara boleh dihapus setelah push sukses (dari repo utama):
#   git worktree remove /tmp/wt-standby-main
```

Catatan release train: commit standby juga ada di main dengan SHA baru. Untuk
rilis fitur berikutnya, `release:pick` memilih commit fitur dari main seperti
biasa; commit standby tidak perlu di-pick lagi (sudah di prod; jika ter-pick,
`release:pick` melewatinya sebagai empty commit).

Checklist setelah Langkah 0:

- [ ] `git cat-file -e origin/prod:ops/fly/fly.toml` → ada
- [ ] `git cat-file -e origin/prod:scripts/ops/standby.sh` → ada
- [ ] `git cat-file -e origin/prod:src/components/InvitationPaused.tsx` → ada
- [ ] `git log --oneline origin/prod` memuat commit standby
- [ ] `main` dan `prod` sama-sama memuat kode standby (agar pick berikutnya tidak
      menimpanya)

---

## 3. Alur deploy sementara — Biznet mati, Fly melayani prod

Ini alur yang dipakai **sekarang** sampai Biznet pulih. Sama dengan rilis biasa
sampai `prod`; bedanya hanya verifikasi staging dan target deploy.

### 3.1 Rilis ke `prod` (tetap alur release train)

**Preamble wajib untuk SEMUA shell yang memanggil `standby.sh`, `failover.mjs`,
atau `canonical-redirect.mjs`** — skrip membaca `.env.ops`/`.env.local.prod`
dari `ENV_ROOT`, bukan dari worktree `/tmp`:

```bash
export DEVELOPER_DIR=/Library/Developer/CommandLineTools
REPO_MAIN="/Users/delanataliamalau/development/Wedding Experience"
WT="/Users/delanataliamalau/development/standby-build"
export ENV_ROOT="$REPO_MAIN"
```

Langkah rilis:

```bash
# (1) perubahan masuk main seperti biasa; jangan pakai checkout utama
#     (checkout utama ada di branch stale wip/organizer-local-20261212-2133)
# (2) staging VPS mati -> verifikasi staging dijalankan LOKAL dari WORKTREE BERSIH
#     commit yang mau dirilis (bukan dari checkout utama):
git worktree add --detach /tmp/stage-check <sha-main>
cd /tmp/stage-check
cp -Rc "$REPO_MAIN/node_modules" ./node_modules
set -a; source "$REPO_MAIN/.env.build.staging"; source "$REPO_MAIN/.env.runtime.staging"; set +a
npm run build:env -- --env staging
cp -r .next/static .next/standalone/.next/static && cp -r public .next/standalone/public
PORT=3100 HOSTNAME=127.0.0.1 node .next/standalone/server.js &
# smoke: /w/rafi-novi?to=Tamu, /api/health, /templates, RSVP/wishes, scanner
# (3) catat verifikasi staging di ledger (wajib untuk gate prod)
#     release:verify HANYA menulis file; harus commit + push ke main agar
#     predeploy-guard (membaca origin/main:releases/ledger.jsonl) melihatnya.
#     Jangan `git switch main` di checkout utama (branch-nya wip, dipakai agent
#     lain). Pakai worktree detached dari origin/main:
cd "$WT"
git fetch origin
git worktree add --detach /tmp/wt-release origin/main
cd /tmp/wt-release
npm run release:verify -- --env staging --commit <sha-main> --note "local standalone smoke (Biznet down)"
git add releases/ledger.jsonl && git commit -m "chore(release): verify <sha-main> on staging (local smoke)"
git push origin HEAD:main

# (4) pick ke prod: branch prod di-checkout di wt-prod-reconcile (lihat
#     peringatan worktree di Langkah 0; ada commit lokal 450c6c03 yang belum
#     di-push). Jangan reset paksa. Setelah dipastikan aman:
#     cd /private/var/folders/h9/00699n8j5_72btn55c8dfg400000gn/T/opencode/wt-prod-reconcile
#     git pull --ff-only   (atau rebase bila perlu; selesaikan 450c6c03 dulu)
#     Pastikan working tree prod memuat entri `verified` staging untuk SHA ini.
#     release:pick membaca releases/ledger.jsonl DARI WORKING TREE prod, bukan
#     origin/main — bila belum ada, salin entri verified dari main ke ledger prod
#     dan commit, atau pakai jalur tag yang direkomendasikan AGENTS.md.
cd /private/var/folders/h9/00699n8j5_72btn55c8dfg400000gn/T/opencode/wt-prod-reconcile
npm run release:pick -- <sha-main>
git add releases/ledger.jsonl 2>/dev/null || true
git commit -m "chore(release): record pick <sha-main>" 2>/dev/null || true
git push origin prod
```

Catatan:
- `prod` melarang merge non-linear (`main` → `prod` ditolak ruleset). Hanya
  fast-forward (Langkah 0) atau cherry-pick (`release:pick`).
- Jangan lepas `worktree remove /tmp/stage-check` / `/tmp/wt-release` sebelum
  selesai; hapus setelah verifikasi.

### 3.2 Build artefak prod sekali

Gunakan worktree bersih di `origin/prod`, karena `build:env` menolak tree kotor.

```bash
git fetch origin
git worktree add --detach /tmp/build-prod origin/prod
cd /tmp/build-prod
cp -Rc "$REPO_MAIN/node_modules" ./node_modules
# salin state ops (gitignored) ke worktree build
cp -R "$WT/.ops-state" ./.ops-state

export DEVELOPER_DIR=/Library/Developer/CommandLineTools
export ENV_ROOT="$REPO_MAIN"     # .env.* tetap dibaca dari checkout utama
set -a; source "$REPO_MAIN/.env.build.prod"; source "$REPO_MAIN/.env.runtime.prod"; set +a

# migrasi DB prod (shared oleh VPS & Fly) harus sudah diterapkan lebih dulu
node scripts/check-schema.mjs --env prod

# build yang sama persis dengan yang biasa dikirim deploy.sh
scripts/ops/standby.sh build --branch prod
```

Catatan:
- `build:env` memverifikasi bersih, HEAD == `origin/prod` (dengan `--branch prod`),
  kontrak `NEXT_PUBLIC_*`, menjalankan `check-schema --env prod` otomatis, dan
  menulis `RELEASE.json`. `node scripts/check-schema.mjs --env prod` boleh
  dijalankan sendiri lebih dulu untuk memastikan (sudah termasuk di build:env).
- `.ops-state` berisi rahasia (snapshot DNS + `standby-secrets.json`). Salin
  hanya ke worktree lokal, jangan commit, jaga izin:
  `chmod -R go-rwx .ops-state`.

### 3.3 Deploy ke Fly (origin yang sedang melayani)

```bash
cd /tmp/build-prod
export ENV_ROOT="$REPO_MAIN"
set -a; source "$REPO_MAIN/.env.local.prod"; set +a   # FLY_API_TOKEN
scripts/ops/standby.sh deploy      # docker build linux/amd64 -> fly deploy -> smoke fly.dev
```

Catatan: Docker lokal terpasang dan berjalan (dicek 15 Des). Jika Docker tidak
tersedia, skrip jatuh ke remote builder (`FLY_REMOTE_BUILD=1`), tetapi local build
lebih cepat dan tidak mengunggah konteks ke Fly.

Yang terjadi: `flyctl deploy --local-only --ha=false`, machine baru dibuat, lalu
health check `/api/health` (30 dtk) menggantikan yang lama. DNS tidak berubah,
secret tetap. Jendela restart ~2 detik.

### 3.4 Verifikasi setelah deploy (wajib, lewat domain prod)

```bash
curl -s https://wedding.aksaraa.com/api/health            # origin "standby", db "ok"
# bukti commit yang benar-benar berjalan di Fly (token = CRON_SECRET dari
# .ops-state/standby-secrets.json; jangan cetak tokennya):
TOKEN=$(node -e 'process.stdout.write(require("./.ops-state/standby-secrets.json").CRON_SECRET)')
curl -s -H "X-Health-Token: $TOKEN" \
  https://aksaraa-wedding-standby.fly.dev/api/health/env   # cek commit == origin/prod
curl -s -o /dev/null -w "%{http_code}\n" "https://wedding.aksaraa.com/w/rafi-novi?to=Tamu"   # 200
curl -s -o /dev/null -w "%{http_code}\n" -L "https://<slug>.aksaraa.com/?to=Tamu"            # 200 (via redirect)
curl -s -o /dev/null -w "%{http_code}\n" "https://wedding.aksaraa.com/api/ops/queue"         # sesuai sesi
```

Catatan: untuk pasangan selain `rafi-novi`, lakukan **GET read-only saja**
(kebijakan testing produksi). Jangan mengubah data tamu profil lain.

Untuk profil WP sementara tetap 200 maintenance — itu diharapkan sampai Biznet
pulih atau sampai `wpFallback.ts` dikerjakan.

Catat rilis: commit SHA, image Fly id (`flyctl releases -a aksaraa-wedding-standby`),
waktu, dan penanggung jawab.

### 3.5 Rollback deploy Fly

```bash
flyctl releases -a aksaraa-wedding-standby
flyctl deploy --image <image-id-prev> -a aksaraa-wedding-standby
```

Atau build ulang commit prod sebelumnya dari worktree bersih lalu ulangi 3.2–3.4.
Fly deploy tidak menyentuh database; migrasi DB tidak di-rollback otomatis
(sebab itu migrasi wajib expand/contract).

---

## 4. Alur dengan dua origin sehat — jaga Fly tetap sama dengan prod

Setelah Biznet pulih, **setiap rilis prod juga dikirim ke Fly** supaya failover
berikutnya tidak pernah jatuh ke build basi. Urutan: origin non-aktif dulu.

### 4.1 Normal — DNS di Biznet (Biznet aktif, Fly standby)

1. Build artefak prod sekali (Langkah 3.2) dari `origin/prod`.
2. Deploy ke **Fly** dulu (tidak menerima traffic):
   `scripts/ops/standby.sh deploy`, lalu smoke `https://aksaraa-wedding-standby.fly.dev/w/rafi-novi?to=Tamu`.
3. Deploy artefak yang sama ke **VPS** (aktif): `npm run deploy -- --target prod --branch prod`.
4. Verifikasi `https://wedding.aksaraa.com/api/health` → `origin: "biznet"`.

Jika langkah 2 gagal: VPS tidak tersentuh, prod tetap versi lama. Jika langkah 3
gagal: `deploy.sh` rollback otomatis ke snapshot build sebelumnya; Fly sudah versi
baru tetapi tidak menerima traffic — ulangi deploy VPS atau kembalikan Fly dengan
image sebelumnya agar keduanya sama.

### 4.2 Saat Fly aktif (Biznet baru pulih, DNS belum dikembalikan)

Deploy ke **VPS** dulu (non-aktif): build dari commit prod yang sama, jalankan
`npm run deploy -- --target prod --branch prod`, verifikasi lewat host:

```bash
ssh -i ~/.ssh/aksaraa_deploy askaraa@103.93.135.176 \
  "curl -s http://127.0.0.1:3002/api/health"
```

Harus `origin: "biznet"`, `db: "ok"`, dan `RELEASE.json` di
`/var/www/aksara-wedding/.next/standalone/RELEASE.json` pada commit yang sama
dengan Fly. Bandingkan commit kedua origin lewat `/api/health/env`:

```bash
# VPS, lewat SSH (token diambil dari env host, tidak dicetak):
TOKEN=$(ssh -i ~/.ssh/aksaraa_deploy askaraa@103.93.135.176 \
  "grep -m1 '^HEALTH_TOKEN=' /var/www/aksara-wedding/.env.production 2>/dev/null | cut -d= -f2- || grep -m1 '^CRON_SECRET=' /var/www/aksara-wedding/.env.production | cut -d= -f2-")
ssh -i ~/.ssh/aksaraa_deploy askaraa@103.93.135.176 \
  "curl -s -H 'X-Health-Token: $TOKEN' http://127.0.0.1:3002/api/health/env"

# Fly:
FTOKEN=$(node -e 'process.stdout.write(require("./.ops-state/standby-secrets.json").CRON_SECRET)')
curl -s -H "X-Health-Token: $FTOKEN" https://aksaraa-wedding-standby.fly.dev/api/health/env
```

**Penting saat DNS masih mengarah ke Fly:** `deploy.sh` menjalankan
`postdeploy-smoke.mjs --base https://wedding.aksaraa.com` yang saat itu mengenai
Fly (bukan VPS). Bukti utama VPS sehat adalah asersi SSH `health/env` + `RELEASE.json`
di atas; setelah DNS dikembalikan ke Biznet, jalankan lagi
`node scripts/postdeploy-smoke.mjs --base https://wedding.aksaraa.com` untuk
memastikan yang diuji benar-benar VPS.

Baru setelah itu deploy Fly (atau sudah sama), lalu urus kembali ke Biznet
(Bagian 5).

### 4.3 Audit paritas wajib sebelum kembali ke Biznet (nol feature gap)

Jalankan audit **read-only** ini sebelum §5.1 dinyatakan hijau. Prinsipnya
(§0.7): selama outage fitur hanya naik lewat `prod` (§0.2/§3), jadi Fly tidak
pernah punya commit di luar `prod` — audit ini membuktikannya berdasarkan
bukti live, bukan asumsi. Baseline terakhir terverifikasi **16 Des 2026**
(commit live Fly == tip `origin/prod` `0debb320`; secret Fly hanya pasangan
standby/shared; `check-schema` hijau) — selalu verifikasi ulang saat flip,
jangan pakai angka baseline sebagai bukti.

1. **Commit live Fly == tip `origin/prod`.** Ambil commit dari
   `/api/health/env` Fly (token = `CRON_SECRET` standby, §4.2) dan bandingkan
   dengan `git rev-parse origin/prod`. Harus sama persis. Fly tertinggal =
   deploy ulang dari `prod` (§3.3); Fly **mendahului** `prod` = berhenti dan
   selidiki — ada commit di luar release train.
2. **Nama secret Fly ⊆ nama secret runtime prod.** Daftar nama (bukan nilai)
   dari `~/.fly/bin/flyctl secrets list -a aksaraa-wedding-standby` vs nama di
   `.env.runtime.prod` + nama di `.env.production` VPS via SSH
   (`grep -o '^[A-Za-z_][A-Za-z0-9_]*' …`). Per 16 Des Fly hanya punya
   `CRON_SECRET` (pasangan standby: nama sama, nilai beda by design),
   `SUPABASE_SERVICE_ROLE_KEY` (shared), dan `WP_INTERNAL_SECRET` (ada juga
   di VPS). Secret fitur yang hanya ada di Fly = gap: tambahkan nama itu ke
   env VPS sebelum deploy §4.2.
3. **`check-schema --env prod` hijau.** Catatan 16 Des: 5 versi migrasi sudah
   *applied* di DB prod tetapi file-nya belum ada di tree `prod`
   (`20261213000000`, `20261214000000`–`…00003`; `…00004` wish sudah di
   `prod`). Runtime aman (expand/contract, §4.4), tetapi pick file migrasi
   tersebut ke `prod` agar checkout lengkap sebelum build failback.
4. **Deploy artefak `origin/prod` terkini ke VPS (§4.2, non-aktif)** dan
   buktikan commit + fingerprint anon VPS == Fly lewat `/api/health/env`.
   Langkah inilah yang menarik fitur era-outage ke disk Biznet — jangan flip
   DNS dari build lama yang masih di disk VPS.
5. **Smoke fitur era-outage di Biznet** (read-only, di atas): toggle Wedding
   Wish (`7af90623`), check-in event-gate + e-pass read-only (`47881731`,
   `77c88c7b`), scanner slug case-insensitive (`0ea1eb1a`), fix kartu
   mempelai Noir (`26fcb1fd`). Canary tamu: `/w/rafi-novi` **tanpa** `?to=`
   (dengan `?to=` tidak dikenal memang 404 karena `guest_link_strict` —
   perilaku lama, bukan gap).
6. **WP drain.** Di VPS worker hidup lagi (tanpa `STANDBY_ORIGIN`, §5.4 butir
   2). Periksa antrean `wp_sync_jobs` yang menumpuk selama outage dan drain
   secara terkontrol; pastikan Fly tetap tidak ikut memprosesnya
   (`STANDBY_ORIGIN=1` tidak diubah, §5.3).
7. Baru §5.2. Jika satu langkah gagal: perbaiki di origin yang non-aktif,
   ulangi audit dari langkah 1. Tidak ada jalan pintas "flip dulu, paritas
   belakangan".

### 4.4 Migrasi database (berlaku di semua fase)

- VPS dan Fly menulis ke Supabase produksi yang sama.
- Terapkan migrasi ke Supabase prod **sebelum** deploy kode: `supabase link --project-ref ylmgorryxzpdckkebnr` lalu `supabase db push` (perhatikan aturan versi unik & repair di `AGENTS.md`).
- Pola expand/contract: kolom/tabel baru kompatibel dengan kode lama karena
  selama rolling deploy kedua origin bisa berbeda versi sesaat.
- Verifikasi: `node scripts/check-schema.mjs --env prod` → semua applied.

---

## 5. Kembali ke Biznet — Fly tetap jalan

Tujuan: tamu kembali dilayani Biznet, dan Fly tetap hidup dengan build prod yang
sama sehingga failover berikutnya tinggal ubah DNS.

### 5.1 Prasyarat

- [ ] Audit paritas §4.3 hijau (commit Fly == `origin/prod`, nama secret,
      schema, smoke fitur era-outage, antrean WP siap di-drain di VPS).
- [ ] Biznet menjawab (SSH + HTTP/TLS; cek dari dua jaringan, bukan hanya Mac —
      port 80 bisa palsu "open" karena middlebox ISP).
- [ ] VPS sudah menjalankan **commit prod yang sama dengan Fly** — buktikan lewat
      `/api/health/env` (bagian 4.2), bukan hanya `RELEASE.json` di disk. Jika
      belum, deploy dulu ke VPS (Bagian 4.2) sebelum mengubah DNS. Jangan flip
      ke VPS versi lama.
- [ ] `/api/health` lokal VPS: `origin: "biznet"`, `db: "ok"`.
- [ ] Migrasi sudah diterapkan & `check-schema --env prod` hijau.
- [ ] `.ops-state/failover-latest.json` masih utuh (sumber restore DNS).

### 5.2 Langkah

```bash
# 1. dry-run & apply restore DNS ke record Biznet dari snapshot
node scripts/ops/failover.mjs status
node scripts/ops/failover.mjs to-biznet            # preview
node scripts/ops/failover.mjs to-biznet --apply     # polls health sampai origin "biznet"

# 2. lepas redirect kanonik edge (Biznet/Caddy sekarang melayani *.aksaraa.com lagi)
node scripts/ops/canonical-redirect.mjs status
node scripts/ops/canonical-redirect.mjs remove

# 3. verifikasi
curl -s https://wedding.aksaraa.com/api/health      # origin "biznet"
node scripts/postdeploy-smoke.mjs --base https://wedding.aksaraa.com
curl -s -o /dev/null -w "%{http_code}\n" "https://<slug>.aksaraa.com/"  # 200
curl -s -o /dev/null -w "%{http_code}\n" "https://<slug>.aksaraa.com/scanner/<slug>"
```

Semua perintah di blok ini butuh preamble `ENV_ROOT="$REPO_MAIN"` (Bagian 3.1)
bila dijalankan dari worktree `/tmp`. `failover.mjs` membaca snapshot dari
`.ops-state/` relatif working directory. `canonical-redirect.mjs remove` memakai
`PUT {"rules":[]}` karena token DNS-scoped ditolak `DELETE` (error 10405).

### 5.3 Yang TIDAK boleh dilakukan saat kembali ke Biznet

- **Jangan hapus Fly app / machine / certificate / secret / DNS validation record.**
  Biarkan `aksaraa-wedding-standby` hidup; itu yang membuat "Fly tetap jalan".
- Jangan hapus `.ops-state/failover-latest.json`, `standby-secrets.json`,
  atau dokumen ini.
- Jangan matikan `STANDBY_ORIGIN=1` di Fly. Worker di VPS yang aktif; worker di
  Fly harus tetap mati agar tidak berebut job / kirim WA ganda.
- Jangan flip DNS sebelum VPS lulus verifikasi di 5.1.

### 5.4 Setelah kembali normal

1. Verifikasi Fly masih sehat: `curl https://aksaraa-wedding-standby.fly.dev/api/health`
   → `origin: "standby"`, `db: "ok"`.
2. Pastikan worker VPS hidup lagi (WP sync, project completion, CS re-engage) —
   otomatis karena VPS tidak punya variabel standby; cek antrean `/api/wp/worker`
   dan `wp_sync_jobs`.
3. **Backup offsite segera**: dump MariaDB WordPress, `tar` `wp-content/uploads`,
   dan salin bucket Supabase `media` ke luar infrastruktur ini. Selama insiden ini
   belum ada salinan sama sekali.
4. Revisi `.env` prod & catatan bila ada secret yang harus dirotasi.
5. Kalau Fly tidak dipakai untuk sementara, boleh auto-stop (`autostop=on`) untuk
   hemat, tetapi `flyctl scale count 1` / nyalakan sebelum event atau sebelum
   failover — `to-fly` mensyaratkan `/api/health` menjawab.

---

## 6. Runbook failover rendah risiko

### 6.1 Siapkan sekali (dan ulangi sebelum momen penting)

```bash
node scripts/ops/failover.mjs status
node scripts/ops/failover.mjs snapshot --apply     # hanya saat Biznet sehat & DNS di Biznet
node scripts/ops/canonical-redirect.mjs status
scripts/ops/standby.sh status
```

Pastikan:

- [ ] Fly `/api/health` → `origin: "standby"`, `db: "ok"`.
- [ ] Fly menjalankan commit prod yang sama dengan VPS — bandingkan hasil
      `/api/health/env` di kedua origin (lihat bagian 4.2). Health publik saat ini
      hanya memuat `origin/db/uptime/latencyMs`; `/api/health/env` adalah bukti
      commit yang ada sekarang.
- [ ] Sertifikat Fly untuk `wedding.aksaraa.com` & `*.wedding.aksaraa.com` valid
      (`flyctl certs list -a aksaraa-wedding-standby`).
- [ ] DNS validation records tetap ada: `TXT _fly-ownership.wedding.aksaraa.com`,
      `CNAME _acme-challenge.wedding.aksaraa.com`.
- [ ] Mesin hangat saat event: `flyctl machine update <id> --autostop=off -a aksaraa-wedding-standby --yes`.
- [ ] Billing Fly dipantau; lewat $5 free plan ditagih sejak sen pertama.
- [ ] Snapshot `.ops-state/failover-latest.json` ada.

### 6.2 Latihan terencana (Biznet sehat, jendela sepi)

| Tahap | Perintah | Kriteria lulus |
|---|---|---|
| 1 | `failover.mjs to-fly` (dry-run) | menampilkan record yang akan diubah, tidak ada error |
| 2 | `failover.mjs to-fly --apply` | poll sampai `/api/health` → `origin: "standby"`, `db: "ok"` |
| 3 | `canonical-redirect.mjs test` | `zz-uji.aksaraa.com` dialihkan; `wedding.aksaraa.com` 308 `/hero` |
| 4 | `canonical-redirect.mjs apply` | link kanonik 302 ke `*.wedding` |
| 5 | uji tamu: `/w/<slug>?to=Tamu`, scanner, RSVP | 200 / berfungsi |
| 6 | `failover.mjs to-biznet --apply` | poll sampai `origin: "biznet"` |
| 7 | `canonical-redirect.mjs remove` | link kanonik ditangani Biznet |
| 8 | `failover.mjs snapshot --apply` | snapshot diperbarui saat Biznet sehat |

Catat durasi tiap tahap sebagai angka recovery nyata.

### 6.3 Darurat — Biznet mati

Tanda: `wedding.aksaraa.com` atau origin timeout/522 dari ≥2 jaringan; SSH mati;
`wp`/`cdn` 522.

1. `node scripts/ops/failover.mjs status` — konfirmasi posisi DNS & origin.
2. `flyctl status -a aksaraa-wedding-standby`; jika mesin stopped, nyalakan
   (`flyctl machine start <id>`) atau `flyctl scale count 1`.
3. `node scripts/ops/failover.mjs to-fly` lalu `--apply` (script menolak jika
   Fly health bukan standby, dan menolak jika snapshot belum ada).
4. Pastikan mesin hangat: `flyctl machine update <id> --autostop=off ... --yes`.
5. Redirect kanonik: `canonical-redirect.mjs test` → `apply` (link `{slug}.aksaraa.com`
   yang sudah beredar di WhatsApp tetap hidup).
6. Verifikasi matriks (Bagian 7). Umumkan status internal.

Efek yang diterima selama di Fly:

- Profil WP menampilkan halaman maintenance (104 pasangan, 28 yang tanggalnya
  belum lewat).
- Worker mati: WP sync job tidak diproses, project-completion dan CS re-engage
  berhenti; notifikasi WA grup/CS tidak terkirim.
- 5 secret khusus VPS tidak ada di Fly (`SCANNER_JWT_SECRET`, `AUTH_SESSION_SECRET`,
  `CRON_SECRET` versi prod, `WA_TARGET_GROUP_JID`, `HEALTH_TOKEN`): scanner kiosk
  dan sesi dashboard bisa minta PIN/login ulang.

### 6.4 Rollback cepat

| Situasi | Tindakan |
|---|---|
| Flip ke Fly bermasalah | `failover.mjs to-biznet --apply` (Biznet harus sehat) |
| Deploy Fly rusak | `flyctl deploy --image <image-sebelumnya> -a aksaraa-wedding-standby` |
| Redirect merusak host lain | `canonical-redirect.mjs remove` (`PUT {"rules":[]}`) |
| VPS deploy gagal smoke | otomatis rollback oleh `scripts/deploy.sh`; Fly tetap standby |
| Kembali ke Biznet ternyata rusak | `failover.mjs to-fly --apply` + `canonical-redirect.mjs apply` — Fly masih menjalankan build prod yang sama |

---

## 7. Matriks verifikasi setelah setiap flip / deploy

```bash
curl -s https://wedding.aksaraa.com/api/health                       # origin + db
curl -s -o /dev/null -w "%{http_code}\n" https://wedding.aksaraa.com/          # 308 -> /hero (Fly: 308 juga)
curl -s -o /dev/null -w "%{http_code}\n" "https://wedding.aksaraa.com/w/rafi-novi?to=Tamu"  # 200
curl -s -o /dev/null -w "%{http_code}\n" "https://<slug>.aksaraa.com/"         # 302 saat Fly, 200 saat Biznet
curl -s -o /dev/null -w "%{http_code}\n" "https://<slug>.wedding.aksaraa.com/scanner/<slug>"
curl -s -o /dev/null -w "%{http_code}\n" https://wedding.aksaraa.com/templates
curl -s -o /dev/null -w "%{http_code}\n" -L "https://<slug>.aksaraa.com/led/<slug>"
```

Host yang **tidak boleh** ikut berubah/terganggu oleh redirect (daftar aktual
di ruleset Cloudflare, 15 Des):
`aksaraa.com`, `www.aksaraa.com`, `wedding.aksaraa.com`, `cdn.aksaraa.com`,
`wp.aksaraa.com`, `art.aksaraa.com`, `education.aksaraa.com`, `staging.aksaraa.com`,
`wedding-stg.aksaraa.com`, `ceriavite.aksaraa.com`, `app.aksaraa.com`,
`api.aksaraa.com`, `conrad-7-project.aksaraa.com` — plus seluruh subdomain
`.wedding.aksaraa.com`, `.education.aksaraa.com`, `.conrad-7-project.aksaraa.com`.

Cek tidak ada pekerjaan ganda: di Fly worker mati (log tidak menjalankan
`startWpSyncWorker`), di Biznet worker hidup.

---

## 8. Perbaikan kecil yang disarankan (opsional, sebelum/sesudah dokumen)

1. **`/api/health` (publik) menampilkan commit rilis.** `/api/health/env` sudah
   ada dan mengembalikan `commit`, `env`, `buildId`, `anonKeySha256` (digate
   token `X-Health-Token`; di Fly tokennya `CRON_SECRET` dari
   `.ops-state/standby-secrets.json`). Untuk membandingkan commit sebelum flip
   cukup pakai endpoint itu. Menambah `commit` ke `/api/health` publik hanya
   kenyamanan (saat ini isinya `origin`, `db`, `uptime`, `latencyMs`).
2. **Guard untuk deploy Fly.** `scripts/ops/standby.sh deploy` belum menjalankan
   gate release (verified staging) atau membandingkan `RELEASE.json.branch == prod`.
   Minimal tambahkan validasi bahwa `RELEASE.json` milik commit `origin/prod` dan
   tree bersih (sudah dicek `build:env`), plus peringatan jika ledger belum
   terverifikasi.
3. **Satu perintah untuk dua origin** (setelah Biznet pulih): mis.
   `npm run deploy:both -- --target prod` yang membangun sekali lalu
   `standby.sh deploy` (Fly, non-aktif) lalu `deploy.sh` (VPS, aktif) — atau
   sebaliknya sesuai origin aktif.
4. **Selesai 16 Des 2026:** dokumen dipindahkan ke repo sebagai
   `docs/standby-deploy.md` dan ditautkan dari `docs/standby-fly.md` + bagian
   Deploy `AGENTS.md`.
5. **Selesai 16 Des 2026:** worktree standby permanen di
   `~/development/standby-build` (bukan lagi temp macOS; `.ops-state` di
   dalamnya, direktori 700, `standby-secrets.json` 600). Yang masih temporer
   dan memang dibuat ulang per deploy: worktree build (`/tmp/build-prod`)
   dan worktree `prod` di temp (`wt-prod-reconcile`, §3.1) — keduanya
   recreatable dari git, tidak menyimpan state unik.

---

## 9. Batasan & risiko yang diterima (jangan dilupakan)

- **Template WordPress tidak bisa dipulihkan dari Fly** — `_elementor_data`,
  `wp-content/uploads`, MariaDB hanya ada di disk Biznet. Sampai disk diakses
  kembali, 104 profil WP hanya halaman maintenance (dan 28 yang belum lewat
  tanggal butuh keputusan `wpFallback.ts`).
- **Tidak ada backup offsite** MariaDB/uploads maupun bucket Supabase `media`.
  Lakukan segera setelah Biznet pulih.
- **Redirect kanonik adalah jembatan**, bukan keadaan normal: harus dilepas saat
  kembali ke Biznet; `wedding.aksaraa.com` wajib tetap di daftar pengecualian.
- **Jangan pernah menambah `_acme-challenge.aksaraa.com`** (dipakai Caddy dan
  Cloudflare Universal SSL).
- **Biaya Fly**: free plan $5/bulan; lintas ambang langsung ditagih penuh.
- **Kiosk scanner / sesi**: tanpa secret VPS di Fly, operator bisa diminta PIN
  ulang; tautan scanner harus memakai slug persis (API case-sensitive —
  `Nhana-Baim`, bukan `nhana-baim`).

---

## 10. Cheat sheet

```bash
# preamble (wajib di setiap shell/agent):
export DEVELOPER_DIR=/Library/Developer/CommandLineTools
REPO_MAIN="/Users/delanataliamalau/development/Wedding Experience"
WT="/Users/delanataliamalau/development/standby-build"
export ENV_ROOT="$REPO_MAIN"

# --- keadaan ---
node scripts/ops/failover.mjs status
node scripts/ops/canonical-redirect.mjs status
scripts/ops/standby.sh status
curl -s https://wedding.aksaraa.com/api/health
# commit live di Fly (token tidak dicetak):
FTOKEN=$(node -e 'process.stdout.write(require("./.ops-state/standby-secrets.json").CRON_SECRET)')
curl -s -H "X-Health-Token: $FTOKEN" https://aksaraa-wedding-standby.fly.dev/api/health/env

# --- deploy prod sementara (Biznet mati -> Fly) ---
scripts/ops/standby.sh build --branch prod      # di worktree bersih origin/prod
scripts/ops/standby.sh deploy                   # docker -> fly -> smoke

# --- deploy rutin dua origin (Biznet aktif) ---
scripts/ops/standby.sh deploy                   # Fly dulu (non-aktif) + smoke fly.dev
npm run deploy -- --target prod --branch prod   # VPS terakhir (aktif)

# --- failover ---
node scripts/ops/failover.mjs to-fly --apply
node scripts/ops/canonical-redirect.mjs test && node scripts/ops/canonical-redirect.mjs apply

# --- kembali ke Biznet (Fly tetap hidup) ---
# WAJIB: audit paritas §4.3 hijau dulu (commit Fly == prod, secret names, schema)
node scripts/ops/failover.mjs to-biznet --apply
node scripts/ops/canonical-redirect.mjs remove
# jangan hapus Fly app/machine/cert/secret/snapshot
```
