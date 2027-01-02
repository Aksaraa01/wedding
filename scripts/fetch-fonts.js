// Downloads static latin woff2 files for the app's Google Fonts set.
// Mirrors the weights/styles declared in src/app/layout.tsx.
// Writes into public/fonts/. Manual fetch is reliable; the Turbopack
// burst-fetch of the same files flakes, so we vendor them instead.
const fs = require("fs");
const path = require("path");

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const OUT = path.join(__dirname, "..", "public", "fonts");

const FAMILIES = [
  { name: "Inter", weights: ["300", "400", "500", "600", "700", "800"], styles: ["normal"] },
  { name: "Playfair Display", weights: ["400", "500", "600", "700"], styles: ["normal", "italic"] },
  { name: "Cormorant Garamond", weights: ["400", "500", "600", "700"], styles: ["normal", "italic"] },
  { name: "Dancing Script", weights: ["500", "600", "700"], styles: ["normal"] },
  { name: "Plus Jakarta Sans", weights: ["300", "400", "500", "600", "700", "800"], styles: ["normal"] },
  { name: "EB Garamond", weights: ["400", "500", "600", "700"], styles: ["normal", "italic"] },
  { name: "Italianno", weights: ["400"], styles: ["normal"] },
  { name: "Press Start 2P", weights: ["400"], styles: ["normal"] },
  { name: "Alex Brush", weights: ["400"], styles: ["normal"] },
  { name: "Montserrat", weights: ["300", "400", "500", "600", "700", "800"], styles: ["normal"] },
  { name: "Cinzel", weights: ["400", "600"], styles: ["normal"] },
  // Ubin Ottoman (Ceriavite): the reference's ornate display face for names.
  { name: "Cinzel Decorative", weights: ["400", "700", "900"], styles: ["normal"] },
  { name: "Pinyon Script", weights: ["400"], styles: ["normal"] },
  { name: "Public Sans", weights: ["300", "400", "500", "600", "700"], styles: ["normal"] },
  { name: "Baskervville", weights: ["400"], styles: ["normal"] },
  { name: "Jura", weights: ["300", "400", "500", "600", "700"], styles: ["normal"] },
  { name: "Lora", weights: ["400", "500", "600", "700"], styles: ["normal", "italic"] },
  { name: "Poppins", weights: ["300", "400", "500", "600", "700"], styles: ["normal"] },
  { name: "Mulish", weights: ["300", "400", "500", "600", "700"], styles: ["normal", "italic"] },
  { name: "WindSong", weights: ["400"], styles: ["normal"] },
  { name: "Cormorant", weights: ["300", "400", "500", "600"], styles: ["normal", "italic"] },
  { name: "Bitter", weights: ["300", "400", "500"], styles: ["normal", "italic"] },
  { name: "Allura", weights: ["400"], styles: ["normal"] },
  { name: "Parisienne", weights: ["400"], styles: ["normal"] },
  { name: "Caveat", weights: ["400", "500", "600", "700"], styles: ["normal"] },
  { name: "Knewave", weights: ["400"], styles: ["normal"] },
  { name: "DM Sans", weights: ["300", "400", "500", "600", "700"], styles: ["normal"] },
  { name: "DM Serif Display", weights: ["400"], styles: ["normal", "italic"] },
  // N Film: poster display + functional sans (both OFL, no substitution needed)
  { name: "Anton", weights: ["400"], styles: ["normal"] },
  { name: "Archivo", weights: ["400", "600", "700"], styles: ["normal"] },
  // Boarding Pass: mono data + geometric body (DM Serif Display and Caveat
  // are already vendored and carry the display/script roles)
  { name: "DM Mono", weights: ["400"], styles: ["normal"] },
  { name: "Jost", weights: ["400", "500", "600"], styles: ["normal"] },
  // Traditional Bugis Pinishi: script display + soft serif body
  { name: "Waterfall", weights: ["400"], styles: ["normal"] },
  { name: "Ysabeau Infant", weights: ["300", "400", "500", "600", "700"], styles: ["normal"] },
  // Silver Gelatin: didone display (headings, names, countdown) + copperplate
  // script (names, rotated labels, closing sign-off). Body/UI is Jost.
  { name: "Bodoni Moda", weights: ["400", "500", "600"], styles: ["normal"] },
  { name: "Monsieur La Doulaise", weights: ["400"], styles: ["normal"] },
  // Film Roll: condensed display wordmark (Smythe), serif body (Marcellus)
  // and functional sans (Urbanist).
  { name: "Smythe", weights: ["400"], styles: ["normal"] },
  { name: "Marcellus", weights: ["400"], styles: ["normal"] },
  { name: "Urbanist", weights: ["500", "600", "700"], styles: ["normal"] },
  // Swan Garden: reference display script + Halant text serif (both OFL)
  { name: "Imperial Script", weights: ["400"], styles: ["normal"] },
  { name: "Halant", weights: ["300", "400", "600", "700"], styles: ["normal"] },
  // Love Line: retro sign-painter script for names/section titles (Caveat for
  // handwritten annotations, Montserrat for body).
  { name: "Mr Dafoe", weights: ["400"], styles: ["normal"] },
  // Emerald Heirloom: the reference's body serif (OFL, no substitution needed).
  { name: "Abhaya Libre", weights: ["400", "700"], styles: ["normal"] },
  // Noir: the reference's unicase display face and its text serif (both OFL).
  { name: "Cormorant Unicase", weights: ["300", "400", "500", "600", "700"], styles: ["normal"] },
  // Newsreader is served as one variable file per style, so 400 covers the
  // whole 200–800 range; extra weights would just duplicate the same bytes.
  { name: "Newsreader", weights: ["400"], styles: ["normal", "italic"] },
  // Ayyara (2026-12): the reference's condensed poster display + body face.
  { name: "PT Sans Narrow", weights: ["400", "700"], styles: ["normal"] },
  { name: "Red Hat Display", weights: ["300", "400", "500", "600", "700"], styles: ["normal"] },
  // Florea: old-style serif body/display + uppercase section face.
  { name: "Cambo", weights: ["400"], styles: ["normal"] },
  { name: "Merriweather", weights: ["400"], styles: ["normal"] },
  // Romano (2026-12): the reference's script display + companion text serif
  // (both OFL).
  { name: "Luxurious Script", weights: ["400"], styles: ["normal"] },
  { name: "Alike", weights: ["400"], styles: ["normal"] },
  // British Garden (2026-12): the reference's handwritten display + its
  // old-style text serif (both OFL, served by Google Fonts).
  { name: "Playwrite US Trad", weights: ["400"], styles: ["normal"] },
  { name: "Ibarra Real Nova", weights: ["400", "600"], styles: ["normal", "italic"] },
  // Adat Mandailing (Mandailing Memories): rounded script display, humanist
  // body sans and mono account numbers (all OFL, served by Google Fonts).
  { name: "Baloo 2", weights: ["600"], styles: ["normal"] },
  { name: "Nunito Sans", weights: ["400", "500", "600", "700", "800"], styles: ["normal"] },
  { name: "Roboto Mono", weights: ["400", "500", "700"], styles: ["normal"] },
  // Moonlight Sapphire: elegant serif display (Prata) + rounded geometric
  // body (Quicksand), both OFL, served by Google Fonts.
  { name: "Prata", weights: ["400"], styles: ["normal"] },
  { name: "Quicksand", weights: ["300", "400", "500", "600", "700"], styles: ["normal"] },
  // Pink Velvet: reference script display (MonteCarlo) + date serif (Caudex)
  // + Arabic prayer face (Amiri), all OFL, served by Google Fonts.
  { name: "MonteCarlo", weights: ["400"], styles: ["normal"] },
  { name: "Caudex", weights: ["400", "700"], styles: ["normal", "italic"] },
  // Amiri is only used for the Arabic prayer card, so vendor the Arabic subset.
  { name: "Amiri", weights: ["400", "700"], styles: ["normal"], subsets: ["arabic"] },
];

function cssUrl(f) {
  const fam = `family=${encodeURIComponent(f.name)}:ital,wght@` +
    f.styles.flatMap((s) => f.weights.map((w) => `${s === "italic" ? 1 : 0},${w}`)).join(";");
  return `https://fonts.googleapis.com/css2?${fam}&display=swap`;
}

function fileBase(f) {
  return f.name.toLowerCase().replace(/ /g, "");
}

async function main() {
  const manifest = {};
  for (const f of FAMILIES) {
    const css = await (await fetch(cssUrl(f), { headers: { "User-Agent": UA } })).text();
    // Split into @font-face blocks; keep latin (last block per style/weight).
    const blocks = css.match(/\/\* [a-z-]+ \*\/\s*@font-face \{[^}]+\}/g) || [];
    for (const b of blocks) {
      const subset = (b.match(/\/\* ([a-z-]+) \*\//) || [])[1];
      // Most families expose a "latin" block; a few (e.g. Playwrite scripts)
      // only ship the single "fallback" block, which is the latin subset.
      const wanted = f.subsets || ["latin", "fallback"];
      if (!wanted.includes(subset)) continue;
      const url = (b.match(/url\((https:[^)]+\.woff2)\)/) || [])[1];
      const styleM = b.match(/font-style:\s*(\w+)/);
      const weightM = b.match(/font-weight:\s*(\d+)/);
      if (!url || !styleM || !weightM) continue;
      const fname = `${fileBase(f)}-${weightM[1]}${styleM[1] === "italic" ? "-italic" : ""}.woff2`;
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (!res.ok) throw new Error(`fetch ${url}: ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(path.join(OUT, fname), buf);
      manifest[fname] = { family: f.name, weight: weightM[1], style: styleM[1], bytes: buf.length };
      console.log("saved", fname, buf.length + "b");
    }
  }
  fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log("done:", Object.keys(manifest).length, "files");
}

main().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
