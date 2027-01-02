import { EXTRA_DEFAULTS } from "./templateExtraDefaults"
import { I18N } from "./i18n"
import { EXTRA_HINTS } from "./extraHints/index"

// Templates that render nothing when a field is empty still need a locator in
// the extras accordion, so those few fields get an explicit example in both
// languages. The map itself marks them as examples: `localizeExtraField` sets
// `example: true`, `templateContentWithDefaults` never merges them, and the
// hint text carries no "Contoh"/"e.g." label. Only fields with no template
// default belong here; anything the template itself prints is covered by
// EXTRA_DEFAULTS.
const EXTRA_EXAMPLE_HINTS: Record<string, Record<string, { id: string; en: string }>> = {
  "altar-garden": { countdown_title: { id: "Menuju Hari Bahagia", en: "Counting Down" } },
  "piano-garden": { countdown_title: { id: "Menuju Hari Bahagia", en: "Counting Down" } },
  evermore: {
    events_intro: {
      id: "Kami menantikan kehadiran Anda di acara kami.",
      en: "We look forward to celebrating with you.",
    },
  },
  "film-roll": {
    dresscode_note: { id: "Mohon hindari warna putih.", en: "Please avoid white." },
  },
  iris: {
    cover_apology: {
      id: "Mohon maaf bila ada kesalahan penulisan nama atau gelar Anda.",
      en: "We apologize for any misspelling of your name or title.",
    },
    events_intro: {
      id: "Dengan hormat, berikut waktu dan tempat acara kami.",
      en: "With due respect, here are the details of our event.",
    },
    inviting_intro: {
      id: "Kami turut mengundang keluarga dan sahabat tercinta.",
      en: "We also invite our beloved family and friends.",
    },
    rundown_intro: {
      id: "Berikut susunan acara di hari bahagia kami.",
      en: "Here is the order of events on our big day.",
    },
    gallery_intro: {
      id: "Sekilas momen kebersamaan kami.",
      en: "A glimpse of our moments together.",
    },
    video_intro: { id: "Video singkat kisah kami.", en: "A short video of our story." },
    dresscode_intro: {
      id: "Kami akan senang bila Anda hadir dengan palet warna di bawah ini.",
      en: "We would be delighted if you joined us in the palette below.",
    },
    gift_intro_description: {
      id: "Doa restu Anda adalah hadiah terindah bagi kami.",
      en: "Your blessings are the most beautiful gift to us.",
    },
    wishes_title: { id: "Ucapan & Doa", en: "Wishes & Prayers" },
    wishes_intro: {
      id: "Kirimkan ucapan dan doa terbaik Anda untuk kami.",
      en: "Send us your warmest wishes and prayers.",
    },
  },
  "love-line": {
    person_one_label: { id: "Mempelai Wanita", en: "The Bride" },
    person_two_label: { id: "Mempelai Pria", en: "The Groom" },
    parents_label_male: { id: "Putra dari Bapak & Ibu", en: "Son of Mr. & Mrs." },
    parents_label_female: { id: "Putri dari Bapak & Ibu", en: "Daughter of Mr. & Mrs." },
  },
  noir: {
    gallery_intro: {
      id: "Sekilas momen kebersamaan kami.",
      en: "A glimpse of our moments together.",
    },
    video_caption: { id: "Video singkat kisah kami.", en: "A short video of our story." },
  },
  sandhya: {
    gallery_intro: {
      id: "Bingkai-bingkai kecil dari perjalanan kami.",
      en: "A few frames from the days that led us here.",
    },
    wishes_intro: {
      id: "Tinggalkan pesan cinta dan doa untuk kedua mempelai.",
      en: "Leave a message of love and a prayer for the couple.",
    },
  },
  // Ceriavite: the child labels are derived from `subject_gender` ("Putra" vs
  // "Putri"), so a static default would be wrong for half the invitations.
  // Example-only hints keep the field editable while letting the component
  // resolve the correct gender copy.
  "ubin-ottoman": {
    ananda_kicker: { id: "Putra/Putri Kami", en: "Our Child" },
    parents_label: { id: "Putra/Putri dari", en: "Child of" },
  },
  "lentera-zamrud": {
    ananda_kicker: { id: "Putra/Putri Kami", en: "Our Child" },
    parents_label: { id: "Putra/Putri dari", en: "Child of" },
  },
  "songket-marun": {
    ananda_kicker: { id: "Putra/Putri Kami", en: "Our Child" },
    parents_label: { id: "Putra/Putri dari", en: "Child of" },
  },
}

export interface TemplateExtraField {
  key: string
  label: string
  /** English label for editor/ops when language is en. Falls back to EXTRA_LABEL_EN/key map, then label. */
  labelEn?: string
  // Section of the invitation this copy belongs to, for grouped rendering in
  // the editor/ops "EKSTRA" accordion. Resolved by getTemplateExtraFields.
  section?: string
  // Display order within its section (top to bottom). Resolved by
  // getTemplateExtraFields. Lower numbers render first.
  order?: number
  multiline?: boolean
  rows?: number
  /** Hard character limit for the editor textarea. */
  maxLength?: number
  placeholder?: string
  /**
   * Editor-only locator: the field is never merged into the rendered
   * invitation copy. The hint text itself is plain copy (no "Contoh"/"e.g.").
   */
  example?: boolean
  /** English placeholder when language is en. */
  placeholderEn?: string
  // Per-template placeholder override. Resolved by getTemplateExtraFields so a
  // shared field (e.g. gallery_quote) hints the copy of the active template.
  placeholders?: Record<string, string>
  /** Per-template English placeholder overrides when language is en. */
  placeholdersEn?: Record<string, string>
  templates: string[]
}

// Section order for grouped rendering of extra fields, following the page flow
// of an invitation (top to bottom).
export const TEMPLATE_EXTRA_SECTIONS: { key: string; label: string }[] = [
  { key: "sampul", label: "SAMPUL" },
  { key: "pembuka", label: "PEMBUKA" },
  { key: "mempelai", label: "MEMPELAI" },
  { key: "cerita", label: "CERITA CINTA" },
  { key: "acara", label: "ACARA / SAVE THE DATE" },
  { key: "inviting", label: "TURUT MENGUNDANG" },
  { key: "rundown", label: "RUNDOWN" },
  { key: "galeri", label: "GALERI" },
  { key: "kutipan", label: "KUTIPAN" },
  { key: "video", label: "VIDEO" },
  { key: "livestream", label: "LIVE STREAMING" },
  { key: "dresscode", label: "DRESS CODE" },
  { key: "gift", label: "HADIAH" },
  { key: "wishes", label: "UCAPAN & DOA" },
  { key: "closing", label: "PENUTUP" },
]

// Maps each extra field key to its invitation section.
export const TEMPLATE_EXTRA_SECTION_OF: Record<string, string> = {
  welcome_invite: "sampul",
  cover_kicker: "sampul",
  cover_title: "sampul",
  open_button: "sampul",
  hero_badge: "sampul",
  hero_meta: "sampul",
  cover_apology: "sampul",
  hero_tagline: "sampul",
  board_footer: "sampul",
  seat_class: "sampul",
  save_date_label: "sampul",
  countdown_title: "acara",
  countdown_intro: "sampul",
  reveal_hint: "sampul",
  reveal_title: "sampul",
  reveal_scratch_hint: "sampul",
  scroll_label: "sampul",
  welcome_message: "pembuka",
  opening_kicker: "pembuka",
  profiles_intro: "mempelai",
  couple_description: "mempelai",
  mempelai_kicker: "mempelai",
  parents_label: "mempelai",
  story_intro: "cerita",
  love_story_title: "cerita",
  story_kicker: "cerita",
  events_intro: "acara",
  events_note: "acara",
  events_kicker: "acara",
  events_title: "acara",
  maps_label: "acara",
  inviting_intro: "inviting",
  inviting_kicker: "inviting",
  inviting_title: "inviting",
  rundown_title: "rundown",
  rundown_intro: "rundown",
  rundown_kicker: "rundown",
  gallery_intro: "galeri",
  gallery_quote: "galeri",
  gallery_title: "galeri",
  gallery_kicker: "galeri",
  quote_title: "kutipan",
  video_title: "video",
  video_intro: "video",
  video_caption: "video",
  video_kicker: "video",
  livestream_title: "livestream",
  livestream_intro: "livestream",
  livestream_cta: "livestream",
  dresscode_title: "dresscode",
  dresscode_intro: "dresscode",
  dresscode_kicker: "dresscode",
  dresscode_note: "dresscode",
  gift_intro_title: "gift",
  gift_intro_description: "gift",
  gift_kicker: "gift",
  gift_button: "gift",
  gift_wish: "gift",
  gift_signature: "gift",
  copy_account_toast: "gift",
  copy_address_toast: "gift",
  copy_account_button: "gift",
  copy_address_button: "gift",
  gift_send_label: "gift",
  gift_transfer_note: "gift",
  gift_address_note: "gift",
  wishes_intro: "wishes",
  wishes_kicker: "wishes",
  wishes_title: "wishes",
  wishes_name_label: "wishes",
  wishes_name_placeholder: "wishes",
  wishes_message_label: "wishes",
  wishes_message_placeholder: "wishes",
  wishes_submit: "wishes",
  wishes_empty: "wishes",
  closing_message: "closing",
  closing_kicker: "closing",
  closing_see: "closing",
}

// Display order (top to bottom) of each extra field within its section.
// Canonical flow based on the teatro template; shared across templates.
export const TEMPLATE_EXTRA_ORDER_OF: Record<string, number> = {
  cover_kicker: 1,
  cover_title: 2,
  hero_badge: 3,
  hero_meta: 4,
  hero_tagline: 5,
  open_button: 6,
  cover_apology: 7,
  welcome_invite: 8,
  welcome_message: 9,
  board_footer: 10,
  seat_class: 11,
  countdown_intro: 12,
  save_date_label: 13,
  reveal_title: 14,
  reveal_hint: 15,
  reveal_scratch_hint: 16,
  scroll_label: 17,
  opening_kicker: 18,
  quote_title: 19,
  mempelai_kicker: 20,
  profiles_intro: 21,
  couple_description: 22,
  parents_label: 23,
  love_story_title: 24,
  story_kicker: 25,
  story_intro: 26,
  events_kicker: 27,
  events_title: 28,
  events_intro: 29,
  events_note: 30,
  maps_label: 31,
  inviting_kicker: 32,
  inviting_title: 33,
  inviting_intro: 34,
  rundown_kicker: 35,
  rundown_title: 36,
  rundown_intro: 37,
  gallery_kicker: 38,
  gallery_title: 39,
  gallery_intro: 40,
  gallery_quote: 41,
  video_kicker: 42,
  video_title: 43,
  video_intro: 44,
  video_caption: 45,
  gift_kicker: 46,
  gift_intro_title: 47,
  gift_intro_description: 48,
  gift_wish: 48.5,
  gift_signature: 49,
  gift_button: 50,
  gift_transfer_note: 51,
  gift_address_note: 52,
  gift_send_label: 53,
  dresscode_kicker: 51,
  dresscode_title: 51.5,
  dresscode_intro: 52,
  dresscode_note: 53,
  wishes_kicker: 54,
  wishes_title: 55,
  wishes_intro: 56,
  wishes_name_label: 57,
  wishes_name_placeholder: 58,
  wishes_message_label: 59,
  wishes_message_placeholder: 60,
  wishes_submit: 61,
  wishes_empty: 62,
  closing_kicker: 63,
  closing_message: 64,
  closing_see: 65,
  copy_account_toast: 66,
  copy_address_toast: 67,
  copy_account_button: 67.5,
  livestream_title: 79.5,
  livestream_cta: 80,
  copy_address_button: 68,
  welcome_arc: 69,
  countdown_title: 26,
  countdown_day: 71,
  countdown_hour: 72,
  countdown_minute: 73,
  countdown_second: 74,
  menu_kicker: 75,
  menu_title: 76,
  menu_items: 77,
  travel_kicker: 78,
  travel_title: 79,
  travel_description: 80,
  travel_note: 81,
  stay_kicker: 82,
  stay_title: 83,
  stay_description: 84,
  gift_bank_label: 85,
}

export const TEMPLATE_EXTRA_FIELDS: TemplateExtraField[] = [
  {
    key: "gift_popup_intro",
    label: "Pengantar Panel Hadiah",
    section: "gift",
    order: 62.5,
    multiline: true,
    rows: 3,
    placeholder: "Anda dapat mengirimkan tanda kasih melalui rekening, dompet digital, atau alamat pengiriman berikut:",
    templates: ["romano"],
  },
  {
    key: "livestream_intro",
    label: "Pengantar Siaran Langsung",
    section: "livestream",
    order: 79.4,
    multiline: true,
    rows: 3,
    placeholder: "Bagi Anda yang tidak dapat hadir secara langsung, kami mengundang Anda untuk turut menyaksikan momen istimewa kami melalui siaran langsung berikut:",
    templates: ["romano"],
  },


  {
    key: "gate_hint",
    label: "Petunjuk Buka Undangan",
    section: "sampul",
    order: 6,
    placeholder: "Ketuk untuk Membuka",
    templates: ["majestic"],
  },
  {
    key: "closing_title",
    label: "Judul Penutup",
    section: "closing",
    order: 63,
    placeholder: "Terima Kasih",
    templates: ["majestic", "romano"],
  },
  {
    key: "countdown_days",
    label: "Label Hitung Mundur — Hari",
    section: "acara",
    order: 71,
    placeholder: "Hari",
    templates: ["majestic", "sandhya", "piano-garden", "altar-garden", "evermore"],
  },
  {
    key: "countdown_hours",
    label: "Label Hitung Mundur — Jam",
    section: "acara",
    order: 72,
    placeholder: "Jam",
    templates: ["majestic", "sandhya", "piano-garden", "altar-garden", "evermore"],
  },
  {
    key: "countdown_minutes",
    label: "Label Hitung Mundur — Menit",
    section: "acara",
    order: 73,
    placeholder: "Menit",
    templates: ["majestic", "sandhya", "piano-garden", "altar-garden", "evermore"],
  },
  {
    key: "countdown_seconds",
    label: "Label Hitung Mundur — Detik",
    section: "acara",
    order: 74,
    placeholder: "Detik",
    templates: ["majestic", "sandhya", "piano-garden", "altar-garden", "evermore"],
  },
  {
    key: "welcome_invite",
    label: "Teks Ajakan Sampul",
    multiline: true,
    rows: 2,
    placeholders: {
      teatro: "Together with our families, we invite you to this important moment",
      "ivory-lace": "Dear Family & Friends",
      "lunar-blossom": "Anda diundang untuk merayakan pernikahan",
      lace: "Together with their families", "emerald-heirloom": "We're getting married." },
    templates: ["lunar-blossom", "lace", "ivory-lace", "teatro", "emerald-heirloom"],
  },
  {
    // Embroidered Garden's cover kicker is short by design ("Our Wedding"),
    // so it is edited as a one-row field with a hard character limit.
    key: "welcome_invite",
    label: "Teks Kecil Sampul",
    labelEn: "Cover Kicker",
    section: "sampul",
    order: 8,
    multiline: true,
    rows: 1,
    maxLength: 40,
    placeholders: { "embroidered-garden": "Our Wedding" },
    placeholdersEn: { "embroidered-garden": "Our Wedding" },
    templates: ["embroidered-garden"],
  },
  {
    key: "events_intro",
    label: "Pengantar Acara",
    multiline: true,
    rows: 3,
    placeholders: { "love-line": "We would be honoured to have you with us.",
      "film-roll": "We would be honoured to have you with us as we say our vows.",
      "silver-gelatin": "We look forward to welcoming you at:",
      teatro: "We would be honoured to have you with us as we say our vows.",
      "cinnabar-seal": "Kami akan senang bila Anda berkenan hadir di hari bahagia kami.",
      "ivory-lace": "We would be honoured to have you with us as we say our vows.",
      "lunar-blossom":
        "Dengan kasih karunia Tuhan, kami dengan hormat memohon kehadiran Anda pada pernikahan anak-anak kami tercinta",
      "embroidered-garden": "We would be honoured to have you with us as we say our vows.",
      lace: "We would be honoured to have you with us as we say our vows.",
      "adat-melayu": "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Melayu kami:",
      "adat-batak": "Dengan memohon rahmat Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Batak kami:",
      "adat-bugis": "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Bugis kami:",
      "adat-dayak": "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Dayak kami:",
      "adat-banjar": "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Banjar kami:",
      "adat-minang": "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Minang kami:",
      "adat-palembang": "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Palembang kami:",
      "adat-betawi": "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Betawi kami:",
      "adat-jawa": "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Jawa kami:",
      "adat-bali": "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Bali kami:",
    },
    templates: ["silver-gelatin", "lunar-blossom", "embroidered-garden", "lace", "ivory-lace", "cinnabar-seal", "iris", "teatro", "adat-melayu", "adat-batak", "adat-bugis", "adat-dayak", "adat-banjar", "adat-minang", "adat-palembang", "adat-betawi", "adat-jawa", "adat-bali", "film-roll", "love-line", "piano-garden", "altar-garden", "minang-royal", "evermore"],
  },
  {
    key: "cover_kicker",
    label: "Teks Pembuka Sampul",
    multiline: true,
    rows: 2,
    placeholder: "Dua Insan Ini\\nAkan Menikah",
    placeholders: { "ubin-ottoman": "Tasyakuran Khitan", "love-line": "you're invited to our wedding",
      "silver-gelatin": "Dear",
      teatro: "The Wedding of",
      "cinnabar-seal": "The Wedding Of", "ivory-lace": "The Wedding Of", lace: "The Wedding Of", "n-film": "#AlbarnFayeForever" , "boarding-pass": "#AlbarnFayeForever" },
    templates: ["silver-gelatin", "evermore", "lace", "n-film", "ivory-lace", "boarding-pass", "cinnabar-seal", "iris", "teatro", "love-line", "ubin-ottoman", "dark-split-rail", "impasto-mosque", "pastel-dream-cathedral", "pastel-coastal-cut", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
  },
  {
    // Embroidered Garden's gate kicker (the line above the names on the
    // curtain). Keep it one short row; long copy wraps in the clipped band.
    key: "cover_kicker",
    label: "Teks Pembuka Sampul",
    labelEn: "Cover Kicker",
    section: "sampul",
    order: 1,
    multiline: true,
    rows: 1,
    maxLength: 32,
    placeholders: { "embroidered-garden": "The Wedding Of" },
    placeholdersEn: { "embroidered-garden": "The Wedding Of" },
    templates: ["embroidered-garden"],
  },
  {
    key: "cover_title",
    label: "Judul Sampul",
    placeholders: { "film-roll": "The Wedding of", "n-film": "Now Showing" },
    templates: ["n-film", "film-roll"],
  },
  {
    key: "open_button",
    label: "Teks Tombol Buka",
    placeholders: { "ubin-ottoman": "Buka Undangan", "love-line": "Open Invitation",
      "film-roll": "Enter",
      "silver-gelatin": "Open Invitation",
      teatro: "Tap to continue",
      "cinnabar-seal": "Open Invitation", "n-film": "Start the Film" },
    templates: ["silver-gelatin", "n-film", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "romano"],
  },
  {
    key: "hero_badge",
    label: "Label Peringkat",
    placeholders: { "n-film": "#1" },
    templates: ["n-film"],
  },
  {
    key: "hero_meta",
    label: "Baris Meta Poster",
    placeholders: { "n-film": "100% Love · 2027 · Forever · Romance" },
    templates: ["n-film"],
  },
  {
    key: "cover_apology",
    label: "Permohonan Maaf Sampul",
    placeholders: { "love-line": "We apologize for any misspelling of your name or title.",
      "film-roll": "Dear",
      "silver-gelatin": "We apologize for any misspelling of your name or title.",
      teatro: "We apologize for any misspelling of your name or title.",
      "cinnabar-seal": "Kami mohon maaf atas segala kekeliruan penulisan nama dan gelar.",
      "ivory-lace": "We apologize for any misspelling of your name or title.",
      sandhya: "Kami memohon maaf atas segala kekeliruan penulisan nama dan gelar.",
      "piano-garden": "Kami memohon maaf atas segala kekeliruan penulisan nama dan gelar.",
      "altar-garden": "Kami memohon maaf atas segala kekeliruan penulisan nama dan gelar.",
      "adat-melayu": "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
      "adat-batak": "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
      "adat-bugis": "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
      "traditional-bugis-pinishi": "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
      "adat-dayak": "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
      "adat-banjar": "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
      "adat-minang": "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
      "adat-palembang": "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
      "adat-betawi": "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
      "adat-jawa": "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
      "adat-bali": "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
      "manjari": "We apologize for any misspelling of your name.",
      "still-ever": "We apologize for any misspelling of your name or title.",
      imagine: "We apologize for any misspelling of your name.",
    
      "n-film": "We apologize for any misspelling of your name or title.",
    
      "boarding-pass": "Tunjukkan tiket ini dengan senyuman.",
    },
    templates: ["silver-gelatin", "sandhya", "piano-garden", "altar-garden", "adat-melayu", "adat-batak", "adat-bugis", "traditional-bugis-pinishi", "adat-dayak", "adat-banjar", "adat-minang", "adat-palembang", "adat-betawi", "adat-jawa", "adat-bali", "manjari", "imagine", "still-ever", "n-film", "ivory-lace", "boarding-pass", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "nihara-mist"],
  },
  {
    key: "quote_title",
    label: "Judul Bagian Ayat",
    placeholders: {
      teatro: "Prologue",
      "still-ever": "A Word From Us",
    },
    templates: ["still-ever", "teatro", "romano"],
  },
  {
    key: "profiles_intro",
    label: "Pengantar Profil Mempelai",
    multiline: true,
    rows: 2,
    placeholder: "Dua hati, satu playlist, dan nol kesepakatan soal mau makan apa.",
    placeholders: {
      teatro: "Two families, one stage, and a lifetime of curtain calls.",
      "ivory-lace": "Two families, two homes, and one day we will remember for the rest of our lives.",
      lace: "With the blessing of our families, we invite you to share in the beginning of our forever.",
      "adat-melayu": "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
      "adat-batak": "Dengan memohon rahmat Tuhan Yang Maha Esa, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
      "adat-bugis": "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
      "adat-dayak": "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
      "adat-banjar": "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
      "adat-minang": "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
      "adat-palembang": "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
      "adat-betawi": "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
      "adat-jawa": "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
      "adat-bali": "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
    },
    templates: ["evermore", "lace", "ivory-lace", "iris", "teatro", "adat-melayu", "adat-batak", "adat-bugis", "adat-dayak", "adat-banjar", "adat-minang", "adat-palembang", "adat-betawi", "adat-jawa", "adat-bali", "romano"],
  },
  {
    key: "story_intro",
    label: "Pengantar Kisah Cinta",
    multiline: true,
    rows: 2,
    placeholder: "Dari pertemuan tak sengaja hingga seumur hidup saling memilih.",
    placeholders: { "love-line": "The small chapters that brought us here.",
      "film-roll": "Three scenes that brought us to the same frame.",
      "silver-gelatin": "The chapters that brought us here.",
      teatro: "The acts that brought us to opening night.",
      "cinnabar-seal": "Bab-bab kecil yang membawa kami sampai ke hari ini.",
      "ivory-lace": "The chapters that brought us here.",
      lace: "Every chapter of our story has been leading to this day.",
      "embroidered-garden": "Every chapter of our story has been leading to this day.", "emerald-heirloom": "A few of the moments that led us here." },
    templates: ["silver-gelatin", "evermore", "embroidered-garden", "lace", "ivory-lace", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "majestic", "emerald-heirloom"],
  },
  {
    key: "gallery_intro",
    label: "Pengantar Galeri",
    multiline: true,
    rows: 3,
    placeholders: {
      "film-roll": "Setiap kisah cinta itu indah, tapi kisah kami adalah favorit kami.",
      "silver-gelatin": "Little snippets of our journey",
      teatro: "Scenes from the days that led us here, kept like programmes from a favourite show.",
      "cinnabar-seal": "Bingkai kecil dari perjalanan kami, disimpan untuk dikenang bersama.",
      "ivory-lace": "A few frames from the days that led us here, the quiet ones we keep closest.",
      lace: "A few frames from the days that led us here, the quiet ones we keep closest.",
      evermore: "Beberapa bingkai yang telah kami lalui bersama, tersimpan seperti foto lama di album keluarga.",
      "piano-garden": "Momen yang kami simpan erat, seperti kenangan dalam album keluarga.",
      "altar-garden": "Momen yang kami simpan erat, seperti kenangan dalam album keluarga.",
      "adat-melayu": "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
      "adat-batak": "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
      "adat-bugis": "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
      "traditional-bugis-pinishi": "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
      "adat-dayak": "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
      "adat-banjar": "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
      "adat-minang": "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
      "adat-palembang": "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
      "adat-betawi": "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
      "adat-jawa": "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
      "adat-bali": "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
    
      "n-film": "A few frames from the days that led us here, the quiet ones we keep closest.",
    
      "boarding-pass": "Oleh-oleh dari perjalanan kami, bingkai yang paling kami simpan.",
    },
    placeholdersEn: { "film-roll": "Every love story is beautiful, but ours is our favourite." },
    templates: ["silver-gelatin", "evermore", "piano-garden", "altar-garden", "adat-melayu", "adat-batak", "adat-bugis", "traditional-bugis-pinishi", "adat-dayak", "adat-banjar", "adat-minang", "adat-palembang", "adat-betawi", "adat-jawa", "adat-bali", "lace", "n-film", "ivory-lace", "boarding-pass", "cinnabar-seal", "iris", "teatro", "film-roll", "nihara-mist", "sandhya", "dark-split-rail"],
  },
  {
    key: "gallery_quote",
    label: "Kutipan Galeri",
    multiline: true,
    rows: 2,
    placeholders: {
      "film-roll": "Every love story is beautiful, but ours is our favourite.",
      teatro: "Every love story is beautiful, but ours is my favourite.",
      "ivory-lace": "Every love story is beautiful, but ours is my favourite.",
      "embroidered-garden": "Every love story is beautiful, but ours is my favourite.",
      evermore: "Di antara sapaan pertama dan setiap hari esok, kami menemukan selamanya.",
      sandhya: "Setiap kisah cinta itu indah, tetapi kisah kita adalah favoritku.",
      imagine: "Every love story is beautiful, but ours is my favorite.",
      "piano-garden": "Setiap kisah cinta itu indah, tetapi kisah kita adalah favoritku.",
      "altar-garden": "Setiap kisah cinta itu indah, tetapi kisah kita adalah favoritku.",
      "adat-melayu": "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
      "adat-batak": "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
      "adat-bugis": "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
      "traditional-bugis-pinishi": "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
      "adat-dayak": "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
      "adat-banjar": "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
      "adat-minang": "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
      "adat-palembang": "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
      "adat-betawi": "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
      "adat-jawa": "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
      "adat-bali": "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
      "manjari": "A lifetime with you is the most beautiful story I could ever choose.",
      "still-ever": "A lifetime with you is the story I would choose again and again.",
    },
    templates: ["sandhya", "evermore", "piano-garden", "altar-garden", "adat-melayu", "adat-batak", "adat-bugis", "traditional-bugis-pinishi", "adat-dayak", "adat-banjar", "adat-minang", "adat-palembang", "adat-betawi", "adat-jawa", "adat-bali", "manjari", "imagine", "still-ever", "embroidered-garden", "ivory-lace", "teatro", "film-roll", "romano"],
  },
  {
    key: "video_title",
    label: "Judul Video",
    placeholders: {
      "film-roll": "Trailer",
      "silver-gelatin": "Our Film",
      teatro: "The Film",
      "cinnabar-seal": "The Wedding Film", "ivory-lace": "Our Film", "embroidered-garden": "Our Wedding Film", lace: "Our Film" },
    templates: ["silver-gelatin", "embroidered-garden", "lace", "ivory-lace", "cinnabar-seal", "iris", "teatro", "film-roll", "romano"],
  },
  {
    key: "video_intro",
    label: "Pengantar Video",
    multiline: true,
    rows: 2,
    placeholders: {
      "film-roll": "The day as it happened, kept in motion.",
      "silver-gelatin": "The day as it happened, kept in motion.",
      teatro: "The day as it happened, kept in motion.",
      "cinnabar-seal": "Hari itu, direkam agar bisa kami putar kembali kapan saja.",
      "ivory-lace": "The day as it happened, kept in motion.",
      "embroidered-garden": "The day as it happened, kept in motion.",
      lace: "The day as it happened, kept in motion.",
    },
    templates: ["silver-gelatin", "embroidered-garden", "lace", "ivory-lace", "cinnabar-seal", "iris", "teatro", "film-roll", "romano"],
  },
  {
    key: "video_caption",
    // Neither template has a play button any more — the film autoplays inline —
    // so this is the caption printed under the player, not a button label.
    label: "Keterangan Video",
    placeholders: {
      "ivory-lace": "Filmed on the day, from the first look to the last dance.",
      "embroidered-garden": "Press play to hear it again",
      lace: "Filmed on the day, from the first look to the last dance.",
    },
    templates: ["embroidered-garden", "lace", "ivory-lace", "romano"],
  },
  {
    key: "gift_intro_title",
    label: "Judul Bagian Hadiah",
    placeholders: {
      "embroidered-garden": "Wedding Gift", "ubin-ottoman": "Dengan sepenuh hati", "love-line": "Wedding Gift",
      "film-roll": "Wedding Gift",
      "silver-gelatin": "Wedding Gift",
      teatro: "Gifts",
      "cinnabar-seal": "Send your gift",
      "ivory-lace": "Wedding Gift",
      evermore: "Hadiah Pernikahan",
      sandhya: "Tanda Kasih",
      "piano-garden": "Tanda Kasih",
      "altar-garden": "Tanda Kasih",
      "adat-melayu": "Love Gift",
      "adat-batak": "Love Gift",
      "adat-bugis": "Love Gift",
      "traditional-bugis-pinishi": "Love Gift",
      "adat-dayak": "Love Gift",
      "adat-banjar": "Love Gift",
      "adat-minang": "Love Gift",
      "adat-palembang": "Love Gift",
      "adat-betawi": "Love Gift",
      "minang-royal": "Love Gift",
      "adat-jawa": "Love Gift",
      "adat-bali": "Love Gift",
      "manjari": "Wedding Gift",
      "still-ever": "Wedding Gift",
      lace: "Wedding Gift",
      imagine: "Wedding Gift",
    
      "n-film": "Wedding Gift",
    
      "boarding-pass": "Tanda Kasih",
    },
    templates: ["silver-gelatin", "sandhya", "evermore", "piano-garden", "altar-garden", "adat-melayu", "adat-batak", "adat-bugis", "traditional-bugis-pinishi", "adat-dayak", "adat-banjar", "adat-minang", "adat-palembang", "adat-betawi", "adat-jawa", "adat-bali", "manjari", "imagine", "still-ever", "lace", "n-film", "ivory-lace", "boarding-pass", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "embroidered-garden", "nihara-mist", "minang-royal", "dark-split-rail", "impasto-mosque", "pastel-dream-cathedral", "pastel-coastal-cut", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
  },
  {
    key: "hero_tagline",
    label: "Tagline Sampul Depan",
    placeholders: { "boarding-pass": "tujuan akhir: hari bahagia kami" },
    templates: ["boarding-pass"],
  },
  {
    key: "board_footer",
    label: "Catatan Papan Keberangkatan",
    placeholders: { "boarding-pass": "sampai jumpa di gerbang keberangkatan" },
    templates: ["boarding-pass"],
  },
  {
    key: "events_note",
    label: "Catatan Bagian Acara",
    placeholders: { "love-line": "Add to Calendar",
      "film-roll": "Save to calendar",
      "silver-gelatin": "Please arrive thirty minutes before the ceremony begins.",
      teatro: "Please arrive thirty minutes before the ceremony begins.",
      "boarding-pass": "Mohon hadir 30 menit sebelum boarding." },
    templates: ["silver-gelatin", "boarding-pass", "teatro", "film-roll", "love-line"],
  },
  {
    key: "seat_class",
    label: "Kelas Kursi",
    placeholders: { "boarding-pass": "VIP" },
    templates: ["boarding-pass"],
  },
  {
    key: "dresscode_intro",
    label: "Pengantar Dress Code",
    multiline: true,
    rows: 3,
    placeholders: { "love-line": "Your presence is the greatest gift, but we'd love it if you dressed in our colour palette.",
      "silver-gelatin": "We would love to see you in ivory, stone and soft black.",
      teatro: "We would be delighted if you joined us in the palette below.",
      "cinnabar-seal": "Kami akan senang bila Anda hadir dengan nuansa warna berikut, agar setiap bingkai dari hari itu terasa satu cerita.",
      "boarding-pass":
        "Kami akan senang bila Anda hadir dengan nuansa warna berikut, agar setiap bingkai dari hari itu terasa satu cerita.",
    },
    templates: ["silver-gelatin", "boarding-pass", "cinnabar-seal", "iris", "teatro", "love-line", "romano"],
  },
  {
    key: "gift_lead",
    label: "Kalimat Pembuka Tanda Kasih",
    labelEn: "Gift Lead Line",
    section: "gift",
    multiline: true,
    rows: 2,
    placeholders: { lace: "Kehadiran Anda adalah\nhadiah terindah bagi kami." },
    placeholdersEn: { lace: "Your presence is our greatest gift." },
    templates: ["lace"],
  },
  {
    key: "gift_intro_description",
    label: "Deskripsi Bagian Hadiah",
    multiline: true,
    rows: 3,
    placeholders: { "ubin-ottoman": "Doa dan kehadiran Anda sudah lebih dari cukup. Bila ingin memberi tanda kasih, dapat melalui:", "love-line": "Your blessings are more than enough. If you'd like to give more, we'll receive it with deep gratitude.",
      "film-roll": "Doa restu Anda adalah hadiah terindah bagi kami. Bila berkenan memberikan tanda kasih, Anda dapat melakukannya di sini.",
      "silver-gelatin": "Your blessings are the most beautiful gift to us. But should you wish to give a token of love, you may do so via:",
      teatro: "Your presence is the greatest gift. Should you wish to send a token of love, the details are below.",
      "cinnabar-seal": "Doa restu Anda adalah hadiah terindah. Bila ingin memberi lebih, kami menerimanya dengan penuh syukur.",
      "ivory-lace": "Your presence is the greatest gift. Should you wish to send a token of love, the details are below.",
      evermore: "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya dapat ditemukan di bawah ini.",
      sandhya: "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya tersedia di bawah ini.",
      "piano-garden": "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya tersedia di bawah ini.",
      "altar-garden": "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya tersedia di bawah ini.",
      "lunar-blossom": "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya tersedia di bawah ini.",
      "adat-jawa-2": "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya tersedia di bawah ini.",
      "adat-jawa": "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya tersedia di bawah ini.",
      "adat-bali": "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
      "manjari": "Your presence is the greatest gift to us. If you would like to send another token of love, please use the details below:",
      "adat-melayu": "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
      "adat-batak": "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
      "adat-bugis": "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
      "traditional-bugis-pinishi": "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
      "adat-dayak": "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
      "adat-banjar": "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
      "adat-minang": "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
      "adat-palembang": "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
      "adat-betawi": "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
      "minang-royal": "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
      imagine: "Your presence is the greatest gift to us. If you would like to send another token of love, please use the details below:",
      "still-ever": "Your presence is the greatest gift. Should you wish to send a token of love, the details are below.",
      "embroidered-garden":
        "Your presence at our wedding is the greatest gift of all. Should you wish to celebrate with a gift, the details are below.",
      lace: "Should you wish to give a gift, you may do so in cash or by bank transfer.",
    
      "n-film": "Having our family, friends, and loved ones share in our special day is the greatest gift. If you would like to express your love through a gift, we have provided the details below.",
    
      "boarding-pass": "Doa restu Anda adalah bekal terbaik untuk perjalanan kami. Bila ingin memberi lebih, kami menerimanya dengan penuh syukur.",
    },
    placeholdersEn: { "film-roll": "Your blessings are the most beautiful gift to us. Should you wish to give a token of love, you may do so here." },
    templates: ["silver-gelatin", "sandhya", "evermore", "piano-garden", "altar-garden", "lunar-blossom", "adat-jawa-2", "adat-jawa", "adat-melayu", "adat-batak", "adat-bugis", "traditional-bugis-pinishi", "adat-dayak", "adat-banjar", "adat-minang", "adat-palembang", "adat-betawi", "adat-bali", "manjari", "imagine", "still-ever", "embroidered-garden", "lace", "n-film", "ivory-lace", "boarding-pass", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "nihara-mist", "minang-royal", "dark-split-rail", "impasto-mosque", "pastel-dream-cathedral", "pastel-coastal-cut", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
  },
  {
    key: "wishes_intro",
    label: "Pengantar Ucapan & Doa",
    multiline: true,
    rows: 2,
    placeholders: { "ubin-ottoman": "Tuliskan doa dan harapan terbaik untuk ananda di hari bahagianya.", "love-line": "Leave your best prayers and wishes for us.",
      "film-roll": "Write your best prayers and wishes for us.",
      "silver-gelatin": "Write your best prayers and wishes for us.",
      teatro: "Leave a wish, a prayer, or a memory for us to keep.",
      "cinnabar-seal": "Titipkan pesan dan doa terbaik untuk perjalanan baru kami.",
      "ivory-lace": "Nothing would make us happier than celebrating this day surrounded by the people we love. Leave us a wish, and let us know you are coming.",
      evermore: "Tinggalkan beberapa harapan dan doa untuk kedua mempelai.",
      "piano-garden": "Tinggalkan pesan cinta dan doa untuk kedua mempelai.",
      "altar-garden": "Tinggalkan pesan cinta dan doa untuk kedua mempelai.",
      "adat-melayu": "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
      "adat-batak": "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
      "adat-bugis": "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
      "traditional-bugis-pinishi": "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
      "adat-dayak": "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
      "adat-banjar": "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
      "adat-minang": "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
      "adat-palembang": "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
      "adat-betawi": "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
      "adat-jawa": "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
      "adat-bali": "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
      "manjari": "Please let us know whether you will join our wedding celebration by completing the form below.",
      "still-ever": "Leave a wish, a prayer, or a memory for us to keep.",
      "embroidered-garden": "Leave a wish, a prayer, or a memory for us to keep.",
      lace: "Nothing would make us happier than celebrating this day surrounded by you.",
      imagine: "Leave a message of love and a prayer for the couple.",
    
      "n-film": "Leave a wish, a prayer, or a memory for us to keep.",
    
      "boarding-pass": "Titipkan pesan dan doa terbaik untuk perjalanan baru kami.",
    },
    templates: ["silver-gelatin", "evermore", "piano-garden", "altar-garden", "adat-melayu", "adat-batak", "adat-bugis", "traditional-bugis-pinishi", "adat-dayak", "adat-banjar", "adat-minang", "adat-palembang", "adat-betawi", "adat-jawa", "adat-bali", "manjari", "imagine", "still-ever", "embroidered-garden", "lace", "n-film", "ivory-lace", "boarding-pass", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "nihara-mist", "sandhya", "dark-split-rail", "impasto-mosque", "pastel-dream-cathedral", "pastel-coastal-cut", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
  },
  {
    key: "contacts_title",
    label: "Judul Kontak",
    section: "kontak",
    order: 1,
    placeholder: "Hubungi Kami",
    templates: ["adat-bali","adat-banjar","adat-batak","adat-betawi","adat-bugis","adat-dayak","adat-jawa","adat-jawa-2","adat-melayu","adat-minang","adat-palembang","minang-royal","traditional-bugis-pinishi","love-line","film-roll","teatro","cinnabar-seal","ivory-lace","lace","silver-gelatin","iris","n-film","boarding-pass","evermore","imagine","still-ever","manjari","sandhya","piano-garden","altar-garden","fresco","olan","majestic","lunar-blossom","lentera-zamrud","songket-marun","ubin-ottoman","nihara-mist","emerald-heirloom","swan-garden","skyline-penthouse","pastel-coastal-cut","pastel-dream-cathedral","impasto-mosque","dark-split-rail"],
  },
  {
    key: "closing_message",
    label: "Pesan Penutup",
    multiline: true,
    rows: 3,
    placeholders: { "ubin-ottoman": "Merupakan kehormatan dan kebahagiaan bagi kami atas kehadiran serta doa restu Bapak/Ibu/Saudara.", "love-line": "Thank you for being part of our story. See you on the big day!",
      "film-roll": "It is an honour and a happiness for us to have you with us on our wedding day.",
      "silver-gelatin": "Thank you for your prayers and presence. It is an honour for us to celebrate this day with you.",
      teatro: "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
      "cinnabar-seal": "Merupakan suatu kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu. Terima kasih telah menjadi bagian dari cerita kami.",
      "ivory-lace": "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
      evermore: "Merupakan suatu kehormatan dapat berbagi hari ini dengan Anda, dan terus menulis kisah kami dikelilingi orang-orang yang kami cintai.",
      sandhya: "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan restu pada hari pernikahan kami.",
      "piano-garden": "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan restu pada hari pernikahan kami.",
      "altar-garden": "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan restu pada hari pernikahan kami.",
      "lunar-blossom": "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan restu pada hari pernikahan kami.",
      "adat-jawa-2": "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan restu pada hari pernikahan kami.",
      "adat-jawa": "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan restu pada hari pernikahan kami.",
      "adat-bali": "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan restu pada hari pernikahan kami.",
      "manjari": "Thank you for being part of our story. Your presence, prayers, and warm wishes mean more to us than words can express.",
      "still-ever": "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
      "embroidered-garden": "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
      lace: "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
      "adat-melayu": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
      "adat-batak": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
      "adat-bugis": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
      "traditional-bugis-pinishi": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
      "adat-dayak": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
      "adat-banjar": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
      "adat-minang": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
      "adat-palembang": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
      "adat-betawi": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
      "minang-royal": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
      imagine: "From the bottom of our hearts we just want to thank you for being part of our big day. We are extremely lucky to have each of you in our lives and honored you could be here with us.",
    
      "n-film": "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
    
      "boarding-pass": "Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Terima kasih telah menjadi bagian dari perjalanan kami.",
    },
    templates: ["silver-gelatin", "sandhya", "evermore", "piano-garden", "altar-garden", "lunar-blossom", "adat-jawa-2", "adat-jawa", "adat-melayu", "adat-batak", "adat-bugis", "traditional-bugis-pinishi", "adat-dayak", "adat-banjar", "adat-minang", "adat-palembang", "adat-betawi", "adat-bali", "manjari", "imagine", "still-ever", "embroidered-garden", "n-film", "ivory-lace", "boarding-pass", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "nihara-mist", "minang-royal", "dark-split-rail", "impasto-mosque", "pastel-dream-cathedral", "pastel-coastal-cut", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
  },
  {
    key: "couple_description",
    label: "Deskripsi Bagian Mempelai",
    multiline: true,
    rows: 2,
    placeholders: {
      imagine: "With the blessing of our families, we cordially invite you to the wedding of",
    },
    templates: ["imagine"],
  },
  {
    key: "welcome_message",
    label: "Pesan Sambutan",
    multiline: true,
    rows: 3,
    placeholders: {
      "film-roll": "Before the credits roll and the lights come up, there was a first look, a first laugh, and a promise we kept rehearsing until it became a life.",
      "cinnabar-seal": "Kami mengundang Anda untuk menjadi bagian dari hari istimewa kami.",
      "ivory-lace": "We are so happy to share this day with you. Here you will find everything about the celebration.",
      "embroidered-garden":
        "We are so happy to celebrate this day with you, surrounded by the people we love most.",
      lace: "We are so happy to celebrate this day with you, surrounded by the people we love most.",
    },
    templates: ["embroidered-garden", "lace", "ivory-lace", "cinnabar-seal", "film-roll"],
  },
  {
    key: "inviting_intro",
    label: "Pengantar Turut Mengundang",
    multiline: true,
    rows: 2,
    placeholders: { "love-line": "With gratitude, we also invite our families and friends.",
      "silver-gelatin": "With deep gratitude we also present the families who extend this invitation alongside us.",
      teatro: "With deep gratitude we also present the families who extend this invitation alongside us.",
      "cinnabar-seal": "Dengan penuh rasa syukur, kami mengundang Anda untuk ikut dalam perayaan ini bersama keluarga kami.",
      "ivory-lace": "Together with the families who share this invitation.",
      "embroidered-garden":
        "With deep gratitude we also present the families who extend this invitation alongside us.",
      lace: "Together with the families who share this invitation.",
    
      "n-film": "With the blessings of their families, we invite you to celebrate with us.",
    
      "boarding-pass": "Dengan penuh rasa syukur, kami mengundang Anda untuk ikut dalam perjalanan ini bersama keluarga kami.",
    },
    templates: ["silver-gelatin", "embroidered-garden", "lace", "n-film", "ivory-lace", "boarding-pass", "cinnabar-seal", "iris", "teatro", "love-line", "romano"],
  },
  {
    key: "rundown_title",
    label: "Judul Susunan Acara",
    placeholders: { "love-line": "Schedule",
      "film-roll": "Order of the Day",
      "silver-gelatin": "Order of the Day",
      teatro: "Order of the Day",
      "cinnabar-seal": "Rangkaian Acara", "ivory-lace": "Wedding Time Line", "embroidered-garden": "Order of the Day", lace: "The Day", "adat-melayu": "Rundown Acara", "adat-batak": "Rundown Acara", "adat-bugis": "Rundown Acara", "traditional-bugis-pinishi": "Rundown Acara", },
    templates: ["silver-gelatin", "embroidered-garden", "lace", "ivory-lace", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "adat-melayu", "adat-batak", "adat-bugis", "traditional-bugis-pinishi", "adat-bali", "manjari", "minang-royal", "romano"],
  },
  {
    key: "rundown_intro",
    label: "Pengantar Susunan Acara",
    multiline: true,
    rows: 2,
    placeholders: { "love-line": "How the day will unfold.",
      "film-roll": "How the day will unfold, from the first arrival to the last farewell.",
      "silver-gelatin": "How we will spend our day together.",
      teatro: "How the day will unfold, from the first arrival to the last farewell.",
      "cinnabar-seal": "Bagaimana hari itu akan berjalan, dari kedatangan pertama hingga salam perpisahan.",
      "ivory-lace": "How the day will unfold, from the first arrival to the last farewell.",
      "embroidered-garden": "Our ceremony will be followed by an apéritif, dinner and dancing.",
      lace: "Our ceremony will be followed by an apéritif, dinner and dancing.",
    },
    templates: ["silver-gelatin", "embroidered-garden", "lace", "ivory-lace", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "romano"],
  },
  {
    key: "love_story_title",
    label: "Judul Love Story",
    placeholders: { "love-line": "Story",
      "film-roll": "Our Story",
      "silver-gelatin": "Our Story",
      teatro: "Our Story",
      "cinnabar-seal": "Love Story", "ivory-lace": "Our Love Story", lace: "How Our Story Began", manjari: "A Love Written in Time", "still-ever": "How Our Story Began", imagine: "Our Love Story", "embroidered-garden": "Our Story", "adat-melayu": "Love Story", "adat-batak": "Love Story", "adat-bugis": "Love Story", sandhya: "Love Story", evermore: "Love Story", },
    templates: ["silver-gelatin", "manjari", "imagine", "still-ever", "embroidered-garden", "lace", "ivory-lace", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "adat-melayu", "adat-batak", "adat-bugis", "sandhya", "evermore", "nihara-mist", "piano-garden", "altar-garden", "adat-bali", "dark-split-rail", "impasto-mosque", "pastel-dream-cathedral", "pastel-coastal-cut", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
  },
  {
    key: "gallery_title",
    label: "Judul Galeri",
    placeholders: { "ubin-ottoman": "Momen Bahagia", "love-line": "Gallery",
      "film-roll": "Precious Moments",
      "silver-gelatin": "Moments",
      teatro: "Scenes",
      "cinnabar-seal": "Moments",
      "ivory-lace": "Our Moments",
      manjari: "Where Our Memories Live",
      "still-ever": "The Days We Kept",
      imagine: "Gallery Of Us",
      "embroidered-garden": "Our Moments",
      lace: "Our Moments", "adat-melayu": "Our Gallery", "adat-batak": "Our Gallery", "adat-bugis": "Our Gallery", evermore: "Captured Moments",
    },
    templates: ["silver-gelatin", "manjari", "imagine", "still-ever", "embroidered-garden", "lace", "ivory-lace", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "adat-melayu", "adat-batak", "adat-bugis", "evermore", "nihara-mist", "sandhya", "piano-garden", "altar-garden", "adat-bali", "dark-split-rail", "impasto-mosque", "pastel-dream-cathedral", "pastel-coastal-cut", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
  },
  {
    key: "opening_kicker",
    label: "Label Bagian Pembuka",
    placeholders: { "love-line": "with grateful hearts", "film-roll": "Prologue", teatro: "Prologue", "emerald-heirloom": "A Word of Welcome" },
    placeholder: "With Blessings",
    templates: ["cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "emerald-heirloom", "piano-garden", "altar-garden", "dark-split-rail"],
  },
  {
    key: "mempelai_kicker",
    label: "Label Mempelai",
    placeholders: { "love-line": "two people, one story", teatro: "The Cast" , "silver-gelatin": "The Couple", evermore: "Bride & Groom", },
    placeholder: "Mempelai",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "love-line", "evermore"],
  },
  {
    // Embroidered Garden prints this as a section heading above the portraits,
    // so it is labelled as a title rather than a kicker.
    key: "mempelai_kicker",
    label: "Judul Mempelai",
    labelEn: "Couple Heading",
    multiline: true,
    rows: 1,
    maxLength: 32,
    placeholders: { "embroidered-garden": "Bride & Groom" },
    placeholdersEn: { "embroidered-garden": "Bride & Groom" },
    placeholder: "Bride & Groom",
    templates: ["embroidered-garden"],
  },
  {
    key: "parents_label",
    label: "Label Orang Tua",
    placeholders: { "ubin-ottoman": "Putra dari", "film-roll": "With the blessing of", teatro: "Blessed By" , "silver-gelatin": "Putra/Putri dari" },
    placeholder: "Anak dari",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "ubin-ottoman", "lentera-zamrud", "songket-marun"],
  },
  {
    key: "story_kicker",
    label: "Label Kecil Kisah Cinta",
    placeholders: { "love-line": "our journey", "film-roll": "Scene", teatro: "In Three Acts" , "silver-gelatin": "Love story", "emerald-heirloom": "Chapters" },
    placeholder: "Our",
    templates: ["silver-gelatin", "cinnabar-seal", "teatro", "film-roll", "love-line", "emerald-heirloom"],
  },
  {
    key: "events_kicker",
    label: "Label Kecil Acara",
    placeholders: { "ubin-ottoman": "Insya Allah dilaksanakan pada", "love-line": "details of our big day", "film-roll": "Save the Date", teatro: "The celebration will take place at" , "silver-gelatin": "The celebration will take place on" },
    placeholder: "Save the Date",
    templates: ["silver-gelatin", "cinnabar-seal", "teatro", "film-roll", "love-line", "ubin-ottoman", "embroidered-garden"],
  },
  {
    key: "events_title",
    label: "Judul Acara",
    placeholders: { "ubin-ottoman": "Hari Bahagia", "love-line": "Date & Venue", "film-roll": "The Celebration", teatro: "The Venue" , "silver-gelatin": "Venue" },
    placeholder: "The Celebration",
    templates: ["silver-gelatin", "cinnabar-seal", "teatro", "film-roll", "love-line", "ubin-ottoman", "piano-garden", "altar-garden", "manjari", "minang-royal", "evermore", "dark-split-rail", "impasto-mosque", "pastel-dream-cathedral", "pastel-coastal-cut", "skyline-penthouse", "pixel-paradise", "pixel-quest"],
  },
  {
    key: "maps_label",
    label: "Teks Tombol Lokasi",
    placeholders: { "ubin-ottoman": "Lihat Lokasi", "love-line": "Open Map", "film-roll": "Open Map", teatro: "View location" , "silver-gelatin": "View Location" },
    placeholder: "Lihat Lokasi",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "romano", "embroidered-garden"],
  },
  {
    key: "inviting_kicker",
    label: "Label Turut Mengundang (opsional)",
    placeholders: { "ubin-ottoman": "Turut Mengundang", "love-line": "with honour", "film-roll": "Also inviting", teatro: "With the blessing of" , "silver-gelatin": "With the blessing of" },
    placeholder: "Turut Mengundang",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "piano-garden", "altar-garden"],
  },
  {
    key: "inviting_title",
    label: "Judul Turut Mengundang",
    placeholders: { "ubin-ottoman": "Keluarga & Kerabat", "love-line": "Turut Mengundang", teatro: "Our Families" , "silver-gelatin": "Our Families", "adat-melayu": "Turut Mengundang", "adat-batak": "Turut Mengundang", "adat-bugis": "Turut Mengundang", sandhya: "With Honour", },
    placeholder: "Keluarga & Sahabat",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "love-line", "ubin-ottoman", "adat-melayu", "adat-batak", "adat-bugis", "sandhya", "piano-garden", "altar-garden", "adat-bali", "dark-split-rail", "impasto-mosque", "pastel-dream-cathedral", "pastel-coastal-cut", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
  },
  {
    key: "rundown_kicker",
    label: "Label Kecil Susunan Acara",
    placeholders: { "love-line": "programme", "film-roll": "The Programme", teatro: "The Programme" , "silver-gelatin": "The Programme" },
    placeholder: "Rundown",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line"],
  },
  {
    key: "gallery_kicker",
    label: "Label Kecil Galeri",
    placeholders: { "ubin-ottoman": "Galeri", "love-line": "our moments", "film-roll": "Stills", teatro: "Gallery" , "silver-gelatin": "Wedding" },
    placeholder: "Precious",
    templates: ["silver-gelatin", "cinnabar-seal", "teatro", "film-roll", "love-line", "ubin-ottoman"],
  },
  {
    key: "video_kicker",
    label: "Label Kecil Video",
    placeholders: { "film-roll": "Action!", teatro: "The Film" },
    placeholder: "Our Film",
    templates: ["cinnabar-seal", "teatro", "film-roll"],
  },
  {
    key: "gift_kicker",
    label: "Label Kecil Hadiah",
    placeholders: { "ubin-ottoman": "Tanda Kasih", "film-roll": "With Love", teatro: "Wedding Registry" },
    placeholder: "Digital Envelope",
    templates: ["cinnabar-seal", "teatro", "film-roll", "ubin-ottoman"],
  },
  {
    key: "dresscode_kicker",
    label: "Label Kecil Dress Code",
    placeholders: { "love-line": "Dress Code", "film-roll": "Dresscode", teatro: "Dress Code" , "silver-gelatin": "Dresscode" },
    placeholder: "Dress Code",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line"],
  },
  {
    key: "wishes_kicker",
    label: "Label Kecil Ucapan",
    placeholders: { "ubin-ottoman": "Doa & Ucapan", "film-roll": "Prayers & Wishes", teatro: "Wishes" },
    placeholder: "Words for Us",
    templates: ["cinnabar-seal", "iris", "teatro", "film-roll", "ubin-ottoman"],
  },
  {
    key: "wishes_title",
    label: "Judul Ucapan",
    placeholders: { "ubin-ottoman": "Titip doa untuk ananda", "love-line": "Prayers & Wishes", "film-roll": "Wishes", teatro: "Curtain Call" , "silver-gelatin": "Wishes", "adat-melayu": "Wishes", "adat-batak": "Wishes", "adat-bugis": "Wishes", evermore: "Wishes & Prayers", },
    placeholder: "Wishes",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "adat-melayu", "adat-batak", "adat-bugis", "evermore", "nihara-mist", "sandhya", "piano-garden", "altar-garden", "adat-bali", "manjari", "embroidered-garden", "dark-split-rail", "impasto-mosque", "pastel-dream-cathedral", "pastel-coastal-cut", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
  },
  {
    key: "closing_kicker",
    label: "Label Penutup",
    placeholders: { "ubin-ottoman": "Terima kasih atas doa & kehadiran Anda", "film-roll": "The Wedding of", teatro: "Thank You" },
    placeholder: "Thank You",
    templates: ["cinnabar-seal", "iris", "teatro", "film-roll", "ubin-ottoman"],
  },
  {
    key: "wishes_name_label",
    label: "Label Kolom Nama",
    placeholders: { "ubin-ottoman": "Nama Anda", "love-line": "Your name", "film-roll": "Name", teatro: "Name" , "silver-gelatin": "Name" },
    placeholder: "Nama",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "romano"],
  },
  {
    key: "wishes_name_placeholder",
    label: "Placeholder Nama",
    placeholders: { "ubin-ottoman": "Tulis nama Anda", "love-line": "Your full name", "film-roll": "Your full name", teatro: "Your full name" , "silver-gelatin": "Your full name" },
    placeholder: "Nama lengkap",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "romano"],
  },
  {
    key: "wishes_message_label",
    label: "Label Kolom Ucapan",
    placeholders: { "ubin-ottoman": "Doa dan ucapan", "love-line": "Your wish", "film-roll": "Message", teatro: "Message" , "silver-gelatin": "Message" },
    placeholder: "Ucapan & Doa",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "romano"],
  },
  {
    key: "wishes_message_placeholder",
    label: "Placeholder Ucapan",
    placeholders: { "ubin-ottoman": "Tulis doa dan ucapan", "love-line": "ex. congrats for this event", "film-roll": "Leave a wish for the couple", teatro: "Leave a wish for the couple" , "silver-gelatin": "Leave a wish for the couple" },
    placeholder: "Titipkan pesan dan doa terbaik",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "romano"],
  },
  {
    key: "wishes_submit",
    label: "Teks Tombol Kirim Ucapan",
    placeholders: { "ubin-ottoman": "Kirim Ucapan", "love-line": "Submit now", "film-roll": "Send wishes", teatro: "Send wishes" , "silver-gelatin": "Submit now" },
    placeholder: "Kirim Ucapan",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "romano"],
  },
  {
    key: "wishes_empty",
    label: "Teks Saat Belum Ada Ucapan",
    placeholders: { "ubin-ottoman": "Belum ada ucapan. Jadilah yang pertama.", "love-line": "No wishes yet. Be the first.", "film-roll": "No wishes yet. Be the first.", teatro: "No wishes yet. Be the first." , "silver-gelatin": "No wishes yet. Be the first." },
    placeholder: "Belum ada ucapan. Jadilah yang pertama.",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line", "ubin-ottoman", "romano"],
  },
  {
    key: "copy_account_toast",
    label: "Notifikasi Salin Rekening",
    placeholders: { "love-line": "Account number copied", "film-roll": "Account number copied", teatro: "Account number copied" , "silver-gelatin": "Account number copied" },
    placeholder: "Nomor rekening disalin",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line"],
  },
  {
    key: "copy_address_toast",
    label: "Notifikasi Salin Alamat",
    placeholders: { "love-line": "Address copied", "film-roll": "Address copied", teatro: "Address copied" , "silver-gelatin": "Address copied" },
    placeholder: "Alamat disalin",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "film-roll", "love-line"],
  },

  {
    key: "copy_account_button",
    label: "Teks Tombol Salin Rekening",
    templates: [],
    placeholders: {},
  },
  {
    key: "save_date_label",
    label: "Teks Save the Date",
    placeholders: { "film-roll": "Save the Date", teatro: "Save the Date", "adat-melayu": "Save The Date", "adat-batak": "Save The Date", "adat-bugis": "Save The Date", },
    placeholder: "Save the Date",
    templates: ["cinnabar-seal", "iris", "teatro", "film-roll", "adat-melayu", "adat-batak", "adat-bugis", "nihara-mist", "sandhya", "piano-garden", "altar-garden", "evermore", "dark-split-rail", "impasto-mosque", "pastel-dream-cathedral", "pastel-coastal-cut", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
  },
  {
    key: "copy_address_button",
    label: "Teks Tombol Salin Alamat",
    placeholders: { "ubin-ottoman": "Salin Alamat", "film-roll": "Copy address", teatro: "Copy address" , "silver-gelatin": "Copy address" },
    placeholder: "Salin Alamat",
    templates: ["silver-gelatin", "cinnabar-seal", "teatro", "film-roll", "ubin-ottoman"],
  },

  {
    key: "gift_button",
    label: "Teks Tombol Hadiah",
    placeholders: { "love-line": "Direct Transfer", teatro: "Open the registry" , "silver-gelatin": "Direct Transfer" },
    placeholder: "Make a Gift Now",
    templates: ["silver-gelatin", "cinnabar-seal", "iris", "teatro", "love-line", "romano"],
  },

  {
    key: "gift_send_label",
    label: "Label Tab Kirim Hadiah",
    placeholders: { "ubin-ottoman": "Kirim Hadiah", "love-line": "Send Gift", "silver-gelatin": "Send Gift" },
    placeholder: "Send Gift",
    templates: ["silver-gelatin", "love-line", "ubin-ottoman"],
  },

  {
    key: "gift_transfer_note",
    label: "Keterangan Tab Transfer",
    placeholders: { "love-line": "Transfer directly to the account below:", "silver-gelatin": "Transfer directly to the account below:" },
    placeholder: "Transfer langsung ke rekening di bawah ini:",
    templates: ["silver-gelatin", "love-line"],
  },

  {
    key: "gift_address_note",
    label: "Keterangan Tab Kirim Hadiah",
    placeholders: { "love-line": "Send your gift to the address below:", "silver-gelatin": "Send your gift to the address below:" },
    placeholder: "Kirim hadiah Anda ke alamat di bawah ini:",
    templates: ["silver-gelatin", "love-line", "romano"],
  },

  {
    key: "closing_see",
    label: "Teks Perpisahan Penutup",
    placeholders: { "film-roll": "Sampai jumpa di sana.", teatro: "See you on our wedding day!" , "silver-gelatin": "See you!" },
    placeholdersEn: { "film-roll": "See you at the pictures." },
    placeholder: "See you on our wedding day!",
    templates: ["silver-gelatin", "iris", "teatro", "film-roll"],
  },

  {
    key: "countdown_intro",
    label: "Keterangan Hitung Mundur",
    placeholders: { "love-line": "counting down", teatro: "until the big day" , "silver-gelatin": "Counting down to our big day, only a little time left" },
    templates: ["silver-gelatin", "teatro", "love-line"],
  },
  {
    key: "reveal_hint",
    label: "Petunjuk Garuk Tanggal",
    placeholders: { teatro: "Scratch to discover the date" },
    templates: ["teatro"],
  },
  {
    key: "reveal_title",
    label: "Judul Bagian Reveal",
    placeholders: { teatro: "Reveal" },
    templates: ["teatro"],
  },
  {
    key: "reveal_scratch_hint",
    label: "Petunjuk Garuk (Ikon Tangan)",
    multiline: true,
    rows: 2,
    placeholders: { teatro: "Scratch all three circles to continue" },
    templates: ["teatro"],
  },
  {
    key: "scroll_label",
    label: "Teks Ajakan Gulir",
    placeholders: { teatro: "Scroll" },
    templates: ["teatro"],
  },
  {
    key: "dresscode_note",
    label: "Catatan Dress Code",
    multiline: true,
    rows: 2,
    placeholders: { teatro: "Please avoid white and burgundy, reserved for the couple." , "silver-gelatin": "Please avoid white and bright patterns." },
    templates: ["silver-gelatin", "teatro", "film-roll"],
  },
  {
    key: "gift_signature",
    label: "Tanda Tangan Bagian Hadiah",
    placeholders: { "film-roll": "With love and gratitude", teatro: "With love and gratitude" , "silver-gelatin": "With love and gratitude" },
    templates: ["silver-gelatin", "teatro", "film-roll"],
  },
  {
    key: "cover_guest_label",
    label: "Sapaan Tamu di Sampul",
    section: "sampul",
    order: 2,
    placeholder: "Dear honoured guest",
    templates: ["love-line"],
  },
  {
    key: "mempelai_title",
    label: "Judul Bagian Mempelai",
    section: "mempelai",
    order: 2,
    placeholder: "The Couple",
    placeholders: { "emerald-heirloom": "Bride & Groom" },
    templates: ["love-line", "emerald-heirloom", "romano"],
  },
  {
    key: "person_one_label",
    label: "Label Mempelai Pertama",
    section: "mempelai",
    order: 6,
    placeholder: "the one",
    placeholders: {
    },
    templates: ["love-line"],
  },
  {
    key: "person_two_label",
    label: "Label Mempelai Kedua",
    section: "mempelai",
    order: 7,
    placeholder: "the beauty",
    placeholders: {
    },
    templates: ["love-line"],
  },
  {
    key: "parents_label_male",
    label: "Label Orang Tua Mempelai Pertama",
    section: "mempelai",
    order: 8,
    placeholder: "son of",
    templates: ["love-line"],
  },
  {
    key: "parents_label_female",
    label: "Label Orang Tua Mempelai Kedua",
    section: "mempelai",
    order: 9,
    placeholder: "daughter of",
    templates: ["love-line"],
  },
  {
    key: "cover_kicker",
    label: "Teks Pembuka Sampul",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: {},
  },
  {
    key: "open_button",
    label: "Teks Tombol Buka",
    templates: [],
    placeholders: {},
  },
  {
    key: "cover_apology",
    label: "Permohonan Maaf Sampul",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: { },
  },
  {
    key: "save_date_label",
    label: "Teks Tombol Save the Date",
    templates: [],
    placeholders: {},
  },
  {
    key: "countdown_title",
    label: "Judul Hitung Mundur",
    templates: ["sandhya", "evermore", "nihara-mist", "piano-garden", "altar-garden", "adat-bali", "manjari", "romano"],
    placeholders: { sandhya: "Counting the Days", evermore: "Counting Down To Forever", },
  },
  {
    key: "countdown_intro",
    label: "Keterangan Hitung Mundur",
    templates: [],
    placeholders: {},
  },
  {
    key: "mempelai_kicker",
    label: "Label Mempelai",
    templates: [],
    placeholders: {},
  },
  {
    key: "profiles_intro",
    label: "Pengantar Mempelai",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: { },
  },
  {
    key: "parents_label",
    label: "Label Orang Tua",
    templates: [],
    placeholders: { },
  },
  {
    key: "love_story_title",
    label: "Judul Cerita Cinta",
    templates: [],
    placeholders: { },
  },
  {
    key: "events_title",
    label: "Judul Acara",
    templates: [],
    placeholders: {},
  },
  {
    key: "events_kicker",
    label: "Label Acara",
    templates: [],
    placeholders: {},
  },
  {
    key: "events_note",
    label: "Catatan Acara",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: { },
  },
  {
    key: "maps_label",
    label: "Teks Tombol Peta",
    templates: [],
    placeholders: {},
  },
  {
    key: "inviting_kicker",
    label: "Label Turut Mengundang (opsional)",
    templates: [],
    placeholders: {},
  },
  {
    key: "inviting_title",
    label: "Judul Turut Mengundang",
    templates: [],
    placeholders: {},
  },
  {
    key: "inviting_intro",
    label: "Pengantar Turut Mengundang",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: { },
  },
  {
    key: "rundown_title",
    label: "Judul Rundown",
    templates: [],
    placeholders: { },
  },
  {
    key: "rundown_kicker",
    label: "Label Rundown",
    templates: [],
    placeholders: {},
  },
  {
    key: "rundown_intro",
    label: "Pengantar Rundown",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: { },
  },
  {
    key: "gallery_title",
    label: "Judul Galeri",
    templates: [],
    placeholders: {},
  },
  {
    key: "gallery_intro",
    label: "Pengantar Galeri",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: {},
  },
  {
    key: "gallery_quote",
    label: "Kutipan Galeri",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: { },
  },
  {
    key: "video_kicker",
    label: "Label Video",
    templates: [],
    placeholders: {},
  },
  {
    key: "video_title",
    label: "Judul Video",
    templates: [],
    placeholders: { },
  },
  {
    key: "video_intro",
    label: "Pengantar Video",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: { },
  },
  {
    key: "gift_intro_title",
    label: "Judul Hadiah",
    templates: [],
    placeholders: {},
  },
  {
    key: "gift_intro_description",
    label: "Pengantar Hadiah",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: {},
  },
  {
    key: "gift_wish",
    label: "Kalimat Dalam Karangan Bunga Hadiah",
    multiline: true,
    rows: 3,
    templates: [],
    placeholders: {},
  },
  {
    key: "gift_button",
    label: "Teks Tombol Hadiah",
    templates: [],
    placeholders: {},
  },
  {
    key: "dresscode_kicker",
    label: "Judul Dress Code",
    templates: [],
    placeholders: { },
  },
  {
    key: "dresscode_title",
    label: "Label Dress Code",
    templates: ["adat-melayu", "adat-batak", "adat-bugis", "sandhya", "evermore", "nihara-mist", "piano-garden", "altar-garden", "adat-bali", "manjari", "embroidered-garden", "lace", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
    placeholders: { "adat-melayu": "Dress Code", "adat-batak": "Dress Code", "adat-bugis": "Dress Code", sandhya: "Dress Code", evermore: "Dress Code",},
  },
  {
    key: "dresscode_intro",
    label: "Pengantar Dress Code",
    multiline: true,
    rows: 3,
    templates: [],
    placeholders: {},
  },
  {
    key: "dresscode_note",
    label: "Catatan Dress Code",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: { },
  },
  {
    key: "wishes_title",
    label: "Judul Ucapan",
    templates: [],
    placeholders: {},
  },
  {
    key: "wishes_intro",
    label: "Pengantar Ucapan",
    multiline: true,
    rows: 2,
    templates: [],
    placeholders: {},
  },
  {
    key: "wishes_name_label",
    label: "Label Nama Ucapan",
    templates: [],
    placeholders: {},
  },
  {
    key: "wishes_name_placeholder",
    label: "Placeholder Nama Ucapan",
    templates: [],
    placeholders: {},
  },
  {
    key: "wishes_message_label",
    label: "Label Pesan Ucapan",
    templates: [],
    placeholders: {},
  },
  {
    key: "wishes_message_placeholder",
    label: "Placeholder Pesan Ucapan",
    templates: [],
    placeholders: {},
  },
  {
    key: "wishes_submit",
    label: "Teks Tombol Ucapan",
    templates: [],
    placeholders: {},
  },
  {
    key: "wishes_empty",
    label: "Teks Ucapan Kosong",
    templates: [],
    placeholders: {},
  },
  {
    key: "closing_message",
    label: "Pesan Penutup",
    multiline: true,
    rows: 3,
    templates: [],
    placeholders: {},
  },
  {
    key: "copy_account_toast",
    label: "Toast Salin Rekening",
    templates: [],
    placeholders: { },
  },
  {
    key: "copy_address_toast",
    label: "Toast Salin Alamat",
    templates: [],
    placeholders: { },
  },
  {
    key: "copy_address_button",
    label: "Teks Tombol Salin Alamat",
    templates: [],
    placeholders: {},
  },

  {
    key: "copy_account_button",
    label: "Teks Tombol Salin Rekening",
    templates: ["fresco"],
    placeholders: { fresco: "Copy account number" },
  },

  {
    key: "cover_kicker",
    label: "Teks Pembuka Sampul",
    multiline: true,
    rows: 2,
    templates: ["fresco"],
    placeholders: { fresco: "We invite you to\ncelebrate our wedding" },
  },

  {
    key: "open_button",
    label: "Teks Tombol Buka",
    templates: ["fresco"],
    placeholders: { fresco: "Tap to open" },
  },

  {
    key: "cover_apology",
    label: "Permohonan Maaf Sampul",
    multiline: true,
    rows: 2,
    templates: ["fresco", "majestic", "emerald-heirloom", "embroidered-garden"],
    placeholders: {
      "embroidered-garden": "Kami memohon maaf atas segala kekeliruan penulisan nama dan gelar.",
      majestic: "Mohon maaf apabila ada kekurangan dalam penyambutan kami.", fresco: "We apologize for any misspelling of your name or title.", "emerald-heirloom": "We apologize for any misspelling of your name or title." },
    placeholdersEn: {
      "embroidered-garden": "We apologize for any misspelling of your name or title.",
    },
  },

  {
    key: "save_date_label",
    label: "Teks Tombol Save the Date",
    templates: ["fresco"],
    placeholders: { fresco: "Save the Date" },
  },

  {
    key: "countdown_title",
    label: "Judul Hitung Mundur",
    templates: ["fresco", "majestic"],
    placeholders: {
      majestic: "Save the Date", fresco: "Countdown" },
  },

  {
    key: "countdown_intro",
    label: "Keterangan Hitung Mundur",
    templates: ["fresco"],
    placeholders: { fresco: "Until" },
  },

  {
    key: "mempelai_kicker",
    label: "Label Mempelai",
    templates: ["fresco", "emerald-heirloom"],
    placeholders: { fresco: "The Couple", "emerald-heirloom": "Bride & Groom" },
  },

  {
    key: "profiles_intro",
    label: "Pengantar Mempelai",
    multiline: true,
    rows: 2,
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Dua keluarga, satu meja panjang, dan hari yang akan kami kenang selamanya.", fresco: "Two families, one long table, and the sea as our witness.", "emerald-heirloom": "With great joy and respect, we cordially invite you to attend the wedding celebration of our beloved son and daughter." },
  },

  {
    key: "parents_label",
    label: "Label Orang Tua",
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Putra/Putri dari", fresco: "Blessed by", "emerald-heirloom": "Child of" },
  },

  {
    key: "love_story_title",
    label: "Judul Cerita Cinta",
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Kisah Cinta", fresco: "Our Story", "emerald-heirloom": "Our Story" },
  },

  {
    key: "events_title",
    label: "Judul Acara",
    templates: ["fresco"],
    placeholders: { fresco: "The Celebration" },
  },

  {
    key: "events_kicker",
    label: "Label Acara",
    templates: ["fresco"],
    placeholders: { fresco: "Ceremony & Dinner" },
  },

  {
    key: "events_note",
    label: "Catatan Acara",
    multiline: true,
    rows: 2,
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Kami menantikan kehadiran Anda di hari istimewa kami.", fresco: "Doors open thirty minutes before the ceremony.", "emerald-heirloom": "Doors open thirty minutes before the ceremony." },
  },

  {
    key: "maps_label",
    label: "Teks Tombol Peta",
    templates: ["fresco"],
    placeholders: { fresco: "View on Map" },
  },

  {
    key: "inviting_kicker",
    label: "Label Turut Mengundang (opsional)",
    templates: ["fresco"],
    placeholders: { fresco: "Optional — With the blessing of" },
  },

  {
    key: "inviting_title",
    label: "Judul Turut Mengundang",
    templates: ["fresco"],
    placeholders: { fresco: "With Honor" },
  },

  {
    key: "inviting_intro",
    label: "Pengantar Turut Mengundang",
    multiline: true,
    rows: 2,
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Dengan penuh rasa syukur, kami juga menghadirkan keluarga yang turut mengundang.", fresco: "We also present the families who extend this invitation alongside us.", "emerald-heirloom": "Together with the families who extend this invitation alongside us." },
  },

  {
    key: "rundown_title",
    label: "Judul Rundown",
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Rangkaian Hari", fresco: "The Day", "emerald-heirloom": "Rundown" },
  },

  {
    key: "rundown_kicker",
    label: "Label Rundown",
    templates: ["fresco", "emerald-heirloom"],
    placeholders: { fresco: "Program", "emerald-heirloom": "Program" },
  },

  {
    key: "rundown_intro",
    label: "Pengantar Rundown",
    multiline: true,
    rows: 2,
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Kami menyiapkan rangkaian acara berikut agar Anda tidak melewatkan momen apa pun.", fresco: "Our wedding day, from sunset drinks to the last dance.", "emerald-heirloom": "The order of our celebration, from the first arrival to the last dance." },
  },

  {
    key: "gallery_title",
    label: "Judul Galeri",
    templates: ["fresco"],
    placeholders: { fresco: "Gallery" },
  },

  {
    key: "gallery_intro",
    label: "Pengantar Galeri",
    multiline: true,
    rows: 2,
    templates: ["fresco"],
    placeholders: { fresco: "A few frames from the days that led us here." },
  },

  {
    key: "gallery_quote",
    label: "Kutipan Galeri",
    multiline: true,
    rows: 2,
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Setiap kisah cinta indah, tetapi kisah kami adalah favorit kami.", fresco: "Every love story is beautiful, but ours is my favourite.", "emerald-heirloom": "Every love story is beautiful, but ours is my favourite." },
  },

  {
    key: "video_kicker",
    label: "Label Video",
    templates: ["fresco", "emerald-heirloom"],
    placeholders: { fresco: "The Film", "emerald-heirloom": "Our Film" },
  },

  {
    key: "video_title",
    label: "Judul Video",
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "The Film", fresco: "Our Film", "emerald-heirloom": "Our Film" },
  },

  {
    key: "video_intro",
    label: "Pengantar Video",
    multiline: true,
    rows: 2,
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Hari kami, dalam gerak dan gambar.", fresco: "The day as it happened, kept in motion.", "emerald-heirloom": "The day as it happened, kept in motion." },
  },

  {
    key: "gift_intro_title",
    label: "Judul Hadiah",
    templates: ["fresco"],
    placeholders: { fresco: "Wedding Gift" },
  },

  {
    key: "gift_intro_description",
    label: "Pengantar Hadiah",
    multiline: true,
    rows: 2,
    templates: ["fresco"],
    placeholders: { fresco: "Your presence is our greatest gift." },
  },

  {
    key: "gift_wish",
    label: "Kalimat Dalam Karangan Bunga Hadiah",
    multiline: true,
    rows: 3,
    templates: ["fresco", "emerald-heirloom"],
    placeholders: { fresco: "If you wish to honour us with a gift, we kindly prefer monetary contributions.", "emerald-heirloom": "Your presence is the greatest gift, but if you wish to honour us with a gift, we would be grateful." },
  },

  {
    key: "gift_button",
    label: "Teks Tombol Hadiah",
    templates: ["fresco", "emerald-heirloom"],
    placeholders: { fresco: "View bank details", "emerald-heirloom": "Wedding Gift" },
  },

  {
    key: "dresscode_kicker",
    label: "Judul Dress Code",
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Dress Code", fresco: "Dress Code", "emerald-heirloom": "Dress Code" },
  },

  {
    key: "dresscode_title",
    label: "Label Dress Code",
    templates: ["fresco", "emerald-heirloom"],
    placeholders: { fresco: "Black Tie", "emerald-heirloom": "Garden Formal" },
  },

  {
    key: "dresscode_intro",
    label: "Pengantar Dress Code",
    multiline: true,
    rows: 3,
    templates: ["fresco", "emerald-heirloom"],
    placeholders: { fresco: "Under a Mediterranean sky, with the sea as our witness — wear the dress you have dreamed of.", "emerald-heirloom": "In the green of the garden and the cream of the lace, we would love to see you in the palette below." },
  },

  {
    key: "dresscode_note",
    label: "Catatan Dress Code",
    multiline: true,
    rows: 2,
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Mohon hindari warna putih — warna tersebut kami sediakan untuk mempelai.", fresco: "Please reserve white for the couple.", "emerald-heirloom": "Please reserve white for the couple." },
  },

  {
    key: "wishes_title",
    label: "Judul Ucapan",
    templates: ["fresco"],
    placeholders: { fresco: "Best Wishes" },
  },

  {
    key: "wishes_intro",
    label: "Pengantar Ucapan",
    multiline: true,
    rows: 2,
    templates: ["fresco"],
    placeholders: { fresco: "Leave a wish, a prayer, or a memory for us to keep." },
  },

  {
    key: "wishes_name_label",
    label: "Label Nama Ucapan",
    templates: ["fresco"],
    placeholders: { fresco: "Your name" },
  },

  {
    key: "wishes_name_placeholder",
    label: "Placeholder Nama Ucapan",
    templates: ["fresco"],
    placeholders: { fresco: "Full name" },
  },

  {
    key: "wishes_message_label",
    label: "Label Pesan Ucapan",
    templates: ["fresco"],
    placeholders: { fresco: "A message for the couple" },
  },

  {
    key: "wishes_message_placeholder",
    label: "Placeholder Pesan Ucapan",
    templates: ["fresco"],
    placeholders: { fresco: "We would be delighted to hear from you." },
  },

  {
    key: "wishes_submit",
    label: "Teks Tombol Ucapan",
    templates: ["fresco"],
    placeholders: { fresco: "Send wishes" },
  },

  {
    key: "wishes_empty",
    label: "Teks Ucapan Kosong",
    templates: ["fresco"],
    placeholders: { fresco: "No wishes yet. Be the first." },
  },
  {
    key: "closing_message",
    label: "Pesan Penutup",
    multiline: true,
    rows: 3,
    templates: ["fresco"],
    placeholders: { fresco: "Thank you for being part of our story." },
  },

  {
    key: "copy_account_toast",
    label: "Toast Salin Rekening",
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Nomor rekening disalin", fresco: "Account number copied", "emerald-heirloom": "Account number copied" },
  },

  {
    key: "copy_address_toast",
    label: "Toast Salin Alamat",
    templates: ["fresco", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Alamat disalin", fresco: "Address copied", "emerald-heirloom": "Address copied" },
  },

  {
    key: "copy_address_button",
    label: "Teks Tombol Salin Alamat",
    templates: ["fresco"],
    placeholders: { fresco: "Copy address" },
  },

  {
    key: "livestream_title",
    label: "Judul Live Streaming",
    templates: ["evermore", "skyline-penthouse", "pixel-paradise", "pixel-quest", "romano"],
    placeholders: { evermore: "Join Us Online" },
  },
  {
    key: "livestream_cta",
    label: "Teks Tombol Live Streaming",
    templates: ["emerald-heirloom", "romano"],
    placeholders: { "emerald-heirloom": "Join Live" },
  },
]

const EXTRA_SECTION_LABEL_EN: Record<string, string> = {
  sampul: "COVER",
  pembuka: "OPENING",
  mempelai: "COUPLE",
  cerita: "LOVE STORY",
  acara: "EVENT / SAVE THE DATE",
  inviting: "WITH THE BLESSING OF",
  rundown: "ORDER OF EVENTS",
  galeri: "GALLERY",
  kutipan: "QUOTE / VERSE",
  video: "VIDEO",
  dresscode: "DRESS CODE",
  gift: "GIFT",
  wishes: "WISHES & PRAYERS",
  closing: "CLOSING",
  kontak: "CONTACT",
}

const EXTRA_SECTION_LABEL_ID: Record<string, string> = {
  sampul: "SAMPUL",
  pembuka: "PEMBUKA",
  mempelai: "MEMPELAI",
  cerita: "CERITA CINTA",
  acara: "ACARA",
  inviting: "TURUT MENGUNDANG",
  rundown: "SUSUNAN ACARA",
  galeri: "GALERI",
  kutipan: "KUTIPAN",
  video: "VIDEO",
  dresscode: "DRESS CODE",
  gift: "HADIAH",
  wishes: "UCAPAN & DOA",
  closing: "PENUTUP",
  kontak: "KONTAK",
}

const EXTRA_LABEL_EN: Record<string, string> = {
  countdown_title: "Countdown Title",
  couple_description: "Couple Section Description",
  cover_syukur: "Cover Gratitude Line",
  doa_blessing: "Closing Prayer Line",
  events_intro: "Event Intro",
  gift_signature: "Gift Section Signature",
  gift_transfer_note: "Transfer Note",
  gift_wish: "Flower Board Gift Message",
  mempelai_intro: "Couple Intro",
  countdown_days: "Days Label",
  countdown_hours: "Hours Label",
  countdown_minutes: "Minutes Label",
  countdown_seconds: "Seconds Label",
  agenda_kicker: "Order of Events Kicker",
  calendar_button: "Calendar Button Text",
  closing_family: "Closing Family Name",
  closing_kicker: "Closing Kicker",
  closing_see: "Closing Farewell Text",
  closing_thanks: "Closing Thank You",
  copy_account_button: "Copy Account Button",
  copy_address_button: "Copy Address Button",
  copy_label: "Copy Button Text",
  cover_apology: "Cover Apology Note",
  cover_guest_label: "Cover Guest Label",
  doa_arabic: "Prayer (Arabic text)",
  events_kicker: "Event Kicker",
  events_note: "Event Note",
  gallery_kicker: "Gallery Kicker",
  gate_hint: "Open Invitation Hint",
  gift_account_label: "Account Number Label",
  gift_button: "Gift Button Text",
  gift_name_label: "Account Holder Label",
  gift_send_label: "Send Gift Tab Label",
  hero_badge: "Badge Label",
  inviting_kicker: "Inviting Kicker",
  livestream_cta: "Live Stream Button Text",
  maps_label: "Map Button Text",
  mempelai_kicker: "Couple Kicker",
  parents_label: "Parents Label",
  parents_label_female: "Bride's Parents Label",
  parents_label_male: "Groom's Parents Label",
  person_one_label: "First Person Label",
  person_two_label: "Second Person Label",
  story_kicker: "Love Story Kicker",
  welcome_invite: "Cover Invitation Text",
  welcome_message: "Welcome Message",
  wishes_empty: "Empty Wishes Text",
  wishes_kicker: "Wishes Kicker",
  wishes_message_label: "Wishes Message Field Label",
  wishes_more: "Load More Wishes Text",
  wishes_name_label: "Name Field Label",
  wishes_submit: "Send Button Text",
  basmalah: "Basmalah (Arabic text)",
  board_footer: "Boarding Board Note",
  copied_label: "Text After Copying",
  dresscode_kicker: "Dress Code Kicker",
  dresscode_note: "Dress Code Note",
  dresscode_title: "Dress Code Title",
  gift_kicker: "Gift Kicker",
  hero_meta: "Poster Meta Line",
  reveal_scratch_hint: "Scratch Hint (Hand Icon)",
  rundown_kicker: "Rundown Kicker",
  save_date_kicker: "Save the Date Kicker",
  save_date_label: "Save the Date Button Text",
  scroll_label: "Scroll Prompt",
  seat_class: "Seat Class",
  video_kicker: "Video Kicker",
  wishes_loading: "Loading Text",
  wishes_name_placeholder: "Name Placeholder",
  inviting_intro: "Inviting Introduction",
  inviting_title: "Inviting Title",
  contacts_title: "Contact Title",
  closing_message: "Closing Message",
  wishes_intro: "Wishes Introduction",
  gallery_intro: "Gallery Introduction",
  gallery_quote: "Gallery Quote",
  gift_intro_title: "Gift Section Title",
  gift_intro_description: "Gift Section Description",
  opening_kicker: "Opening Kicker",
  cover_kicker: "Cover Kicker",
  open_button: "Open Button Text",
  viewLocation: "View Location Button",
}

const EXTRA_PLACEHOLDER_ID: Record<string, string> = {
  "The Wedding Day": "Hari Pernikahan",
  "The Celebration": "Rangkaian Acara",
  "The Wedding Gift": "Hadiah Pernikahan",
  "Gallery of Us": "Galeri Kami",
  "The Film": "Video",
  "With Blessings": "Dengan Restu",
  "With Honour": "Dengan Hormat",
  "Counting the Days": "Menghitung Hari",
  "Counting Down To Forever": "Menuju Selamanya",
  "Order of the Day": "Susunan Acara",
  "Join Us Online": "Saksikan Daring",
  "We Are Getting Married": "Kami Akan Menikah",
  "Welcome to our wedding": "Selamat datang di pernikahan kami",
  "You are invited to the wedding of": "Anda diundang ke pernikahan",
  "Press play to hear it again": "Tekan putar untuk mendengarnya lagi",
  "Tap to continue": "Ketuk untuk melanjutkan",
  "Scratch all three circles to continue": "Gosok ketiga lingkaran untuk melanjutkan",
  "Save to calendar": "Simpan ke Kalender",
  "Tap to open": "Ketuk untuk membuka",
  "Countdown": "Hitung Mundur",
  "Save the Date": "Simpan Tanggal",
  "Days": "Hari",
  "Hours": "Jam",
  "Minutes": "Menit",
  "Seconds": "Detik",
  "Open Invitation": "Buka Undangan",
  "View Location": "Lihat Lokasi",
  "View Maps": "Lihat Lokasi",
  "View Map": "Lihat Lokasi",
  "Add to Calendar": "Simpan ke Kalender",
  "Save to Calendar": "Simpan ke Kalender",
  "Send Gift": "Kirim Hadiah",
  "Our Story": "Kisah Kami",
  "Love Story": "Kisah Cinta",
  "Wedding Gift": "Hadiah Pernikahan",
  "Wishes & Prayers": "Ucapan & Doa",
  "RSVP": "RSVP",
  "Dress Code": "Busana",
  "Live Streaming": "Siaran Langsung",
  "Order of Events": "Susunan Acara",
  "With Love": "Dengan Cinta",
  "Thank You": "Terima Kasih",
  "Contact Us": "Hubungi Kami",
  "The Wedding of": "Pernikahan",
  "Join Live": "Tonton Siaran",
  "Watch Live": "Tonton Langsung",
  "Send Wishes": "Kirim Ucapan",
  "Write a Wish": "Tulis Ucapan",
  "Dear": "Kepada Yth.",
  "With Honor": "Dengan Hormat",
  "Wedding Day": "Hari Pernikahan",
  "Wedding Invitation": "Undangan Pernikahan",
  "Portraits of Us": "Potret Kami",
  "Our Footage": "Cuplikan Kami",
  "Rundown": "Susunan Acara",
  "Send a Gift": "Kirim Hadiah",
  "Copy Address": "Salin Alamat",
  "Account Number": "Nomor Rekening",
  "Account Name": "Nama Pemilik Rekening",
  "Account number copied": "Nomor rekening disalin",
  "Address copied": "Alamat disalin",
  "We also present the families who extend this invitation alongside us.": "Dengan hormat, kami turut mengundang keluarga besar yang telah mendampingi perjalanan kami.",
  "Together with the families who make this day possible.": "Bersama keluarga yang membuat hari ini terwujud.",
}

// Reverse of EXTRA_PLACEHOLDER_ID: Indonesian label -> English source. Used to
// keep an English placeholder in `en` mode and to detect Indonesian prose that
// has no English counterpart (those are dropped rather than shown mixed).
const EN_PLACEHOLDER_RE = /\b(the|your|our|and|with|for|you|we|will|welcome|dear|guest|love|story|wedding|gift|wishes|please|join|us|of|in|on|is|are|before|after|every|day|days|first|look|lights|come|up|there)\b/i
const ID_PLACEHOLDER_RE = /\b(dan|yang|dengan|untuk|kami|anda|nama|tanggal|acara|hadiah|ucapan|undangan|mempelai|tamu|kirim|tulis|salin|lihat|buka|simpan|kasih|doa|cerita|galeri|foto|hari|keluarga|besar)\b/i

const EXTRA_PLACEHOLDER_EN_FROM_ID = new Map(
  Object.entries(EXTRA_PLACEHOLDER_ID).map(([en, id]) => [id, en]),
)

function translateExtraLabelToEn(label: string): string {
  // Indonesian puts the head noun first ("Judul Galeri", "Bagian Ayat",
  // "Kartu Doa", "Sesi Rundown"); English puts it last ("Gallery Title",
  // "Verse Section", "Prayer Card", "Rundown Session").
  let out = label
  let suffix = ""
  const judul = out.match(/^Judul\s+(.*)$/i)
  if (judul) {
    out = judul[1]
    suffix = " Title"
  }
  const bagian = out.match(/^Bagian\s+(.*)$/i)
  if (bagian) out = `${bagian[1]} Section`
  const kartu = out.match(/^Kartu\s+(.*)$/i)
  if (kartu) out = `${kartu[1]} Card`
  const sesi = out.match(/^Sesi\s+(.*)$/i)
  if (sesi) out = `${sesi[1]} Session`
  const replacements: Array<[RegExp, string]> = [
    [/\bDoa & Ucapan\b/gi, "Prayers & Wishes"],
    [/\bAlamat Hadiah\b/gi, "Gift Address"],
    [/\bKirim Hadiah\b/gi, "Send Gift"],
    [/\bLive Streaming\b/gi, "Live Stream"],
    [/\bHitung Mundur\b/gi, "Countdown"],
    [/\bSimpan Tanggal\b/gi, "Save the Date"],
    [/\bSiaran Langsung\b/gi, "Live Stream"],
    [/\bTurut Mengundang\b/gi, "With the Blessing of"],
    [/\bSusunan Acara\b/gi, "Order of Events"],
    [/\bRangkaian Acara\b/gi, "Order of Events"],
    [/\bCerita Cinta\b/gi, "Love Story"],
    [/\bKisah Cinta\b/gi, "Love Story"],
    [/\bUcapan & Doa\b/gi, "Wishes & Prayers"],
    [/\bUcapan\b/gi, "Wishes"],
    [/\bDoa\b/gi, "Prayer"],
    [/\bHadiah\b/gi, "Gift"],
    [/\bGaleri\b/gi, "Gallery"],
    [/\bKutipan\b/gi, "Quote"],
    [/\bPenutup\b/gi, "Closing"],
    [/\bPembuka\b/gi, "Opening"],
    [/\bMempelai\b/gi, "Couple"],
    [/\bAcara\b/gi, "Event"],
    [/\bSampul\b/gi, "Cover"],
    [/\bKontak\b/gi, "Contact"],
    [/\bAlamat\b/gi, "Address"],
    [/\bRekening\b/gi, "Account"],
    [/\bTombol\b/gi, "Button"],
    [/\bKalender\b/gi, "Calendar"],
    [/\bPeta\b/gi, "Map"],
    [/\bLokasi\b/gi, "Location"],
    [/\bKirim\b/gi, "Send"],
    [/\bSalin\b/gi, "Copy"],
    [/\bBuka\b/gi, "Open"],
    [/\bTutup\b/gi, "Close"],
    [/\bJudul\b/gi, "Title"],
    [/\bLabel\b/gi, "Label"],
    [/\bPengantar\b/gi, "Intro"],
    [/\bDeskripsi\b/gi, "Description"],
    [/\bKeterangan\b/gi, "Caption"],
    [/\bSapaan\b/gi, "Greeting"],
    [/\bNotifikasi\b/gi, "Toast"],
    [/\bPesan\b/gi, "Message"],
    [/\bTamu\b/gi, "Guest"],
    [/\bWaktu\b/gi, "Time"],
    [/\bTempat\b/gi, "Place"],
    [/\bAyat\b/gi, "Verse"],
    [/\bTanggal\b/gi, "Date"],
    [/\bFoto\b/gi, "Photo"],
    [/\bVideo\b/gi, "Video"],
    [/\bMusik\b/gi, "Music"],
    [/\bLatar\b/gi, "Background"],
    [/\bWarna\b/gi, "Color"],
  ]
  for (const [re, rep] of replacements) out = out.replace(re, rep)
  if (suffix) out = `${out}${suffix}`
  out = out.replace(/\s+/g, " ").trim()
  return out
}

const EXAMPLE_PREFIX_RE = /^(?:Contoh\s*:|Example\s*:|e\.g\.)\s*/i

function isExampleHintText(text: string | null | undefined): boolean {
  return !!text && EXAMPLE_PREFIX_RE.test(text.trim())
}

function stripExamplePrefix(text: string | undefined): string | undefined {
  if (!text) return text
  const stripped = text.replace(EXAMPLE_PREFIX_RE, "").trim()
  return stripped || text
}

function localizeExtraField(field: TemplateExtraField, code: string, lang: "id" | "en"): TemplateExtraField {
  // Hint precedence: the copy the template actually prints (generated from its
  // source), then a hand-written per-template placeholder, then the shared
  // legacy placeholder. A default that only exists in the other language must
  // not leak into this one — better no hint than copy the guest will not see.
  const generated = EXTRA_DEFAULTS[code]?.[field.key]
  const example = EXTRA_EXAMPLE_HINTS[code]?.[field.key]
  const authoredHint = EXTRA_HINTS[code]?.[field.key]
  const override = lang === "en" ? field.placeholdersEn?.[code] : field.placeholders?.[code]
  // An empty string is "no hint", not an override.
  const explicit = override && override.trim() ? override : undefined
  const hasTemplateDefault = !!(generated || example)
  const legacyPlaceholder = hasTemplateDefault ? undefined : field.placeholder
  const base = {
    ...field,
    section: TEMPLATE_EXTRA_SECTION_OF[field.key] ?? field.section,
    order: TEMPLATE_EXTRA_ORDER_OF[field.key] ?? field.order,
  }
  if (lang !== "en") {
    const gloss = KEY_TO_GLOSS[field.key]
    // Track the source so an example hint never becomes rendered copy. The
    // legacy "Contoh:"/"e.g." marker is stripped if an old row still has one.
    const source =
      generated?.id != null
        ? { text: generated.id, example: false }
        : example?.id != null
          ? { text: example.id, example: true }
          : explicit != null
            ? { text: explicit, example: (!!authoredHint?.example && explicit === authoredHint.id) || isExampleHintText(explicit) }
            : legacyPlaceholder != null
              ? { text: legacyPlaceholder, example: isExampleHintText(legacyPlaceholder) }
              : gloss
                ? { text: I18N[gloss].id, example: false }
                : undefined
    const mapped = source?.text && EXTRA_PLACEHOLDER_ID[source.text] ? EXTRA_PLACEHOLDER_ID[source.text] : source?.text
    // No Indonesian default for this key (template ships a COPY object the
    // generator cannot read): hide an English-only hint rather than show the
    // couple copy the invitation will not print in their language.
    const hasIdDefault = !!(generated?.id || example?.id)
    if (mapped && !hasIdDefault && EN_PLACEHOLDER_RE.test(mapped) && !ID_PLACEHOLDER_RE.test(mapped)) {
      return { ...base, placeholder: undefined, example: false }
    }
    return { ...base, placeholder: stripExamplePrefix(mapped), example: source?.example ?? false }
  }
  let legacyEn: string | undefined
  if (legacyPlaceholder) {
    legacyEn =
      EXTRA_PLACEHOLDER_EN_FROM_ID.get(legacyPlaceholder) ??
      (EXTRA_PLACEHOLDER_ID[legacyPlaceholder] ? legacyPlaceholder : undefined)
  }
  const source =
    explicit != null
      ? { text: explicit, example: (!!authoredHint?.example && explicit === authoredHint.en) || isExampleHintText(explicit) }
      : generated?.en != null
        ? { text: generated.en, example: false }
        : example?.en != null
          ? { text: example.en, example: true }
          : field.placeholderEn != null
            ? { text: field.placeholderEn, example: isExampleHintText(field.placeholderEn) }
            : KEY_TO_GLOSS[field.key]
              ? { text: I18N[KEY_TO_GLOSS[field.key]].en, example: false }
              : legacyEn != null
                ? { text: legacyEn, example: isExampleHintText(legacyEn) }
                : undefined
  const enLabel = field.labelEn ?? EXTRA_LABEL_EN[field.key] ?? translateExtraLabelToEn(base.label)
  return {
    ...base,
    label: enLabel,
    placeholder: stripExamplePrefix(source?.text),
    example: source?.example ?? false,
  }
}

export function getTemplateExtraFields(templateCode: string | null | undefined, lang: "id" | "en" = "id"): TemplateExtraField[] {
  if (!templateCode) return []
  const raw = templateCode.toLowerCase()
  const code = EXTRA_ALIASES[raw] ?? raw
  const sectionOrder = new Map(TEMPLATE_EXTRA_SECTIONS.map((s, i) => [s.key, i]))
  return TEMPLATE_EXTRA_FIELDS
    .filter((field) => field.templates.includes(code))
    .map((field) => localizeExtraField(field, code, lang))
    .sort((a, b) => {
      const ai = sectionOrder.get(a.section ?? "") ?? Number.MAX_SAFE_INTEGER
      const bi = sectionOrder.get(b.section ?? "") ?? Number.MAX_SAFE_INTEGER
      if (ai !== bi) return ai - bi
      const ao = a.order ?? Number.MAX_SAFE_INTEGER
      const bo = b.order ?? Number.MAX_SAFE_INTEGER
      if (ao !== bo) return ao - bo
      return a.key.localeCompare(b.key)
    })
}

export interface TemplateExtraGroup {
  section: string
  label: string
  fields: TemplateExtraField[]
}

export function groupExtraFields(fields: TemplateExtraField[], lang: "id" | "en" = "id"): TemplateExtraGroup[] {
  const bySection = new Map<string, TemplateExtraField[]>()
  for (const f of fields) {
    const key = f.section ?? "lainnya"
    if (!bySection.has(key)) bySection.set(key, [])
    bySection.get(key)!.push(f)
  }
  const order = new Map(TEMPLATE_EXTRA_SECTIONS.map((s, i) => [s.key, i]))
  const groups: TemplateExtraGroup[] = []
  for (const [key, fs] of bySection) {
    const sec = TEMPLATE_EXTRA_SECTIONS.find((s) => s.key === key)
    const sorted = [...fs].sort((a, b) => {
      const ao = a.order ?? Number.MAX_SAFE_INTEGER
      const bo = b.order ?? Number.MAX_SAFE_INTEGER
      if (ao !== bo) return ao - bo
      return a.key.localeCompare(b.key)
    })
    const defaultLabel = sec?.label ?? key.toUpperCase()
    const label = lang === "en"
      ? (EXTRA_SECTION_LABEL_EN[key] ?? defaultLabel)
      : (EXTRA_SECTION_LABEL_ID[key] ?? defaultLabel)
    groups.push({ section: key, label, fields: sorted })
  }
  groups.sort((a, b) => (order.get(a.section) ?? 999) - (order.get(b.section) ?? 999))
  return groups
}

export function templateExtrasLabel(templateName: string | null | undefined, lang: "id" | "en" = "id"): string {
  const name = templateName?.trim()
  if (lang === "en") return name ? `${name.toUpperCase()} EXTRAS` : "TEMPLATE EXTRAS"
  return name ? `EKSTRA ${name.toUpperCase()}` : "EKSTRA TEMPLATE"
}

// Ceriavite kids templates: the "Doa untuk Ananda" card carries an Arabic ayah
// above the existing quote fields, plus a closing blessing line.
TEMPLATE_EXTRA_FIELDS.push(
  {
    key: "doa_arabic",
    label: "Doa (teks Arab)",
    multiline: true,
    rows: 2,
    section: "kutipan",
    order: 20,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "رَبِّ هَبْ لِي مِنَ الصَّالِحِينَ" },
  },
  {
    key: "doa_blessing",
    label: "Kalimat Penutup Doa",
    multiline: true,
    rows: 2,
    section: "kutipan",
    order: 21,
    templates: ["songket-marun"],
    placeholders: {
      "songket-marun":
        "Semoga ananda tumbuh menjadi anak yang saleh, berbakti kepada orang tua, dan menjadi kebanggaan keluarga.",
    },
  },
)

// Ubin Ottoman: the reference's own headings and micro-labels. Every visible
// string in the component reads one of these (or a profile column), so the
// couple and ops can retitle any block without a code change.
TEMPLATE_EXTRA_FIELDS.push(
  {
    key: "cover_syukur",
    label: "Kalimat Syukur di Sampul",
    section: "sampul",
    order: 40,
    templates: ["ubin-ottoman"],
    placeholders: { "ubin-ottoman": "dengan penuh rasa syukur" },
  },
  {
    key: "cover_guest_label",
    label: "Label Tamu di Sampul",
    section: "sampul",
    order: 41,
    templates: ["ubin-ottoman"],
    placeholders: { "ubin-ottoman": "kepada yang terhormat" },
  },
  {
    key: "basmalah",
    label: "Basmalah (teks Arab)",
    section: "pembuka",
    order: 9,
    multiline: true,
    rows: 2,
    templates: ["ubin-ottoman"],
    placeholders: { "ubin-ottoman": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
    placeholdersEn: { "ubin-ottoman": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
  },
  {
    key: "opening_salam",
    label: "Salam Pembuka",
    section: "pembuka",
    order: 20,
    multiline: true,
    rows: 2,
    templates: ["ubin-ottoman"],
    placeholders: { "ubin-ottoman": "Assalamu'alaikum wr. wb." },
  },
  {
    key: "mempelai_title",
    label: "Judul Bagian Ananda",
    section: "mempelai",
    order: 20,
    templates: ["ubin-ottoman", "majestic"],
    placeholders: {
      majestic: "Mempelai", "ubin-ottoman": "Sang Buah Hati" },
  },
  {
    key: "agenda_kicker",
    label: "Label Kecil Susunan Acara",
    section: "acara",
    order: 20,
    templates: ["ubin-ottoman"],
    placeholders: { "ubin-ottoman": "Susunan Acara" },
  },
  {
    key: "agenda_title",
    label: "Judul Susunan Acara",
    section: "acara",
    order: 21,
    templates: ["ubin-ottoman"],
    placeholders: { "ubin-ottoman": "Rangkaian Acara" },
  },
  {
    key: "calendar_button",
    label: "Teks Tombol Simpan Tanggal",
    section: "acara",
    order: 24,
    templates: ["ubin-ottoman", "majestic"],
    placeholders: {
      majestic: "Simpan Tanggal", "ubin-ottoman": "Simpan Tanggal" },
  },
  {
    key: "wishes_loading",
    label: "Teks Saat Memuat Ucapan",
    section: "wishes",
    order: 63,
    templates: ["ubin-ottoman"],
    placeholders: { "ubin-ottoman": "Memuat ucapan" },
  },
  {
    key: "copy_account_button",
    label: "Teks Tombol Salin Nomor",
    section: "gift",
    order: 62,
    templates: ["ubin-ottoman"],
    placeholders: { "ubin-ottoman": "Salin Nomor" },
  },
  {
    key: "closing_salam",
    label: "Salam Penutup",
    section: "closing",
    order: 66,
    multiline: true,
    rows: 2,
    templates: ["ubin-ottoman"],
    placeholders: { "ubin-ottoman": "Wassalamu'alaikum wr. wb." },
  },
)

// Lentera Zamrud: every heading the reference prints is editable. The component
// falls back to these values when a field is empty, so a couple who never opens
// the EKSTRA accordion still gets the reference copy.
TEMPLATE_EXTRA_FIELDS.push(
  {
    key: "cover_kicker",
    label: "Teks Script di Sampul",
    section: "sampul",
    order: 30,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Walimatul Khitan" },
  },
  {
    key: "open_button",
    label: "Teks Tombol Buka",
    section: "sampul",
    order: 31,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Buka Undangan" },
  },
  {
    key: "cover_guest_label",
    label: "Sapaan Tamu di Sampul",
    section: "sampul",
    order: 32,
    multiline: true,
    rows: 2,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Kepada Yth. Bapak/Ibu/Saudara/i" },
  },
  {
    key: "basmalah",
    label: "Basmalah (teks Arab)",
    section: "pembuka",
    order: 10,
    multiline: true,
    rows: 2,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
  },
  {
    key: "opening_salam",
    label: "Salam Pembuka",
    section: "pembuka",
    order: 11,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Assalamu'alaikum Warahmatullahi Wabarakatuh" },
  },
  {
    key: "countdown_intro",
    label: "Pengantar Hitung Mundur",
    section: "acara",
    order: 10,
    templates: ["lentera-zamrud", "majestic"],
    placeholders: {
      majestic: "Menuju hari bahagia kami", "lentera-zamrud": "Menuju Hari Bahagia" },
  },
  {
    key: "events_title",
    label: "Judul Waktu & Tempat",
    section: "acara",
    order: 11,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Waktu & Tempat" },
  },
  {
    key: "events_intro",
    label: "Kalimat Pengantar Acara",
    section: "acara",
    order: 12,
    multiline: true,
    rows: 2,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Insya Allah acara akan diselenggarakan pada:" },
  },
  {
    key: "maps_label",
    label: "Teks Tombol Lokasi",
    section: "acara",
    order: 13,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Lihat Lokasi" },
  },
  {
    key: "gallery_title",
    label: "Judul Galeri",
    section: "galeri",
    order: 10,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Galeri" },
  },
  {
    key: "gallery_intro",
    label: "Kalimat Pengantar Galeri",
    section: "galeri",
    order: 11,
    multiline: true,
    rows: 2,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Momen kecil yang ingin kami bagikan." },
  },
  {
    key: "wishes_title",
    label: "Judul Doa & Ucapan",
    section: "wishes",
    order: 10,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Doa & Ucapan" },
  },
  {
    key: "wishes_intro",
    label: "Kalimat Pengantar Ucapan",
    section: "wishes",
    order: 11,
    multiline: true,
    rows: 2,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Kirimkan doa dan harapan terbaik untuk putra kami." },
  },
  {
    key: "wishes_name_label",
    label: "Label Kolom Nama",
    section: "wishes",
    order: 12,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Nama Anda" },
  },
  {
    key: "wishes_name_placeholder",
    label: "Placeholder Nama",
    section: "wishes",
    order: 13,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Tulis nama Anda" },
  },
  {
    key: "wishes_message_label",
    label: "Label Kolom Ucapan",
    section: "wishes",
    order: 14,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Doa dan ucapan" },
  },
  {
    key: "wishes_message_placeholder",
    label: "Placeholder Ucapan",
    section: "wishes",
    order: 15,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Tulis doa dan ucapan" },
  },
  {
    key: "wishes_submit",
    label: "Teks Tombol Kirim Ucapan",
    section: "wishes",
    order: 16,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Kirim Ucapan" },
  },
  {
    key: "wishes_empty",
    label: "Teks Saat Belum Ada Ucapan",
    section: "wishes",
    order: 17,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Belum ada ucapan. Jadilah yang pertama." },
  },
  {
    key: "wishes_loading",
    label: "Teks Saat Memuat Ucapan",
    section: "wishes",
    order: 18,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Memuat ucapan" },
  },
  {
    key: "gift_intro_title",
    label: "Judul Tanda Kasih",
    section: "gift",
    order: 10,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Tanda Kasih" },
  },
  {
    key: "gift_intro_description",
    label: "Kalimat Pengantar Tanda Kasih",
    section: "gift",
    order: 11,
    multiline: true,
    rows: 3,
    templates: ["lentera-zamrud"],
    placeholders: {
      "lentera-zamrud":
        "Doa restu Bapak/Ibu/Saudara/i sudah lebih dari cukup bagi kami. Namun bila ingin memberikan tanda kasih, dapat melalui:",
    },
  },
  {
    key: "gift_transfer_note",
    label: "Kalimat di Atas Rekening",
    section: "gift",
    order: 12,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "transfer ke rekening di bawah ini:" },
  },
  {
    key: "copy_account_button",
    label: "Teks Tombol Salin Nomor",
    section: "gift",
    order: 13,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Salin Nomor" },
  },
  {
    key: "copy_address_button",
    label: "Teks Tombol Salin Alamat",
    section: "gift",
    order: 14,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Salin Alamat" },
  },
  {
    key: "gift_send_label",
    label: "Judul Kartu Kirim Hadiah",
    section: "gift",
    order: 15,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Kirim Hadiah" },
  },
  {
    key: "inviting_kicker",
    label: "Label Kecil Turut Mengundang",
    section: "inviting",
    order: 10,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Turut Mengundang" },
  },
  {
    key: "inviting_title",
    label: "Judul Turut Mengundang",
    section: "inviting",
    order: 11,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Keluarga & Kerabat" },
  },
  {
    key: "closing_kicker",
    label: "Label Kecil Penutup",
    section: "closing",
    order: 10,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Kami yang berbahagia" },
  },
  {
    key: "closing_family",
    label: "Nama Keluarga di Penutup",
    section: "closing",
    order: 11,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Keluarga Besar" },
  },
  {
    key: "closing_message",
    label: "Kalimat Penutup",
    section: "closing",
    order: 12,
    multiline: true,
    rows: 3,
    templates: ["lentera-zamrud"],
    placeholders: {
      "lentera-zamrud":
        "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu untuk putra kami.",
    },
  },
  {
    key: "closing_salam",
    label: "Salam Penutup",
    section: "closing",
    order: 13,
    templates: ["lentera-zamrud"],
    placeholders: { "lentera-zamrud": "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
  },
)

// Lentera Zamrud countdown CTA (added after review: the reference has no
// calendar link, the couple needs one).
TEMPLATE_EXTRA_FIELDS.push({
  key: "save_date_label",
  label: "Teks Tombol Simpan Tanggal",
  section: "acara",
  order: 14,
  templates: ["lentera-zamrud"],
  placeholders: { "lentera-zamrud": "Simpan Tanggal" },
})

// Songket Marun: every heading the reference prints, plus the countdown CTA.
// The component falls back to these values when a field is empty.
TEMPLATE_EXTRA_FIELDS.push(
  {
    key: "cover_kicker",
    label: "Teks Kecil di Sampul",
    section: "sampul",
    order: 20,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Kami Akan Menikah", "songket-marun": "Walimatul Khitan", "emerald-heirloom": "We Invite You to\\nThe Wedding of" },
  },
  {
    key: "open_button",
    label: "Teks Tombol Buka",
    section: "sampul",
    order: 21,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Buka Undangan", "songket-marun": "Buka Undangan", "emerald-heirloom": "Open Invitation" },
  },
  {
    key: "cover_guest_label",
    label: "Sapaan Tamu di Sampul",
    section: "sampul",
    order: 22,
    multiline: true,
    rows: 2,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Kepada Yth. Bapak/Ibu/Saudara/i", "songket-marun": "Kepada Yth. Bapak/Ibu/Saudara/i", "emerald-heirloom": "Dear," },
  },
  {
    key: "basmalah",
    label: "Basmalah (teks Arab)",
    section: "pembuka",
    order: 10,
    multiline: true,
    rows: 2,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
  },
  {
    key: "opening_salam",
    label: "Salam Pembuka",
    section: "pembuka",
    order: 11,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "Assalamu'alaikum Warahmatullahi Wabarakatuh" },
  },
  {
    key: "doa_title",
    label: "Judul Kartu Doa",
    section: "kutipan",
    order: 10,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "Doa untuk Ananda" },
  },
  {
    key: "save_date_kicker",
    label: "Label Kecil Save the Date",
    section: "acara",
    order: 20,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "Save the Date" },
  },
  {
    key: "save_date_title",
    label: "Judul Save the Date",
    section: "acara",
    order: 21,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "Hari Bahagia" },
  },
  {
    key: "save_date_label",
    label: "Teks Tombol Simpan Tanggal",
    section: "acara",
    order: 22,
    templates: ["songket-marun", "emerald-heirloom"],
    placeholders: { "songket-marun": "Simpan Tanggal", "emerald-heirloom": "Save The Date" },
  },
  {
    key: "events_kicker",
    label: "Label Kecil Acara",
    section: "acara",
    order: 23,
    templates: ["songket-marun", "emerald-heirloom"],
    placeholders: { "songket-marun": "Rangkaian Acara", "emerald-heirloom": "The Celebration" },
  },
  {
    key: "events_title",
    label: "Judul Acara",
    section: "acara",
    order: 24,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "The Wedding Day", "songket-marun": "Waktu & Tempat", "emerald-heirloom": "Event & Venue" },
  },
  {
    key: "events_intro",
    label: "Kalimat Pengantar Acara",
    section: "acara",
    order: 25,
    multiline: true,
    rows: 2,
    templates: ["songket-marun", "emerald-heirloom"],
    placeholders: { "songket-marun": "Insya Allah acara akan diselenggarakan pada:", "emerald-heirloom": "With due respect, we would like to inform you that for those who wish to attend, below are the details of the time and venue of the event." },
  },
  {
    key: "maps_label",
    label: "Teks Tombol Lokasi",
    section: "acara",
    order: 26,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Lihat Lokasi", "songket-marun": "Lihat Lokasi", "emerald-heirloom": "See Location" },
  },
  {
    key: "gallery_kicker",
    label: "Label Kecil Galeri",
    section: "galeri",
    order: 10,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "Galeri" },
  },
  {
    key: "gallery_title",
    label: "Judul Galeri",
    section: "galeri",
    order: 11,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Gallery of Us", "songket-marun": "Momen Bahagia", "emerald-heirloom": "Our Gallery" },
  },
  {
    key: "gallery_intro",
    label: "Kalimat Pengantar Galeri",
    section: "galeri",
    order: 12,
    multiline: true,
    rows: 2,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Sepenggal kenangan sebelum hari istimewa ini.", "songket-marun": "Sepenggal cerita ananda menjelang hari istimewanya.", "emerald-heirloom": "A few frames from the days that led us here." },
  },
  {
    key: "gift_kicker",
    label: "Label Kecil Tanda Kasih",
    section: "gift",
    order: 10,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "Amplop Digital" },
  },
  {
    key: "gift_intro_title",
    label: "Judul Tanda Kasih",
    section: "gift",
    order: 11,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "The Wedding Gift", "songket-marun": "Tanda Kasih", "emerald-heirloom": "E - Gift" },
  },
  {
    key: "gift_intro_description",
    label: "Kalimat Pengantar Tanda Kasih",
    section: "gift",
    order: 12,
    multiline: true,
    rows: 3,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Doa restu Bapak/Ibu/Saudara/i adalah hadiah terindah bagi kami. Bila berkenan memberikan tanda kasih, dapat melalui kanal berikut.",
      "songket-marun":
        "Doa restu Bapak/Ibu/Saudara/i adalah hadiah terindah bagi kami. Bila berkenan memberikan tanda kasih, dapat melalui tombol berikut.", "emerald-heirloom": "Ladies and gentlemen, you can give digital gifts to us via the form below." },
  },
  {
    key: "gift_send_label",
    label: "Judul Kartu Kirim Hadiah",
    section: "gift",
    order: 13,
    templates: ["songket-marun", "majestic"],
    placeholders: {
      majestic: "Kirim Hadiah", "songket-marun": "Kirim Hadiah" },
  },
  {
    key: "copy_account_button",
    label: "Teks Tombol Salin Nomor",
    section: "gift",
    order: 14,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Salin Nomor", "songket-marun": "Salin Nomor", "emerald-heirloom": "Copy account number" },
  },
  {
    key: "copy_address_button",
    label: "Teks Tombol Salin Alamat",
    section: "gift",
    order: 15,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Salin Alamat", "songket-marun": "Salin Alamat", "emerald-heirloom": "Copy address" },
  },
  {
    key: "wishes_kicker",
    label: "Label Kecil Ucapan",
    section: "wishes",
    order: 10,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "Doa & Ucapan" },
  },
  {
    key: "wishes_title",
    label: "Judul Ucapan",
    section: "wishes",
    order: 11,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Wishes", "songket-marun": "Titip Doa", "emerald-heirloom": "Wedding Wishes" },
  },
  {
    key: "wishes_intro",
    label: "Kalimat Pengantar Ucapan",
    section: "wishes",
    order: 12,
    multiline: true,
    rows: 2,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Sampaikan doa dan harapan terbaik untuk kami di hari istimewa ini.", "songket-marun": "Tuliskan doa dan harapan terbaik untuk ananda di hari istimewanya.", "emerald-heirloom": "Leave a wish, a prayer, or a memory for us to keep." },
  },
  {
    key: "wishes_name_label",
    label: "Label Kolom Nama",
    section: "wishes",
    order: 13,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Nama Anda", "songket-marun": "Nama Anda", "emerald-heirloom": "Name" },
  },
  {
    key: "wishes_name_placeholder",
    label: "Placeholder Nama",
    section: "wishes",
    order: 14,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Nama lengkap", "songket-marun": "Tulis nama Anda", "emerald-heirloom": "Your full name" },
  },
  {
    key: "wishes_message_label",
    label: "Label Kolom Ucapan",
    section: "wishes",
    order: 15,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Ucapan & doa", "songket-marun": "Doa dan ucapan", "emerald-heirloom": "Message" },
  },
  {
    key: "wishes_message_placeholder",
    label: "Placeholder Ucapan",
    section: "wishes",
    order: 16,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Tuliskan pesan Anda", "songket-marun": "Tulis doa dan ucapan", "emerald-heirloom": "Leave a wish for the couple" },
  },
  {
    key: "wishes_submit",
    label: "Teks Tombol Kirim Ucapan",
    section: "wishes",
    order: 17,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Kirim Ucapan", "songket-marun": "Kirim Ucapan", "emerald-heirloom": "Send Greeting" },
  },
  {
    key: "wishes_empty",
    label: "Teks Saat Belum Ada Ucapan",
    section: "wishes",
    order: 18,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Belum ada ucapan. Jadilah yang pertama.", "songket-marun": "Belum ada ucapan. Jadilah yang pertama.", "emerald-heirloom": "No wishes yet. Be the first." },
  },
  {
    key: "wishes_loading",
    label: "Teks Saat Memuat Ucapan",
    section: "wishes",
    order: 19,
    templates: ["songket-marun", "majestic"],
    placeholders: {
      majestic: "Memuat ucapan", "songket-marun": "Memuat ucapan" },
  },
  {
    key: "inviting_kicker",
    label: "Label Kecil Turut Mengundang",
    section: "inviting",
    order: 10,
    templates: ["songket-marun", "emerald-heirloom"],
    placeholders: { "songket-marun": "Turut Mengundang", "emerald-heirloom": "With Honor" },
  },
  {
    key: "inviting_title",
    label: "Judul Turut Mengundang",
    section: "inviting",
    order: 11,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Keluarga & Kerabat", "songket-marun": "Keluarga & Kerabat", "emerald-heirloom": "Turut Mengundang" },
  },
  {
    key: "closing_thanks",
    label: "Ucapan Terima Kasih",
    section: "closing",
    order: 10,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "Terima Kasih" },
  },
  {
    key: "closing_message",
    label: "Kalimat Penutup",
    section: "closing",
    order: 11,
    multiline: true,
    rows: 3,
    templates: ["songket-marun", "majestic", "emerald-heirloom"],
    placeholders: {
      majestic: "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
      "songket-marun":
        "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu untuk putra kami.", "emerald-heirloom": "Thank you for being part of our story." },
  },
  {
    key: "closing_salam",
    label: "Salam Penutup",
    section: "closing",
    order: 12,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "Wassalamu'alaikum Warahmatullahi Wabarakatuh" },
  },
  {
    key: "closing_kicker",
    label: "Label Kecil Penutup",
    section: "closing",
    order: 13,
    templates: ["songket-marun", "emerald-heirloom"],
    placeholders: { "songket-marun": "Kami yang berbahagia", "emerald-heirloom": "Thank You" },
  },
  {
    key: "closing_family",
    label: "Nama Keluarga di Penutup",
    section: "closing",
    order: 14,
    templates: ["songket-marun"],
    placeholders: { "songket-marun": "Keluarga Besar" },
  },

)

// Ceriavite shared copy: the ananda section label, the countdown unit labels
// and the "copied" toasts are visible strings in all three kids designs. The
// kicker/parent labels are example-only hints (see EXTRA_EXAMPLE_HINTS) so the
// component keeps resolving "Putra"/"Putri" from subject_gender.
TEMPLATE_EXTRA_FIELDS.push(
  {
    key: "ananda_kicker",
    label: "Label Bagian Ananda",
    labelEn: "Ananda Section Label",
    section: "mempelai",
    order: 10,
    templates: ["ubin-ottoman", "lentera-zamrud", "songket-marun"],
  },
  {
    key: "countdown_days",
    label: "Label Hitung Mundur — Hari",
    labelEn: "Countdown Label — Days",
    section: "acara",
    order: 71,
    templates: ["ubin-ottoman", "lentera-zamrud", "songket-marun"],
    placeholder: "Hari",
    placeholderEn: "Days",
  },
  {
    key: "countdown_hours",
    label: "Label Hitung Mundur — Jam",
    labelEn: "Countdown Label — Hours",
    section: "acara",
    order: 72,
    templates: ["ubin-ottoman", "lentera-zamrud", "songket-marun"],
    placeholder: "Jam",
    placeholderEn: "Hours",
  },
  {
    key: "countdown_minutes",
    label: "Label Hitung Mundur — Menit",
    labelEn: "Countdown Label — Minutes",
    section: "acara",
    order: 73,
    templates: ["ubin-ottoman", "lentera-zamrud", "songket-marun"],
    placeholder: "Menit",
    placeholderEn: "Minutes",
  },
  {
    key: "countdown_seconds",
    label: "Label Hitung Mundur — Detik",
    labelEn: "Countdown Label — Seconds",
    section: "acara",
    order: 74,
    templates: ["ubin-ottoman", "lentera-zamrud", "songket-marun"],
    placeholder: "Detik",
    placeholderEn: "Seconds",
  },
  {
    key: "copy_account_toast",
    label: "Notifikasi Salin Rekening",
    labelEn: "Copy Account Toast",
    section: "gift",
    order: 64,
    templates: ["ubin-ottoman", "lentera-zamrud", "songket-marun"],
    placeholder: "Nomor rekening disalin",
    placeholderEn: "Account number copied",
  },
  {
    key: "copy_address_toast",
    label: "Notifikasi Salin Alamat",
    labelEn: "Copy Address Toast",
    section: "gift",
    order: 65,
    templates: ["ubin-ottoman", "lentera-zamrud", "songket-marun"],
    placeholder: "Alamat disalin",
    placeholderEn: "Address copied",
  },
)

// Olan — the classical split-screen invitation. English sample copy (the
// reference's own language) so the editor hints match the rendered defaults.
TEMPLATE_EXTRA_FIELDS.push(
  { key: "cover_kicker", label: "Label Kecil Sampul", section: "sampul", order: 10, templates: ["olan"], placeholders: { olan: "Wedding Invitation" } },
  { key: "cover_guest_label", label: "Sapaan Tamu", section: "sampul", order: 11, templates: ["olan"], placeholders: { olan: "Dear" } },
  { key: "open_button", label: "Teks Tombol Buka", section: "sampul", order: 12, templates: ["olan"], placeholders: { olan: "Open Invitation" } },
  { key: "gallery_title", label: "Judul Galeri", section: "galeri", order: 10, templates: ["olan"], placeholders: { olan: "Portraits of Us" } },
  { key: "gallery_intro", label: "Pengantar Galeri", section: "galeri", order: 20, multiline: true, rows: 2, templates: ["olan"], placeholders: { olan: "" } },
  { key: "video_title", label: "Judul Video", section: "video", order: 20, templates: ["olan"], placeholders: { olan: "Our Footage" } },
  { key: "video_caption", label: "Keterangan Video", section: "video", order: 30, templates: ["olan"], placeholders: { olan: "Our Romantic Engaged" } },
  { key: "countdown_title", label: "Judul Hitung Mundur", section: "acara", order: 10, templates: ["olan"], placeholders: { olan: "Countdown" } },
  { key: "countdown_days", label: "Label Hari", section: "acara", order: 11, templates: ["olan"], placeholders: { olan: "Days" } },
  { key: "countdown_hours", label: "Label Jam", section: "acara", order: 12, templates: ["olan"], placeholders: { olan: "Hours" } },
  { key: "countdown_minutes", label: "Label Menit", section: "acara", order: 13, templates: ["olan"], placeholders: { olan: "Minutes" } },
  { key: "countdown_seconds", label: "Label Detik", section: "acara", order: 14, templates: ["olan"], placeholders: { olan: "Seconds" } },
  { key: "calendar_button", label: "Teks Tombol Kalender", section: "acara", order: 15, templates: ["olan"], placeholders: { olan: "Add to Calendar" } },
  { key: "agenda_title", label: "Judul Acara", section: "acara", order: 20, templates: ["olan"], placeholders: { olan: "Wedding Day" } },
  { key: "events_intro", label: "Kalimat Pengantar Acara", section: "acara", order: 30, multiline: true, rows: 3, templates: ["olan"], placeholders: { olan: "With the blessing and mercy of Allah SWT, we cordially invite you to the wedding of" } },
  { key: "maps_label", label: "Teks Tautan Peta", section: "acara", order: 40, templates: ["olan"], placeholders: { olan: "View Maps" } },
  { key: "inviting_title", label: "Judul Turut Mengundang", section: "inviting", order: 10, templates: ["olan"], placeholders: { olan: "With Honor" } },
  { key: "inviting_intro", label: "Pengantar Turut Mengundang", section: "inviting", order: 20, multiline: true, rows: 2, templates: ["olan"], placeholders: { olan: "We also present the families who extend this invitation alongside us." } },
  { key: "rundown_title", label: "Judul Rundown", section: "rundown", order: 10, templates: ["olan"], placeholders: { olan: "Rundown" } },
  { key: "love_story_title", label: "Judul Cerita Cinta", section: "cerita", order: 10, templates: ["olan"], placeholders: { olan: "Our Story" } },
  { key: "gift_intro_title", label: "Judul Hadiah", section: "gift", order: 10, templates: ["olan"], placeholders: { olan: "Wedding Gift" } },
  { key: "gift_intro_description", label: "Pengantar Hadiah", section: "gift", order: 20, multiline: true, rows: 3, templates: ["olan"], placeholders: { olan: "Your blessing and your presence at our wedding are enough for us." } },
  { key: "gift_account_label", label: "Label Nomor Rekening", section: "gift", order: 30, templates: ["olan"], placeholders: { olan: "Account Number" } },
  { key: "gift_name_label", label: "Label Nama Pemilik Rekening", section: "gift", order: 40, templates: ["olan"], placeholders: { olan: "Account Name" } },
  { key: "gift_address_title", label: "Judul Kirim Hadiah", section: "gift", order: 50, templates: ["olan"], placeholders: { olan: "Send a Gift" } },
  { key: "copy_address_button", label: "Teks Tombol Salin Alamat", section: "gift", order: 60, templates: ["olan"], placeholders: { olan: "Copy Address" } },
  { key: "copy_account_toast", label: "Notifikasi Salin Rekening", section: "gift", order: 70, templates: ["olan"], placeholders: { olan: "Account number copied" } },
  { key: "copy_address_toast", label: "Notifikasi Salin Alamat", section: "gift", order: 80, templates: ["olan"], placeholders: { olan: "Address copied" } },
  { key: "dresscode_title", label: "Judul Dress Code", section: "dresscode", order: 10, templates: ["olan"], placeholders: { olan: "Dress Code" } },
  { key: "dresscode_intro", label: "Pengantar Dress Code", section: "dresscode", order: 20, multiline: true, rows: 2, templates: ["olan"], placeholders: { olan: "Elegant attire in warm earth tones — please reserve white for the couple." } },
  { key: "wishes_title", label: "Judul Ucapan", section: "wishes", order: 10, templates: ["olan"], placeholders: { olan: "Wedding Wish" } },
  { key: "wishes_intro", label: "Pengantar Ucapan", section: "wishes", order: 20, multiline: true, rows: 2, templates: ["olan"], placeholders: { olan: "" } },
  { key: "wishes_name_label", label: "Label Nama Pengirim", section: "wishes", order: 30, templates: ["olan"], placeholders: { olan: "Name" } },
  { key: "wishes_name_placeholder", label: "Placeholder Nama", section: "wishes", order: 40, templates: ["olan"], placeholders: { olan: "Your name" } },
  { key: "wishes_message_label", label: "Label Pesan", section: "wishes", order: 50, templates: ["olan"], placeholders: { olan: "Message" } },
  { key: "wishes_message_placeholder", label: "Placeholder Pesan", section: "wishes", order: 60, templates: ["olan"], placeholders: { olan: "Give your wish..." } },
  { key: "wishes_submit", label: "Teks Tombol Kirim", section: "wishes", order: 70, templates: ["olan"], placeholders: { olan: "Send" } },
  { key: "wishes_empty", label: "Teks Ucapan Kosong", section: "wishes", order: 80, templates: ["olan"], placeholders: { olan: "Be the first to leave a wish." } },
  { key: "wishes_more", label: "Teks Muat Ucapan Lain", section: "wishes", order: 90, templates: ["olan"], placeholders: { olan: "Show more comments" } },
  { key: "wishes_loading", label: "Teks Memuat", section: "wishes", order: 100, templates: ["olan"], placeholders: { olan: "Loading" } },
  { key: "closing_title", label: "Judul Penutup", section: "closing", order: 10, templates: ["olan"], placeholders: { olan: "Thank You" } },
  { key: "closing_message", label: "Pesan Penutup", section: "closing", order: 20, multiline: true, rows: 4, templates: ["olan"], placeholders: { olan: "From the bottom of our hearts we thank you for being part of our big day." } },
)

// Swan Garden — the painted-garden invitation. English sample copy matching the
// component's defaults, so editor hints never contradict the rendered page.
TEMPLATE_EXTRA_FIELDS.push(
  { key: "cover_kicker", label: "Label Kecil Sampul", section: "sampul", order: 10, templates: ["swan-garden"], placeholders: { "swan-garden": "Wedding Invitation" } },
  { key: "open_button", label: "Teks Tombol Buka", section: "sampul", order: 12, templates: ["swan-garden"], placeholders: { "swan-garden": "Open Invitation" } },
  { key: "mempelai_title", label: "Judul Mempelai", section: "mempelai", order: 10, templates: ["swan-garden"], placeholders: { "swan-garden": "The Wedding Of" } },
  { key: "mempelai_intro", label: "Kalimat Pengantar Mempelai", section: "mempelai", order: 20, multiline: true, rows: 2, templates: ["swan-garden"], placeholders: { "swan-garden": "We cordially invite you to celebrate our wedding" } },
  { key: "story_title", label: "Judul Cerita Cinta", section: "cerita", order: 10, templates: ["swan-garden", "dark-split-rail"], placeholders: { "swan-garden": "Our Story" } },
  { key: "countdown_title", label: "Judul Hitung Mundur", section: "acara", order: 10, templates: ["swan-garden"], placeholders: { "swan-garden": "Save the Date" } },
  { key: "save_date_label", label: "Teks Tombol Kalender", section: "acara", order: 20, templates: ["swan-garden"], placeholders: { "swan-garden": "Add to Calendar" } },
  { key: "events_title", label: "Judul Acara", section: "acara", order: 30, templates: ["swan-garden"], placeholders: { "swan-garden": "The Wedding Day" } },
  { key: "maps_label", label: "Teks Tombol Peta", section: "acara", order: 40, templates: ["swan-garden"], placeholders: { "swan-garden": "View Maps" } },
  { key: "dresscode_title", label: "Judul Dress Code", section: "dresscode", order: 10, templates: ["swan-garden"], placeholders: { "swan-garden": "Dresscode" } },
  { key: "dresscode_note", label: "Catatan Dress Code", section: "dresscode", order: 20, multiline: true, rows: 2, templates: ["swan-garden"], placeholders: { "swan-garden": "We kindly ask that guests please attend wearing our wedding colors." } },
  { key: "inviting_title", label: "Judul Turut Mengundang", section: "inviting", order: 10, templates: ["swan-garden"], placeholders: { "swan-garden": "With Honor" } },
  { key: "inviting_intro", label: "Pengantar Turut Mengundang", section: "inviting", order: 20, multiline: true, rows: 2, templates: ["swan-garden"], placeholders: { "swan-garden": "Together with the families who make this day possible." } },
  { key: "rundown_title", label: "Judul Rundown", section: "rundown", order: 10, templates: ["swan-garden"], placeholders: { "swan-garden": "Rundown" } },
  { key: "rundown_event_title", label: "Judul Sesi Rundown", section: "rundown", order: 20, templates: ["swan-garden"], placeholders: { "swan-garden": "Reception" } },
  { key: "gallery_title", label: "Judul Galeri", section: "galeri", order: 10, templates: ["swan-garden"], placeholders: { "swan-garden": "Portraits of Us" } },
  { key: "video_title", label: "Judul Video", section: "video", order: 10, templates: ["swan-garden"], placeholders: { "swan-garden": "Our Footage" } },
  { key: "video_intro", label: "Pengantar Video", section: "video", order: 20, multiline: true, rows: 2, templates: ["swan-garden"], placeholders: { "swan-garden": "A short film from the days before the wedding." } },
  { key: "video_caption", label: "Keterangan Video", section: "video", order: 30, templates: ["swan-garden"], placeholders: { "swan-garden": "The Pre-Wedding" } },
  { key: "gift_title", label: "Judul Hadiah", section: "gift", order: 10, templates: ["swan-garden"], placeholders: { "swan-garden": "Wedding Gift" } },
  { key: "gift_intro", label: "Pengantar Hadiah", section: "gift", order: 20, multiline: true, rows: 3, templates: ["swan-garden"], placeholders: { "swan-garden": "Your blessing and coming to our wedding are enough for us." } },
  { key: "gift_address_title", label: "Judul Alamat Hadiah", section: "gift", order: 30, templates: ["swan-garden"], placeholders: { "swan-garden": "Send a Gift" } },
  { key: "copy_label", label: "Teks Tombol Salin", section: "gift", order: 40, templates: ["swan-garden"], placeholders: { "swan-garden": "Copy" } },
  { key: "copied_label", label: "Teks Setelah Disalin", section: "gift", order: 50, templates: ["swan-garden"], placeholders: { "swan-garden": "Copied" } },
  { key: "wishes_title", label: "Judul Ucapan", section: "wishes", order: 10, templates: ["swan-garden"], placeholders: { "swan-garden": "Wedding Wish" } },
  { key: "wishes_intro", label: "Pengantar Ucapan", section: "wishes", order: 20, multiline: true, rows: 2, templates: ["swan-garden"], placeholders: { "swan-garden": "Leave a wish or a prayer for us to keep." } },
  { key: "wishes_name_placeholder", label: "Placeholder Nama", section: "wishes", order: 30, templates: ["swan-garden"], placeholders: { "swan-garden": "Name" } },
  { key: "wishes_message_placeholder", label: "Placeholder Ucapan", section: "wishes", order: 40, templates: ["swan-garden"], placeholders: { "swan-garden": "Give your wish" } },
  { key: "wishes_submit", label: "Teks Tombol Kirim", section: "wishes", order: 50, templates: ["swan-garden"], placeholders: { "swan-garden": "Send" } },
  { key: "wishes_empty", label: "Teks Ucapan Kosong", section: "wishes", order: 70, templates: ["swan-garden"], placeholders: { "swan-garden": "Be the first to send a wish." } },
  { key: "closing_title", label: "Judul Penutup", section: "closing", order: 10, templates: ["swan-garden"], placeholders: { "swan-garden": "Thank You" } },
  { key: "closing_message", label: "Pesan Penutup", section: "closing", order: 20, multiline: true, rows: 4, templates: ["swan-garden"], placeholders: { "swan-garden": "From the bottom of our hearts we just want to thank you for being part of our big day." } },
)

// Noir — the black poster invitation. Hints follow the language of the couple:
// the ID hint is what the component renders in Bahasa, the EN hint what it
// renders in English, so an empty field never surprises the editor.
TEMPLATE_EXTRA_FIELDS.push(
  { key: "cover_kicker", label: "Label Kecil Sampul", labelEn: "Cover Kicker", section: "sampul", order: 10, templates: ["noir", "ayyara"], placeholders: { noir: "Undangan Pernikahan", ayyara: "Undangan Pernikahan" }, placeholdersEn: { noir: "Wedding Invitation", ayyara: "Wedding Invitation" } },
  { key: "cover_guest_label", label: "Sapaan Tamu", labelEn: "Guest Greeting", section: "sampul", order: 11, templates: ["noir", "ayyara"], placeholders: { noir: "Kepada Bapak/Ibu/Saudara/i", ayyara: "Kepada Bapak/Ibu/Saudara/i" }, placeholdersEn: { noir: "Dear", ayyara: "Dear" } },
  { key: "open_button", label: "Teks Tombol Buka", labelEn: "Open Button", section: "sampul", order: 12, templates: ["noir", "ayyara"], placeholders: { noir: "Buka Undangan", ayyara: "Buka Undangan" }, placeholdersEn: { noir: "Open Invitation", ayyara: "Open Invitation" } },
  { key: "groom_label", label: "Label Mempelai Pria", labelEn: "Groom Label", section: "mempelai", order: 5, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Mempelai Pria" }, placeholdersEn: { "dark-split-rail": "The Groom" } },
  { key: "bride_label", label: "Label Mempelai Wanita", labelEn: "Bride Label", section: "mempelai", order: 6, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Mempelai Wanita" }, placeholdersEn: { "dark-split-rail": "The Bride" } },
  { key: "mempelai_title", label: "Judul Mempelai", labelEn: "Couple Heading", section: "mempelai", order: 10, templates: ["noir", "ayyara"], placeholders: { noir: "The Couple", ayyara: "The Wedding Of" }, placeholdersEn: { noir: "The Couple", ayyara: "The Wedding Of" } },
  { key: "agenda_title", label: "Judul Acara", labelEn: "Event Heading", section: "acara", order: 20, templates: ["noir", "ayyara"], placeholders: { noir: "Rangkaian Acara", ayyara: "Wedding Day" }, placeholdersEn: { noir: "The Celebration", ayyara: "Wedding Day" } },
  { key: "events_intro", label: "Kalimat Pengantar Acara", labelEn: "Event Intro", section: "acara", order: 30, multiline: true, rows: 3, templates: ["noir", "ayyara"], placeholders: { noir: "Dengan restu keluarga, kami mengundang Anda untuk merayakan awal perjalanan hidup kami bersama.", ayyara: "Dengan restu keluarga, kami mengundang Anda untuk merayakan awal perjalanan hidup kami bersama." }, placeholdersEn: { noir: "With the blessing of our families, we invite you to celebrate the beginning of our life together.", ayyara: "With the blessing of our families, we invite you to celebrate the beginning of our life together." } },
  { key: "maps_label", label: "Teks Tautan Peta", labelEn: "Maps Link", section: "acara", order: 40, templates: ["noir", "ayyara"], placeholders: { noir: "Lihat Lokasi", ayyara: "Lihat Lokasi" }, placeholdersEn: { noir: "View Maps", ayyara: "View Maps" } },
  { key: "countdown_days", label: "Label Hari", labelEn: "Days Label", section: "acara", order: 11, templates: ["noir", "ayyara"], placeholders: { noir: "Hari", ayyara: "Hari" }, placeholdersEn: { noir: "Days", ayyara: "Days" } },
  { key: "countdown_hours", label: "Label Jam", labelEn: "Hours Label", section: "acara", order: 12, templates: ["noir", "ayyara"], placeholders: { noir: "Jam", ayyara: "Jam" }, placeholdersEn: { noir: "Hours", ayyara: "Hours" } },
  { key: "countdown_minutes", label: "Label Menit", labelEn: "Minutes Label", section: "acara", order: 13, templates: ["noir", "ayyara"], placeholders: { noir: "Menit", ayyara: "Menit" }, placeholdersEn: { noir: "Minutes", ayyara: "Minutes" } },
  { key: "countdown_seconds", label: "Label Detik", labelEn: "Seconds Label", section: "acara", order: 14, templates: ["noir", "ayyara"], placeholders: { noir: "Detik", ayyara: "Detik" }, placeholdersEn: { noir: "Seconds", ayyara: "Seconds" } },
  { key: "calendar_button", label: "Teks Tombol Kalender", labelEn: "Calendar Button", section: "acara", order: 15, templates: ["noir", "ayyara"], placeholders: { noir: "Simpan ke Kalender", ayyara: "Simpan ke Kalender" }, placeholdersEn: { noir: "Add to Calendar", ayyara: "Add to Calendar" } },
  { key: "love_story_title", label: "Judul Cerita Cinta", labelEn: "Story Heading", section: "cerita", order: 10, templates: ["noir", "ayyara"], placeholders: { noir: "Perjalanan Cinta", ayyara: "Our Love Story" }, placeholdersEn: { noir: "Our Story", ayyara: "Our Love Story" } },
  { key: "rundown_title", label: "Judul Rundown", labelEn: "Rundown Heading", section: "rundown", order: 10, templates: ["noir", "ayyara"], placeholders: { noir: "Rundown", ayyara: "Rundown" }, placeholdersEn: { noir: "Rundown", ayyara: "Rundown" } },
  { key: "gallery_title", label: "Judul Galeri", labelEn: "Gallery Heading", section: "galeri", order: 10, templates: ["noir", "ayyara"], placeholders: { noir: "Momen Kami", ayyara: "Our Gallery" }, placeholdersEn: { noir: "Moments", ayyara: "Our Gallery" } },
  { key: "gallery_intro", label: "Pengantar Galeri", labelEn: "Gallery Intro", section: "galeri", order: 20, multiline: true, rows: 2, templates: ["noir", "ayyara"], placeholders: { noir: "Sekilas momen kebersamaan kami.", ayyara: "Sekilas momen kebersamaan kami." }, placeholdersEn: { noir: "A glimpse of our moments together.", ayyara: "A glimpse of our moments together." } },
  { key: "video_title", label: "Judul Video", labelEn: "Video Heading", section: "video", order: 10, templates: ["noir", "ayyara"], placeholders: { noir: "Film Kami", ayyara: "Our Footage" }, placeholdersEn: { noir: "Our Film", ayyara: "Our Footage" } },
  { key: "video_caption", label: "Keterangan Video", labelEn: "Video Caption", section: "video", order: 20, templates: ["noir", "ayyara"], placeholders: { noir: "Momen menjelang hari bahagia kami.", ayyara: "" }, placeholdersEn: { noir: "The days before our big day.", ayyara: "" } },
  { key: "gift_section_title", label: "Judul Section Hadiah", labelEn: "Gift Section Heading", section: "gift", order: 5, templates: ["noir", "ayyara"], placeholders: { noir: "Tanda Kasih", ayyara: "Tanda Kasih" }, placeholdersEn: { noir: "Wedding Gift", ayyara: "Wedding Gift" } },
  { key: "gift_intro_title", label: "Judul Hadiah", labelEn: "Gift Heading", section: "gift", order: 10, templates: ["noir", "ayyara"], placeholders: { noir: "Tanda Kasih", ayyara: "Tanda Kasih" }, placeholdersEn: { noir: "Wedding Gift", ayyara: "Wedding Gift" } },
  { key: "gift_intro_description", label: "Pengantar Hadiah", labelEn: "Gift Intro", section: "gift", order: 20, multiline: true, rows: 3, templates: ["noir", "ayyara"], placeholders: { noir: "Kehadiran dan doa Anda adalah hadiah terbesar bagi kami. Bila Anda ingin memberi tanda kasih, kami menyiapkan amplop digital di bawah ini.", ayyara: "Your presence and prayers are the greatest gift. If you wish to send a token of love, our digital envelope is below." }, placeholdersEn: { noir: "Your presence and your prayers are the greatest gift. If you wish to send a token of love, we have prepared a digital envelope below.", ayyara: "Your presence and prayers are the greatest gift. If you wish to send a token of love, our digital envelope is below." } },
  { key: "copy_account_button", label: "Teks Tombol Salin Rekening", labelEn: "Copy Number Button", section: "gift", order: 30, templates: ["noir", "ayyara"], placeholders: { noir: "Salin Nomor", ayyara: "Salin Nomor" }, placeholdersEn: { noir: "Copy Number", ayyara: "Copy Number" } },
  { key: "gift_address_title", label: "Judul Kirim Hadiah", labelEn: "Gift Address Heading", section: "gift", order: 40, templates: ["noir", "ayyara"], placeholders: { noir: "Kirim Hadiah", ayyara: "Kirim Hadiah" }, placeholdersEn: { noir: "Send a Gift", ayyara: "Send a Gift" } },
  { key: "copy_address_button", label: "Teks Tombol Salin Alamat", labelEn: "Copy Address Button", section: "gift", order: 50, templates: ["noir", "ayyara"], placeholders: { noir: "Salin Alamat", ayyara: "Salin Alamat" }, placeholdersEn: { noir: "Copy Address", ayyara: "Copy Address" } },
  { key: "copy_account_toast", label: "Notifikasi Salin Rekening", labelEn: "Copy Number Toast", section: "gift", order: 60, templates: ["noir", "ayyara"], placeholders: { noir: "Nomor rekening tersalin", ayyara: "Nomor rekening tersalin" }, placeholdersEn: { noir: "Account number copied", ayyara: "Account number copied" } },
  { key: "copy_address_toast", label: "Notifikasi Salin Alamat", labelEn: "Copy Address Toast", section: "gift", order: 70, templates: ["noir", "ayyara"], placeholders: { noir: "Alamat tersalin", ayyara: "Alamat tersalin" }, placeholdersEn: { noir: "Address copied", ayyara: "Address copied" } },
  { key: "dresscode_title", label: "Judul Dress Code", labelEn: "Dress Code Heading", section: "dresscode", order: 10, templates: ["noir", "ayyara"], placeholders: { noir: "Tema Busana", ayyara: "Tema Busana" }, placeholdersEn: { noir: "Dress Code", ayyara: "Dress Code" } },
  { key: "dresscode_intro", label: "Pengantar Dress Code", labelEn: "Dress Code Intro", section: "dresscode", order: 20, multiline: true, rows: 2, templates: ["noir", "ayyara"], placeholders: { noir: "Busana formal dalam nuansa netral hangat — mohon sisakan warna putih untuk kedua mempelai.", ayyara: "Formal in deep tones — please leave white for the couple." }, placeholdersEn: { noir: "Black tie in warm neutrals — please leave white for the couple.", ayyara: "Formal in deep tones — please leave white for the couple." } },
  { key: "wishes_title", label: "Judul Ucapan", labelEn: "Wishes Heading", section: "wishes", order: 10, templates: ["noir", "ayyara"], placeholders: { noir: "Ucapan & Doa", ayyara: "Wedding Wish" }, placeholdersEn: { noir: "Wishes & Prayers", ayyara: "Wedding Wish" } },
  { key: "wishes_intro", label: "Pengantar Ucapan", labelEn: "Wishes Intro", section: "wishes", order: 20, multiline: true, rows: 2, templates: ["noir", "ayyara"], placeholders: { noir: "Tinggalkan ucapan atau doa untuk kami simpan.", ayyara: "Tinggalkan ucapan atau doa untuk kami simpan." }, placeholdersEn: { noir: "Leave a wish or a prayer for us to keep.", ayyara: "Leave a wish or a prayer for us to keep." } },
  { key: "wishes_name_label", label: "Label Nama Pengirim", labelEn: "Name Label", section: "wishes", order: 30, templates: ["noir", "ayyara"], placeholders: { noir: "Nama", ayyara: "Nama" }, placeholdersEn: { noir: "Name", ayyara: "Name" } },
  { key: "wishes_name_placeholder", label: "Placeholder Nama", labelEn: "Name Placeholder", section: "wishes", order: 40, templates: ["noir", "ayyara"], placeholders: { noir: "Nama Anda", ayyara: "Nama Anda" }, placeholdersEn: { noir: "Your name", ayyara: "Your name" } },
  { key: "wishes_message_label", label: "Label Pesan", labelEn: "Message Label", section: "wishes", order: 50, templates: ["noir", "ayyara"], placeholders: { noir: "Pesan", ayyara: "Pesan" }, placeholdersEn: { noir: "Message", ayyara: "Message" } },
  { key: "wishes_message_placeholder", label: "Placeholder Pesan", labelEn: "Message Placeholder", section: "wishes", order: 60, templates: ["noir", "ayyara"], placeholders: { noir: "Tulis ucapan Anda...", ayyara: "Tulis ucapan Anda..." }, placeholdersEn: { noir: "Write your wish...", ayyara: "Write your wish..." } },
  { key: "wishes_submit", label: "Teks Tombol Kirim", labelEn: "Submit Button", section: "wishes", order: 70, templates: ["noir", "ayyara"], placeholders: { noir: "Kirim Ucapan", ayyara: "Kirim Ucapan" }, placeholdersEn: { noir: "Send", ayyara: "Send" } },
  { key: "wishes_empty", label: "Teks Ucapan Kosong", labelEn: "Empty Wishes", section: "wishes", order: 80, templates: ["noir", "ayyara"], placeholders: { noir: "Belum ada ucapan. Jadilah yang pertama.", ayyara: "Belum ada ucapan. Jadilah yang pertama." }, placeholdersEn: { noir: "Be the first to leave a wish.", ayyara: "Be the first to leave a wish." } },
  { key: "wishes_more", label: "Teks Muat Ucapan Lain", labelEn: "Load More", section: "wishes", order: 90, templates: ["noir", "ayyara"], placeholders: { noir: "Tampilkan ucapan lainnya", ayyara: "Show More Comments" }, placeholdersEn: { noir: "Show more wishes", ayyara: "Show More Comments" } },
  { key: "wishes_loading", label: "Teks Memuat", labelEn: "Loading", section: "wishes", order: 100, templates: ["noir", "ayyara"], placeholders: { noir: "Memuat ucapan…", ayyara: "Loading" }, placeholdersEn: { noir: "Loading wishes", ayyara: "Loading" } },
  { key: "inviting_title", label: "Judul Turut Mengundang", labelEn: "Inviting Heading", section: "inviting", order: 10, templates: ["noir", "ayyara"], placeholders: { noir: "Turut Mengundang", ayyara: "With Honour" }, placeholdersEn: { noir: "With Honor", ayyara: "With Honour" } },
  { key: "inviting_intro", label: "Pengantar Turut Mengundang", labelEn: "Inviting Intro", section: "inviting", order: 20, multiline: true, rows: 2, templates: ["noir", "ayyara"], placeholders: { noir: "Kami turut menghadirkan keluarga yang menyertai undangan ini.", ayyara: "Kami turut menghadirkan keluarga yang menyertai undangan ini." }, placeholdersEn: { noir: "We also present the families who extend this invitation alongside us.", ayyara: "We also present the families who extend this invitation alongside us." } },
  { key: "closing_title", label: "Judul Penutup", labelEn: "Closing Heading", section: "closing", order: 10, templates: ["noir"], placeholders: { noir: "Terima Kasih" }, placeholdersEn: { noir: "Thank You" } },
  { key: "closing_message", label: "Pesan Penutup", labelEn: "Closing Message", section: "closing", order: 20, multiline: true, rows: 4, templates: ["noir"], placeholders: { noir: "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada kami." }, placeholdersEn: { noir: "It is a joy and an honour for us if you would join us to offer your blessings." } },
)

// Dark Split Rail — copy the split-rail sections print when a slot is empty.
// Registered here (not in the shared table) so labels and hints match exactly
// what this template renders in both languages; `audit:extras` ties every key
// below to a `tc.<key>` read in the component.
TEMPLATE_EXTRA_FIELDS.push(
  { key: "cover_guest_label", label: "Sapaan Tamu", labelEn: "Guest Greeting", section: "sampul", order: 11, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Kepada Yth." }, placeholdersEn: { "dark-split-rail": "Dear," } },
  { key: "open_button", label: "Teks Tombol Buka", labelEn: "Open Button", section: "sampul", order: 12, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Buka Undangan" }, placeholdersEn: { "dark-split-rail": "Open Invitation" } },
  { key: "gift_button", label: "Teks Tombol Hadiah", labelEn: "Gift Button", section: "gift", order: 25, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Klik Disini" }, placeholdersEn: { "dark-split-rail": "Click Here" } },
  { key: "gift_transfer_note", label: "Kalimat di Atas Rekening", labelEn: "Gift Popup Intro", section: "gift", order: 30, multiline: true, rows: 2, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Tanpa mengurangi rasa hormat, bagi Anda yang ingin memberikan tanda kasih untuk kami, dapat melalui:" }, placeholdersEn: { "dark-split-rail": "If you wish to send a gift, you may do so through:" } },
  { key: "gift_address_title", label: "Judul Kirim Hadiah", labelEn: "Gift Address Heading", section: "gift", order: 40, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Kirim Hadiah" }, placeholdersEn: { "dark-split-rail": "Send Gift" } },
  { key: "copy_account_button", label: "Teks Tombol Salin Rekening", labelEn: "Copy Account Button", section: "gift", order: 50, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Salin Rekening" }, placeholdersEn: { "dark-split-rail": "Copy Account" } },
  { key: "copy_address_button", label: "Teks Tombol Salin Alamat", labelEn: "Copy Address Button", section: "gift", order: 60, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Salin Alamat" }, placeholdersEn: { "dark-split-rail": "Copy Address" } },
  { key: "gift_popup_thanks", label: "Ucapan Terima Kasih Popup Hadiah", labelEn: "Gift Popup Thanks", section: "gift", order: 70, multiline: true, rows: 2, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Terima kasih atas doa restu & tanda kasih Anda." }, placeholdersEn: { "dark-split-rail": "Thank you for your prayers and gifts." } },
  { key: "wishes_name_label", label: "Label Nama Pengirim", labelEn: "Name Label", section: "wishes", order: 30, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Nama" }, placeholdersEn: { "dark-split-rail": "Name" } },
  { key: "wishes_name_placeholder", label: "Placeholder Nama", labelEn: "Name Placeholder", section: "wishes", order: 40, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Nama Anda" }, placeholdersEn: { "dark-split-rail": "Your name" } },
  { key: "wishes_message_label", label: "Label Pesan", labelEn: "Message Label", section: "wishes", order: 50, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Ucapan & Doa" }, placeholdersEn: { "dark-split-rail": "Wishes & Prayers" } },
  { key: "wishes_message_placeholder", label: "Placeholder Pesan", labelEn: "Message Placeholder", section: "wishes", order: 60, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Tulis Ucapan" }, placeholdersEn: { "dark-split-rail": "Write a Wish" } },
  { key: "wishes_submit", label: "Teks Tombol Kirim", labelEn: "Submit Button", section: "wishes", order: 70, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Kirim Ucapan" }, placeholdersEn: { "dark-split-rail": "Send Wishes" } },
  { key: "wishes_empty", label: "Teks Ucapan Kosong", labelEn: "Empty Wishes", section: "wishes", order: 80, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Belum ada doa & ucapan. Jadilah yang pertama!" }, placeholdersEn: { "dark-split-rail": "No wishes yet. Be the first!" } },
  { key: "wishes_loading", label: "Teks Memuat", labelEn: "Loading", section: "wishes", order: 100, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Memuat doa & ucapan…" }, placeholdersEn: { "dark-split-rail": "Loading wishes & prayers…" } },
  { key: "gallery_count_label", label: "Label Hitungan Foto Galeri", labelEn: "Gallery Count Label", section: "galeri", order: 30, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Kenangan" }, placeholdersEn: { "dark-split-rail": "Memories" } },
  { key: "closing_title", label: "Judul Penutup", labelEn: "Closing Heading", section: "closing", order: 10, templates: ["dark-split-rail"], placeholders: { "dark-split-rail": "Terima Kasih" }, placeholdersEn: { "dark-split-rail": "Thank You" } },
)

// Mandailing Memories — the Mandailing adat invitation (merah bulang & gading).
// Every `tc.<key>` the component reads is registered here with its bilingual
// default, and every field is read by the component (audit:extras).
TEMPLATE_EXTRA_FIELDS.push(
  { key: "cover_kicker", label: "Label Kecil Sampul", labelEn: "Cover Kicker", section: "sampul", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Undangan Pernikahan" }, placeholdersEn: { "adat-mandailing": "The Wedding Of" } },
  { key: "cover_guest_label", label: "Sapaan Tamu", labelEn: "Guest Greeting", section: "sampul", order: 11, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Kepada Yth:" }, placeholdersEn: { "adat-mandailing": "Dear," } },
  { key: "open_button", label: "Teks Tombol Buka", labelEn: "Open Button", section: "sampul", order: 12, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Buka Undangan" }, placeholdersEn: { "adat-mandailing": "Open Invitation" } },
  { key: "mempelai_title", label: "Judul Mempelai", labelEn: "Couple Heading", section: "mempelai", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Mempelai Berbahagia" }, placeholdersEn: { "adat-mandailing": "Our Beloved Couple" } },
  { key: "mempelai_intro", label: "Pengantar Mempelai", labelEn: "Couple Intro", section: "mempelai", order: 20, multiline: true, rows: 3, templates: ["adat-mandailing"] },
  { key: "countdown_kicker", label: "Teks Kecil Hitung Mundur", labelEn: "Countdown Kicker", section: "acara", order: 5, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Simpan Tanggalnya" }, placeholdersEn: { "adat-mandailing": "Save the Date" } },
  { key: "countdown_title", label: "Judul Hitung Mundur", labelEn: "Countdown Heading", section: "acara", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Menuju Hari Bahagia" }, placeholdersEn: { "adat-mandailing": "Until the Big Day" } },
  { key: "countdown_days", label: "Label Hari", labelEn: "Days Label", section: "acara", order: 11, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Hari" }, placeholdersEn: { "adat-mandailing": "Days" } },
  { key: "countdown_hours", label: "Label Jam", labelEn: "Hours Label", section: "acara", order: 12, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Jam" }, placeholdersEn: { "adat-mandailing": "Hours" } },
  { key: "countdown_minutes", label: "Label Menit", labelEn: "Minutes Label", section: "acara", order: 13, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Menit" }, placeholdersEn: { "adat-mandailing": "Minutes" } },
  { key: "countdown_seconds", label: "Label Detik", labelEn: "Seconds Label", section: "acara", order: 14, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Detik" }, placeholdersEn: { "adat-mandailing": "Seconds" } },
  { key: "save_date_label", label: "Teks Tombol Kalender", labelEn: "Calendar Button", section: "acara", order: 15, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Simpan ke Kalender" }, placeholdersEn: { "adat-mandailing": "Add to Calendar" } },
  { key: "save_date_note", label: "Keterangan Hitung Mundur", labelEn: "Countdown Note", section: "acara", order: 16, multiline: true, rows: 2, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Merupakan kehormatan bagi kami apabila Bapak/Ibu berkenan hadir." }, placeholdersEn: { "adat-mandailing": "It is an honour for us if you can be present on our special day." } },
  { key: "events_title", label: "Judul Acara", labelEn: "Event Heading", section: "acara", order: 20, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Rangkaian Acara" }, placeholdersEn: { "adat-mandailing": "The Celebration" } },
  { key: "maps_label", label: "Teks Tautan Peta", labelEn: "Maps Link", section: "acara", order: 40, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Lihat Lokasi" }, placeholdersEn: { "adat-mandailing": "View Location" } },
  { key: "love_story_title", label: "Judul Cerita Cinta", labelEn: "Story Heading", section: "cerita", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Cerita Kami" }, placeholdersEn: { "adat-mandailing": "Our Story" } },
  { key: "rundown_title", label: "Judul Rundown", labelEn: "Rundown Heading", section: "rundown", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Rundown Acara" }, placeholdersEn: { "adat-mandailing": "Order of Events" } },
  { key: "gallery_title", label: "Judul Galeri", labelEn: "Gallery Heading", section: "galeri", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Lembar Kenangan" }, placeholdersEn: { "adat-mandailing": "Gallery of Memories" } },
  { key: "gallery_intro", label: "Pengantar Galeri", labelEn: "Gallery Intro", section: "galeri", order: 20, multiline: true, rows: 2, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "potret kecil dari hari-hari kami" }, placeholdersEn: { "adat-mandailing": "little portraits of our days" } },
  { key: "video_title", label: "Judul Video", labelEn: "Video Heading", section: "video", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Video Kami" }, placeholdersEn: { "adat-mandailing": "Our Footage" } },
  { key: "video_intro", label: "Pengantar Video", labelEn: "Video Intro", section: "video", order: 20, multiline: true, rows: 2, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Film singkat dari hari-hari menjelang hari bahagia kami." }, placeholdersEn: { "adat-mandailing": "A little film from the days before our wedding." } },
  { key: "gift_intro_title", label: "Judul Hadiah", labelEn: "Gift Heading", section: "gift", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Tanda Kasih" }, placeholdersEn: { "adat-mandailing": "Wedding Gift" } },
  { key: "gift_intro_description", label: "Pengantar Hadiah", labelEn: "Gift Intro", section: "gift", order: 20, multiline: true, rows: 3, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Doa dan kehadiran Bapak/Ibu sudah lebih dari cukup bagi kami. Bila berkenan memberi tanda kasih, kami sediakan pilihan berikut." }, placeholdersEn: { "adat-mandailing": "Your prayers and presence are more than enough for us. Should you wish to send a token of love, here are the details." } },
  { key: "gift_address_title", label: "Judul Kirim Hadiah", labelEn: "Gift Address Heading", section: "gift", order: 30, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Kirim Hadiah" }, placeholdersEn: { "adat-mandailing": "Send a Gift" } },
  { key: "copy_account_button", label: "Teks Tombol Salin Rekening", labelEn: "Copy Account Button", section: "gift", order: 40, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Salin" }, placeholdersEn: { "adat-mandailing": "Copy" } },
  { key: "copy_address_button", label: "Teks Tombol Salin Alamat", labelEn: "Copy Address Button", section: "gift", order: 45, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Salin Alamat" }, placeholdersEn: { "adat-mandailing": "Copy Address" } },
  { key: "gift_note", label: "Catatan Hadiah", labelEn: "Gift Note", section: "gift", order: 50, multiline: true, rows: 2, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Mohon konfirmasi setelah mengirim agar kami dapat mengucapkan terima kasih." }, placeholdersEn: { "adat-mandailing": "Please let us know after sending, so we can thank you." } },
  { key: "dresscode_title", label: "Judul Busana", labelEn: "Dress Code Heading", section: "dresscode", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Busana Acara" }, placeholdersEn: { "adat-mandailing": "Dress Code" } },
  { key: "dresscode_intro", label: "Pengantar Busana", labelEn: "Dress Code Intro", section: "dresscode", order: 20, multiline: true, rows: 2, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Kami akan senang bila Bapak/Ibu berkenan mengenakan busana bernuansa merah, emas, atau gading." }, placeholdersEn: { "adat-mandailing": "We would be delighted if you dressed in shades of red, gold or ivory." } },
  { key: "wishes_title", label: "Judul Ucapan", labelEn: "Wishes Heading", section: "wishes", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Ucapan & Doa" }, placeholdersEn: { "adat-mandailing": "Wishes & Prayers" } },
  { key: "wishes_intro", label: "Pengantar Ucapan", labelEn: "Wishes Intro", section: "wishes", order: 20, multiline: true, rows: 2, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Tinggalkan pesan untuk kami. Setiap doa yang Bapak/Ibu tuliskan akan kami baca." }, placeholdersEn: { "adat-mandailing": "Leave a message for us. Every prayer you write will be read with gratitude." } },
  { key: "wishes_name_label", label: "Label Nama Pengirim", labelEn: "Name Label", section: "wishes", order: 30, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Nama" }, placeholdersEn: { "adat-mandailing": "Name" } },
  { key: "wishes_name_placeholder", label: "Placeholder Nama", labelEn: "Name Placeholder", section: "wishes", order: 40, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Nama Anda" }, placeholdersEn: { "adat-mandailing": "Your name" } },
  { key: "wishes_message_label", label: "Label Pesan", labelEn: "Message Label", section: "wishes", order: 50, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Ucapan & Doa" }, placeholdersEn: { "adat-mandailing": "Your Message" } },
  { key: "wishes_message_placeholder", label: "Placeholder Pesan", labelEn: "Message Placeholder", section: "wishes", order: 60, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Tulis ucapan Anda..." }, placeholdersEn: { "adat-mandailing": "Write your wish..." } },
  { key: "wishes_submit", label: "Teks Tombol Kirim", labelEn: "Submit Button", section: "wishes", order: 70, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Kirim Ucapan" }, placeholdersEn: { "adat-mandailing": "Send Wishes" } },
  { key: "wishes_empty", label: "Teks Ucapan Kosong", labelEn: "Empty Wishes", section: "wishes", order: 80, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Belum ada ucapan. Jadilah yang pertama." }, placeholdersEn: { "adat-mandailing": "No wishes yet. Be the first." } },
  { key: "wishes_prev", label: "Teks Halaman Sebelumnya", labelEn: "Previous Page Label", section: "wishes", order: 90, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Sebelumnya" }, placeholdersEn: { "adat-mandailing": "Previous" } },
  { key: "wishes_next", label: "Teks Halaman Berikutnya", labelEn: "Next Page Label", section: "wishes", order: 100, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Berikutnya" }, placeholdersEn: { "adat-mandailing": "Next" } },
  { key: "wishes_loading", label: "Teks Memuat Ucapan", labelEn: "Loading Wishes", section: "wishes", order: 110, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Memuat ucapan…" }, placeholdersEn: { "adat-mandailing": "Loading wishes…" } },
  { key: "inviting_title", label: "Judul Turut Mengundang", labelEn: "Inviting Heading", section: "inviting", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Keluarga Kami" }, placeholdersEn: { "adat-mandailing": "Our Family" } },
  { key: "closing_title", label: "Judul Penutup", labelEn: "Closing Heading", section: "closing", order: 10, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Terima Kasih" }, placeholdersEn: { "adat-mandailing": "Thank You" } },
  { key: "closing_message", label: "Pesan Penutup", labelEn: "Closing Message", section: "closing", order: 20, multiline: true, rows: 4, templates: ["adat-mandailing"], placeholders: { "adat-mandailing": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami sekeluarga mengucapkan terima kasih yang sebesar-besarnya." }, placeholdersEn: { "adat-mandailing": "For the presence and blessing of family and friends, we thank you most sincerely." } },
)

// Moonlight Sapphire — the navy starry-night invitation (Prata + Quicksand).
// Every tc key read by the component is registered here with its bilingual
// default, and every field is read (audit:extras).
TEMPLATE_EXTRA_FIELDS.push(
  { key: "cover_kicker", label: "Label Kecil Sampul", labelEn: "Cover Kicker", section: "sampul", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Menuju Hari Bahagia" }, placeholdersEn: { "moonlight-sapphire": "Toward Our Happy Day" } },
  { key: "cover_guest_label", label: "Sapaan Tamu", labelEn: "Guest Greeting", section: "sampul", order: 11, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Kepada Yth." }, placeholdersEn: { "moonlight-sapphire": "Dear," } },
  { key: "open_button", label: "Teks Tombol Buka", labelEn: "Open Button", section: "sampul", order: 12, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Buka Undangan" }, placeholdersEn: { "moonlight-sapphire": "Open Invitation" } },
  { key: "opening_video_kicker", label: "Label Video Pembuka", labelEn: "Opening Video Kicker", section: "pembuka", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Film Pembuka" }, placeholdersEn: { "moonlight-sapphire": "Opening Film" } },
  { key: "opening_video_title", label: "Judul Video Pembuka", labelEn: "Opening Video Heading", section: "pembuka", order: 11, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Sepenggal Cerita" }, placeholdersEn: { "moonlight-sapphire": "A Glimpse of Us" } },
  { key: "welcome_invite", label: "Label Kecil Sambutan", labelEn: "Welcome Kicker", section: "pembuka", order: 20, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Pernikahan Kami" }, placeholdersEn: { "moonlight-sapphire": "Our Wedding" } },
  { key: "opening_kicker", label: "Label Kalimat Pembuka", labelEn: "Opening Kicker", section: "pembuka", order: 30, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Kalimat Pembuka" }, placeholdersEn: { "moonlight-sapphire": "A Word of Welcome" } },
  { key: "mempelai_title", label: "Judul Mempelai", labelEn: "Couple Heading", section: "mempelai", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Mempelai Berbahagia" }, placeholdersEn: { "moonlight-sapphire": "Our Beloved Couple" } },
  { key: "mempelai_intro", label: "Pengantar Mempelai", labelEn: "Couple Intro", section: "mempelai", order: 20, multiline: true, rows: 3, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Dengan memohon rahmat Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberi restu pada hari bahagia kami." }, placeholdersEn: { "moonlight-sapphire": "By the grace of God, we cordially invite you to celebrate and bless our wedding day." } },
  { key: "story_kicker", label: "Label Kecil Cerita Cinta", labelEn: "Story Kicker", section: "cerita", order: 5, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Dari dua meja berseberangan" }, placeholdersEn: { "moonlight-sapphire": "From Two Tables Apart" } },
  { key: "love_story_title", label: "Judul Cerita Cinta", labelEn: "Story Heading", section: "cerita", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Perjalanan Kami" }, placeholdersEn: { "moonlight-sapphire": "Our Journey" } },
  { key: "events_kicker", label: "Label Kecil Acara", labelEn: "Events Kicker", section: "acara", order: 5, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Tempat Kami Merayakan" }, placeholdersEn: { "moonlight-sapphire": "Where We Celebrate" } },
  { key: "events_title", label: "Judul Acara", labelEn: "Events Heading", section: "acara", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Rangkaian Acara" }, placeholdersEn: { "moonlight-sapphire": "The Celebration" } },
  { key: "maps_label", label: "Teks Tautan Peta", labelEn: "Maps Link", section: "acara", order: 15, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Lihat Lokasi" }, placeholdersEn: { "moonlight-sapphire": "View Location" } },
  { key: "countdown_kicker", label: "Label Kecil Hitung Mundur", labelEn: "Countdown Kicker", section: "acara", order: 20, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Simpan Tanggalnya" }, placeholdersEn: { "moonlight-sapphire": "Save the Date" } },
  { key: "countdown_title", label: "Judul Hitung Mundur", labelEn: "Countdown Heading", section: "acara", order: 21, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Menuju Hari Bahagia" }, placeholdersEn: { "moonlight-sapphire": "Counting Down" } },
  { key: "countdown_days", label: "Label Hari", labelEn: "Days Label", section: "acara", order: 22, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Hari" }, placeholdersEn: { "moonlight-sapphire": "Days" } },
  { key: "countdown_hours", label: "Label Jam", labelEn: "Hours Label", section: "acara", order: 23, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Jam" }, placeholdersEn: { "moonlight-sapphire": "Hours" } },
  { key: "countdown_minutes", label: "Label Menit", labelEn: "Minutes Label", section: "acara", order: 24, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Menit" }, placeholdersEn: { "moonlight-sapphire": "Minutes" } },
  { key: "countdown_seconds", label: "Label Detik", labelEn: "Seconds Label", section: "acara", order: 25, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Detik" }, placeholdersEn: { "moonlight-sapphire": "Seconds" } },
  { key: "save_date_label", label: "Teks Tombol Kalender", labelEn: "Calendar Button", section: "acara", order: 26, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Simpan ke Kalender" }, placeholdersEn: { "moonlight-sapphire": "Add to Calendar" } },
  { key: "save_date_note", label: "Catatan Hitung Mundur", labelEn: "Countdown Note", section: "acara", order: 27, multiline: true, rows: 2, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Merupakan kehormatan bagi kami apabila Bapak/Ibu berkenan hadir." }, placeholdersEn: { "moonlight-sapphire": "It is an honour for us if you can be present on our special day." } },
  { key: "rundown_kicker", label: "Label Kecil Rundown", labelEn: "Rundown Kicker", section: "rundown", order: 5, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Alur Hari Bahagia" }, placeholdersEn: { "moonlight-sapphire": "The Day's Flow" } },
  { key: "rundown_title", label: "Judul Rundown", labelEn: "Rundown Heading", section: "rundown", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Susunan Acara" }, placeholdersEn: { "moonlight-sapphire": "Order of Events" } },
  { key: "rundown_intro", label: "Pengantar Rundown", labelEn: "Rundown Intro", section: "rundown", order: 20, multiline: true, rows: 2, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Berikut susunan acara di hari bahagia kami." }, placeholdersEn: { "moonlight-sapphire": "Here is the order of our celebration." } },
  { key: "gallery_kicker", label: "Label Kecil Galeri", labelEn: "Gallery Kicker", section: "galeri", order: 5, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Sepenggal cerita kami" }, placeholdersEn: { "moonlight-sapphire": "A glimpse of our story" } },
  { key: "gallery_title", label: "Judul Galeri", labelEn: "Gallery Heading", section: "galeri", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Galeri Kenangan" }, placeholdersEn: { "moonlight-sapphire": "Gallery of Memories" } },
  { key: "video_title", label: "Judul Video", labelEn: "Video Heading", section: "video", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Siaran Langsung" }, placeholdersEn: { "moonlight-sapphire": "Our Film" } },
  { key: "video_intro", label: "Pengantar Video", labelEn: "Video Intro", section: "video", order: 20, multiline: true, rows: 2, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Momen menjelang hari bahagia kami." }, placeholdersEn: { "moonlight-sapphire": "A glimpse of the days before our big day." } },
  { key: "video_cta", label: "Teks Tombol Video", labelEn: "Video Button", section: "video", order: 30, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Tonton Siaran" }, placeholdersEn: { "moonlight-sapphire": "Watch the Film" } },
  { key: "gift_intro_title", label: "Judul Hadiah", labelEn: "Gift Heading", section: "gift", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Tanda Kasih" }, placeholdersEn: { "moonlight-sapphire": "Wedding Gift" } },
  { key: "gift_intro_description", label: "Pengantar Hadiah", labelEn: "Gift Intro", section: "gift", order: 20, multiline: true, rows: 3, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Doa dan kehadiran Bapak/Ibu sudah lebih dari cukup bagi kami. Bila berkenan memberi tanda kasih, kami sediakan pilihan berikut." }, placeholdersEn: { "moonlight-sapphire": "Your prayers and presence are more than enough for us. Should you wish to send a token of love, here are the details." } },
  { key: "gift_address_title", label: "Judul Kirim Hadiah", labelEn: "Gift Address Heading", section: "gift", order: 30, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Kirim Hadiah" }, placeholdersEn: { "moonlight-sapphire": "Send a Gift" } },
  { key: "copy_account_button", label: "Teks Tombol Salin Rekening", labelEn: "Copy Account Button", section: "gift", order: 40, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Salin Nomor" }, placeholdersEn: { "moonlight-sapphire": "Copy Number" } },
  { key: "copy_address_button", label: "Teks Tombol Salin Alamat", labelEn: "Copy Address Button", section: "gift", order: 50, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Salin Alamat" }, placeholdersEn: { "moonlight-sapphire": "Copy Address" } },
  { key: "gift_note", label: "Catatan Hadiah", labelEn: "Gift Note", section: "gift", order: 60, multiline: true, rows: 2, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Mohon konfirmasi setelah mengirim agar kami dapat mengucapkan terima kasih." }, placeholdersEn: { "moonlight-sapphire": "Please let us know after sending, so we can thank you." } },
  { key: "dresscode_title", label: "Judul Busana", labelEn: "Dress Code Heading", section: "dresscode", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Busana Acara" }, placeholdersEn: { "moonlight-sapphire": "Dress Code" } },
  { key: "dresscode_intro", label: "Pengantar Busana", labelEn: "Dress Code Intro", section: "dresscode", order: 20, multiline: true, rows: 2, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Kami akan berbahagia bila Bapak/Ibu berkenan mengenakan busana dengan nuansa biru malam, biru porselen, pasir, atau putih gading." }, placeholdersEn: { "moonlight-sapphire": "We would be delighted if you dressed in shades of navy, porcelain blue, sand, or ivory." } },
  { key: "wishes_title", label: "Judul Ucapan", labelEn: "Wishes Heading", section: "wishes", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "RSVP & Ucapan" }, placeholdersEn: { "moonlight-sapphire": "RSVP & Wishes" } },
  { key: "wishes_intro", label: "Pengantar Ucapan", labelEn: "Wishes Intro", section: "wishes", order: 20, multiline: true, rows: 2, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Tinggalkan pesan untuk kami. Setiap doa yang Bapak/Ibu tuliskan akan kami baca." }, placeholdersEn: { "moonlight-sapphire": "Leave a message for us. Every prayer you write will be read with gratitude." } },
  { key: "wishes_name_label", label: "Label Nama Pengirim", labelEn: "Name Label", section: "wishes", order: 30, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Nama" }, placeholdersEn: { "moonlight-sapphire": "Name" } },
  { key: "wishes_name_placeholder", label: "Placeholder Nama", labelEn: "Name Placeholder", section: "wishes", order: 31, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Nama" }, placeholdersEn: { "moonlight-sapphire": "Name" } },
  { key: "wishes_whatsapp_placeholder", label: "Placeholder WhatsApp", labelEn: "WhatsApp Placeholder", section: "wishes", order: 32, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Nomor WhatsApp (opsional)" }, placeholdersEn: { "moonlight-sapphire": "WhatsApp number (optional)" } },
  { key: "wishes_attending", label: "Teks Hadir", labelEn: "Attending Label", section: "wishes", order: 33, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Hadir" }, placeholdersEn: { "moonlight-sapphire": "Attending" } },
  { key: "wishes_not_attending", label: "Teks Tidak Hadir", labelEn: "Not Attending Label", section: "wishes", order: 34, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Tidak Hadir" }, placeholdersEn: { "moonlight-sapphire": "Not Attending" } },
  { key: "wishes_guest_count", label: "Label Jumlah Tamu", labelEn: "Guest Count Label", section: "wishes", order: 35, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Jumlah tamu" }, placeholdersEn: { "moonlight-sapphire": "Number of guests" } },
  { key: "wishes_decrease_guests", label: "Label Kurangi Tamu", labelEn: "Decrease Guests Label", section: "wishes", order: 36, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Kurangi jumlah tamu" }, placeholdersEn: { "moonlight-sapphire": "Decrease guest count" } },
  { key: "wishes_increase_guests", label: "Label Tambah Tamu", labelEn: "Increase Guests Label", section: "wishes", order: 37, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Tambah jumlah tamu" }, placeholdersEn: { "moonlight-sapphire": "Increase guest count" } },
  { key: "wishes_message_label", label: "Label Pesan Ucapan", labelEn: "Message Label", section: "wishes", order: 40, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Ucapan & Doa" }, placeholdersEn: { "moonlight-sapphire": "Wishes & Prayers" } },
  { key: "wishes_message_placeholder", label: "Placeholder Pesan Ucapan", labelEn: "Message Placeholder", section: "wishes", order: 41, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Ucapan & doa" }, placeholdersEn: { "moonlight-sapphire": "Wishes & prayers" } },
  { key: "wishes_submit", label: "Teks Tombol Kirim Ucapan", labelEn: "Wishes Submit", section: "wishes", order: 42, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Kirim" }, placeholdersEn: { "moonlight-sapphire": "Send" } },
  { key: "wishes_empty", label: "Teks Ucapan Kosong", labelEn: "Empty Wishes", section: "wishes", order: 43, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Belum ada ucapan. Jadilah yang pertama." }, placeholdersEn: { "moonlight-sapphire": "No wishes yet. Be the first." } },
  { key: "wishes_loading", label: "Teks Memuat Ucapan", labelEn: "Loading Wishes", section: "wishes", order: 44, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Memuat ucapan..." }, placeholdersEn: { "moonlight-sapphire": "Loading wishes..." } },
  { key: "wishes_prev", label: "Teks Halaman Sebelumnya", labelEn: "Previous Page Label", section: "wishes", order: 45, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Sebelumnya" }, placeholdersEn: { "moonlight-sapphire": "Previous" } },
  { key: "wishes_next", label: "Teks Halaman Berikutnya", labelEn: "Next Page Label", section: "wishes", order: 46, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Berikutnya" }, placeholdersEn: { "moonlight-sapphire": "Next" } },
  { key: "inviting_title", label: "Judul Turut Mengundang", labelEn: "Inviting Heading", section: "inviting", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Keluarga Kami" }, placeholdersEn: { "moonlight-sapphire": "Our Family" } },
  { key: "closing_kicker", label: "Sapaan Penutup", labelEn: "Closing Kicker", section: "closing", order: 10, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Terima Kasih" }, placeholdersEn: { "moonlight-sapphire": "Thank You" } },
  { key: "closing_message", label: "Pesan Penutup", labelEn: "Closing Message", section: "closing", order: 20, multiline: true, rows: 4, templates: ["moonlight-sapphire"], placeholders: { "moonlight-sapphire": "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami sekeluarga mengucapkan terima kasih yang sebesar-besarnya." }, placeholdersEn: { "moonlight-sapphire": "For the presence and blessing of family and friends, we thank you most sincerely." } },
)

// Pink Velvet — every guest-facing text is reachable from EKSTRA (bilingual).
TEMPLATE_EXTRA_FIELDS.push(
  { key: "cover_kicker", label: "Label Kecil Sampul", labelEn: "Cover Kicker", section: "sampul", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Pernikahan Kami" }, placeholdersEn: { "pink-velvet": "The Wedding of" } },
  { key: "cover_guest_label", label: "Sapaan Tamu", labelEn: "Guest Greeting", section: "sampul", order: 11, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Kepada Yth." }, placeholdersEn: { "pink-velvet": "Dear," } },
  { key: "open_button", label: "Teks Tombol Buka", labelEn: "Open Button", section: "sampul", order: 12, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Buka Undangan" }, placeholdersEn: { "pink-velvet": "Open Invitation" } },
  { key: "opening_video_kicker", label: "Label Video Pembuka", labelEn: "Opening Video Kicker", section: "pembuka", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Film Pembuka" }, placeholdersEn: { "pink-velvet": "Opening Film" } },
  { key: "opening_video_title", label: "Judul Video Pembuka", labelEn: "Opening Video Heading", section: "pembuka", order: 11, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Sepenggal Cerita" }, placeholdersEn: { "pink-velvet": "A Glimpse of Us" } },
  { key: "welcome_invite", label: "Label Sambutan", labelEn: "Welcome Kicker", section: "pembuka", order: 20, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Pernikahan Kami" }, placeholdersEn: { "pink-velvet": "Our Wedding" } },
  { key: "welcome_message", label: "Pesan Sambutan", labelEn: "Welcome Message", section: "pembuka", order: 21, multiline: true, rows: 2, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di hari bahagia kami." }, placeholdersEn: { "pink-velvet": "With hearts full of gratitude, we invite you to share in our happy day." } },
  { key: "opening_kicker", label: "Label Kalimat Pembuka", labelEn: "Opening Kicker", section: "pembuka", order: 30, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Kalimat Pembuka" }, placeholdersEn: { "pink-velvet": "A Word of Welcome" } },
  { key: "mempelai_title", label: "Judul Mempelai", labelEn: "Couple Heading", section: "mempelai", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Kami Akan Menikah!" }, placeholdersEn: { "pink-velvet": "We Are Getting Married!" } },
  { key: "mempelai_intro", label: "Pengantar Mempelai", labelEn: "Couple Intro", section: "mempelai", order: 20, multiline: true, rows: 3, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Assalamualaikum Warahmatullahi Wabarakatuh. Maha Suci Allah yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah semoga ridho-Mu tercurah mengiringi pernikahan kami:" }, placeholdersEn: { "pink-velvet": "Peace be upon you. By the grace and mercy of God, we invite you to share in the blessing of our wedding:" } },
  { key: "events_intro", label: "Pengantar Acara", labelEn: "Events Intro", section: "acara", order: 5, multiline: true, rows: 3, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta'ala, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:" }, placeholdersEn: { "pink-velvet": "By the grace and mercy of God, we invite you to attend the celebration of our wedding:" } },
  { key: "event_date_label", label: "Label Tanggal Acara", labelEn: "Event Date Label", section: "acara", order: 8, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Insya Allah akan dilaksanakan pada:" }, placeholdersEn: { "pink-velvet": "God willing, it will be held on:" } },
  { key: "maps_label", label: "Teks Tautan Peta", labelEn: "Maps Link", section: "acara", order: 12, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Lihat Lokasi" }, placeholdersEn: { "pink-velvet": "View Maps" } },
  { key: "countdown_title", label: "Judul Hitung Mundur", labelEn: "Countdown Heading", section: "acara", order: 20, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Simpan Tanggal" }, placeholdersEn: { "pink-velvet": "Save the Date" } },
  { key: "countdown_days", label: "Label Hari", labelEn: "Days Label", section: "acara", order: 21, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Hari" }, placeholdersEn: { "pink-velvet": "Days" } },
  { key: "countdown_hours", label: "Label Jam", labelEn: "Hours Label", section: "acara", order: 22, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Jam" }, placeholdersEn: { "pink-velvet": "Hours" } },
  { key: "countdown_minutes", label: "Label Menit", labelEn: "Minutes Label", section: "acara", order: 23, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Menit" }, placeholdersEn: { "pink-velvet": "Minutes" } },
  { key: "countdown_seconds", label: "Label Detik", labelEn: "Seconds Label", section: "acara", order: 24, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Detik" }, placeholdersEn: { "pink-velvet": "Seconds" } },
  { key: "save_date_label", label: "Teks Tombol Kalender", labelEn: "Calendar Button", section: "acara", order: 25, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Tambah ke Kalender" }, placeholdersEn: { "pink-velvet": "Add to Calendar" } },
  { key: "prayer_title", label: "Judul Doa Pengantin", labelEn: "Prayer Heading", section: "kutipan", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Doa Pengantin" }, placeholdersEn: { "pink-velvet": "Prayer for the Couple" } },
  { key: "prayer_arabic", label: "Teks Doa Arab", labelEn: "Prayer Arabic Text", section: "kutipan", order: 20, multiline: true, rows: 2, templates: ["pink-velvet"], placeholders: { "pink-velvet": "بَارَكَ اللهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ" }, placeholdersEn: { "pink-velvet": "بَارَكَ اللهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ" } },
  { key: "prayer_translation", label: "Terjemahan Doa", labelEn: "Prayer Translation", section: "kutipan", order: 30, multiline: true, rows: 3, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Semoga Allah memberkahimu dan memberkahi apa yang menjadi tanggung jawabmu, serta menyatukan kalian berdua dalam kebaikan." }, placeholdersEn: { "pink-velvet": "May Allah bless you, bless what is entrusted to you, and bring you both together in goodness." } },
  { key: "prayer_source", label: "Sumber Doa", labelEn: "Prayer Source", section: "kutipan", order: 40, templates: ["pink-velvet"], placeholders: { "pink-velvet": "(HR. Abu Dawud no. 2130)" }, placeholdersEn: { "pink-velvet": "(HR. Abu Dawud no. 2130)" } },
  { key: "love_story_title", label: "Judul Cerita Cinta", labelEn: "Story Heading", section: "cerita", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Cerita Cinta" }, placeholdersEn: { "pink-velvet": "Love Story" } },
  { key: "rundown_title", label: "Judul Rundown", labelEn: "Rundown Heading", section: "rundown", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Susunan Acara" }, placeholdersEn: { "pink-velvet": "Rundown" } },
  { key: "rundown_intro", label: "Pengantar Rundown", labelEn: "Rundown Intro", section: "rundown", order: 20, multiline: true, rows: 2, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Berikut urutan acara di hari bahagia kami." }, placeholdersEn: { "pink-velvet": "Here is the order of our celebration." } },
  { key: "gallery_title", label: "Judul Galeri", labelEn: "Gallery Heading", section: "galeri", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Galeri Kenangan" }, placeholdersEn: { "pink-velvet": "Our Gallery" } },
  { key: "video_title", label: "Judul Video", labelEn: "Video Heading", section: "video", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Film Kami" }, placeholdersEn: { "pink-velvet": "Our Film" } },
  { key: "video_caption", label: "Keterangan Video", labelEn: "Video Caption", section: "video", order: 20, multiline: true, rows: 2, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Momen yang kami simpan selamanya." }, placeholdersEn: { "pink-velvet": "Moments we keep forever." } },
  { key: "video_cta", label: "Teks Tombol Video", labelEn: "Video Button", section: "video", order: 30, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Tonton Film" }, placeholdersEn: { "pink-velvet": "Watch the Film" } },
  { key: "gift_intro_title", label: "Judul Hadiah", labelEn: "Gift Heading", section: "gift", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Hadiah Pernikahan" }, placeholdersEn: { "pink-velvet": "Wedding Gift" } },
  { key: "gift_intro_description", label: "Pengantar Hadiah", labelEn: "Gift Intro", section: "gift", order: 20, multiline: true, rows: 3, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih, kami akan senang hati menerimanya yang tentu akan semakin melengkapi kebahagiaan kami." }, placeholdersEn: { "pink-velvet": "Your blessing and presence are a gift to us. If giving is how you express your kindness, we will gladly receive it to complete our happiness." } },
  { key: "gift_show_accounts", label: "Teks Tombol Lihat Rekening", labelEn: "View Accounts Button", section: "gift", order: 30, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Lihat Rekening" }, placeholdersEn: { "pink-velvet": "View Accounts" } },
  { key: "gift_hide_accounts", label: "Teks Tombol Tutup Rekening", labelEn: "Hide Accounts Button", section: "gift", order: 35, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Tutup" }, placeholdersEn: { "pink-velvet": "Close" } },
  { key: "gift_account_label", label: "Label Nomor Rekening", labelEn: "Account Number Label", section: "gift", order: 40, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Nomor Rekening" }, placeholdersEn: { "pink-velvet": "Account Number" } },
  { key: "gift_holder_label", label: "Label Nama Pemilik Rekening", labelEn: "Account Holder Label", section: "gift", order: 45, templates: ["pink-velvet"], placeholders: { "pink-velvet": "a.n." }, placeholdersEn: { "pink-velvet": "a.n." } },
  { key: "gift_address_title", label: "Judul Kirim Hadiah", labelEn: "Gift Address Heading", section: "gift", order: 50, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Kirim Kado:" }, placeholdersEn: { "pink-velvet": "Send a Gift:" } },
  { key: "copy_account_button", label: "Teks Tombol Salin Rekening", labelEn: "Copy Account Button", section: "gift", order: 60, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Salin Nomor Rekening" }, placeholdersEn: { "pink-velvet": "Copy Account Number" } },
  { key: "copy_address_button", label: "Teks Tombol Salin Alamat", labelEn: "Copy Address Button", section: "gift", order: 70, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Salin Alamat" }, placeholdersEn: { "pink-velvet": "Copy Address" } },
  { key: "gift_thanks", label: "Teks Terima Kasih Hadiah", labelEn: "Gift Thanks", section: "gift", order: 80, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Terima Kasih" }, placeholdersEn: { "pink-velvet": "Thank You" } },
  { key: "dresscode_title", label: "Judul Busana", labelEn: "Dress Code Heading", section: "dresscode", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Kode Busana" }, placeholdersEn: { "pink-velvet": "Dress Code" } },
  { key: "dresscode_intro", label: "Pengantar Busana", labelEn: "Dress Code Intro", section: "dresscode", order: 20, multiline: true, rows: 2, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Kami akan berbahagia bila Bapak/Ibu berkenan mengenakan busana dengan nuansa berikut." }, placeholdersEn: { "pink-velvet": "We would be delighted if you dressed in the following shades." } },
  { key: "wishes_title", label: "Judul Ucapan", labelEn: "Wishes Heading", section: "wishes", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Ucapan & Doa" }, placeholdersEn: { "pink-velvet": "Wishes" } },
  { key: "wishes_intro", label: "Pengantar Ucapan", labelEn: "Wishes Intro", section: "wishes", order: 20, multiline: true, rows: 2, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Sampaikan ucapan selamat dan doa terbaik Anda sebagai pengiring langkah baru kami." }, placeholdersEn: { "pink-velvet": "Share your congratulations and kindest wishes as we begin our new chapter." } },
  { key: "wishes_name_label", label: "Label Nama Pengirim", labelEn: "Name Label", section: "wishes", order: 30, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Nama" }, placeholdersEn: { "pink-velvet": "Name" } },
  { key: "wishes_name_placeholder", label: "Placeholder Nama", labelEn: "Name Placeholder", section: "wishes", order: 31, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Nama Anda" }, placeholdersEn: { "pink-velvet": "Your name" } },
  { key: "wishes_message_label", label: "Label Pesan Ucapan", labelEn: "Message Label", section: "wishes", order: 40, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Ucapan & Doa" }, placeholdersEn: { "pink-velvet": "Wishes & Prayers" } },
  { key: "wishes_message_placeholder", label: "Placeholder Pesan Ucapan", labelEn: "Message Placeholder", section: "wishes", order: 41, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Tulis ucapan terbaik Anda" }, placeholdersEn: { "pink-velvet": "Write your kindest wishes" } },
  { key: "wishes_submit", label: "Teks Tombol Kirim Ucapan", labelEn: "Wishes Submit", section: "wishes", order: 42, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Kirim" }, placeholdersEn: { "pink-velvet": "Send" } },
  { key: "wishes_empty", label: "Teks Ucapan Kosong", labelEn: "Empty Wishes", section: "wishes", order: 43, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Belum ada ucapan. Jadilah yang pertama." }, placeholdersEn: { "pink-velvet": "No wishes yet. Be the first to leave one." } },
  { key: "wishes_loading", label: "Teks Memuat Ucapan", labelEn: "Loading Wishes", section: "wishes", order: 44, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Memuat ucapan..." }, placeholdersEn: { "pink-velvet": "Loading wishes..." } },
  { key: "wishes_prev", label: "Teks Halaman Sebelumnya", labelEn: "Previous Page Label", section: "wishes", order: 45, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Sebelumnya" }, placeholdersEn: { "pink-velvet": "Previous" } },
  { key: "wishes_next", label: "Teks Halaman Berikutnya", labelEn: "Next Page Label", section: "wishes", order: 46, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Berikutnya" }, placeholdersEn: { "pink-velvet": "Next" } },
  { key: "inviting_title", label: "Judul Turut Mengundang", labelEn: "Inviting Heading", section: "inviting", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Turut Mengundang" }, placeholdersEn: { "pink-velvet": "With Honor" } },
  { key: "inviting_intro", label: "Pengantar Turut Mengundang", labelEn: "Inviting Intro", section: "inviting", order: 20, multiline: true, rows: 2, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Kami juga menyampaikan terima kasih kepada keluarga yang turut mengundang." }, placeholdersEn: { "pink-velvet": "We also thank the families who extend this invitation alongside us." } },
  { key: "closing_kicker", label: "Sapaan Penutup", labelEn: "Closing Kicker", section: "closing", order: 10, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Kami Yang Berbahagia," }, placeholdersEn: { "pink-velvet": "With Joy," } },
  { key: "closing_message", label: "Pesan Penutup", labelEn: "Closing Message", section: "closing", order: 20, multiline: true, rows: 4, templates: ["pink-velvet"], placeholders: { "pink-velvet": "Merupakan suatu kebahagiaan dan kehormatan bagi kami, apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kami. Atas kehadiran serta doa restu, kami ucapkan terima kasih." }, placeholdersEn: { "pink-velvet": "It is our joy and honour to have you with us. Thank you for your presence, your prayers, and your blessings." } },
)

// Headings that individual ports render but the shared table never declared.
TEMPLATE_EXTRA_FIELDS.push(
  { key: "hero_kicker", label: "Label Kecil Hero", labelEn: "Hero Kicker", section: "sampul", order: 11, templates: [] },
  { key: "couple_title", label: "Judul Mempelai", labelEn: "Couple Heading", section: "mempelai", order: 10, templates: [] },
  { key: "gallery_caption", label: "Keterangan Galeri", labelEn: "Gallery Caption", section: "galeri", order: 30, multiline: true, rows: 2, templates: [] },
)

// Section headings have a locked sentence in the glossary. When a template's
// own default cannot be extracted (constants, COPY maps, helper returns), use
// the glossary value so the field still shows the copy the page prints in that
// language — generic for every template and every future one.
const KEY_TO_GLOSS: Record<string, keyof typeof I18N> = {
  gallery_title: "secGallery", gallery_kicker: "secGallery", gallery_caption: "secGallery",
  love_story_title: "secStory", story_title: "secStory", story_kicker: "secStory",
  wishes_title: "secWishes", wishes_kicker: "secWishes",
  events_title: "secEvent", events_kicker: "secEvent", agenda_kicker: "secEvent",
  dresscode_title: "secDresscode",
  rundown_title: "secRundown",
  video_title: "secVideo",
  livestream_title: "secLivestream",
  inviting_title: "secInviting", inviting_kicker: "secInviting",
  opening_kicker: "secOpening",
  mempelai_title: "secCouple", couple_title: "secCouple",
  closing_title: "thankYou",
  quote_title: "secQuote",
  countdown_title: "secCountdown",
  save_date_label: "saveTheDate",
  cover_kicker: "weddingInvitation",
  open_button: "openInvitation",
  contacts_title: "secContact",
}

// Swan Garden keeps copy in COPY_EN/COPY_ID, which the generator cannot
// attribute; pin the printed copy so the accordion is never blank.
const SWAN_GARDEN_HINTS: Record<string, { id: string; en: string }> = {
  cover_kicker: { id: "Undangan Pernikahan", en: "Wedding Invitation" },
  open_button: { id: "Buka Undangan", en: "Open Invitation" },
  mempelai_title: { id: "Pernikahan", en: "The Wedding Of" },
  mempelai_intro: { id: "Dengan hormat kami mengundang Anda untuk merayakan pernikahan kami", en: "We cordially invite you to celebrate our wedding" },
  countdown_title: { id: "Simpan Tanggal", en: "Save the Date" },
  save_date_label: { id: "Simpan ke Kalender", en: "Add to Calendar" },
  events_title: { id: "Hari Pernikahan", en: "The Wedding Day" },
  maps_label: { id: "Lihat Lokasi", en: "View Maps" },
  dresscode_title: { id: "Dresscode", en: "Dresscode" },
  dresscode_note: { id: "Kami mohon tamu hadir dengan pakaian yang selaras dengan warna pernikahan kami.", en: "We kindly ask that guests please attend wearing our wedding colors." },
  rundown_title: { id: "Susunan Acara", en: "Rundown" },
  rundown_event_title: { id: "Resepsi", en: "Reception" },
  inviting_title: { id: "Turut Mengundang", en: "With Honor" },
  inviting_intro: { id: "Bersama keluarga yang mewujudkan hari ini.", en: "Together with the families who make this day possible." },
  live_title: { id: "Siaran Langsung", en: "Live Streaming" },
  live_button: { id: "Buka Tautan", en: "Open Link" },
  gallery_title: { id: "Potret Kami", en: "Portraits of Us" },
  video_title: { id: "Video Kami", en: "Our Footage" },
  video_intro: { id: "Film singkat dari hari-hari sebelum pernikahan.", en: "A short film from the days before the wedding." },
  video_caption: { id: "Video", en: "The Film" },
  story_title: { id: "Kisah Kami", en: "Our Story" },
  gift_title: { id: "Hadiah Pernikahan", en: "Wedding Gift" },
  gift_intro: { id: "Doa restu dan kehadiran Anda sudah lebih dari cukup bagi kami. Namun jika ingin memberi hadiah, kami menyediakan amplop digital untuk memudahkan Anda. Terima kasih.", en: "Your blessing and coming to our wedding are enough for us. However, if you want to give a gift we provide a Digital Envelope to make it easier for you. Thank you." },
  gift_address_title: { id: "Kirim Hadiah", en: "Send a Gift" },
  copy_label: { id: "Salin", en: "Copy" },
  copied_label: { id: "Tersalin", en: "Copied" },
  wishes_title: { id: "Ucapan & Doa", en: "Wedding Wish" },
  wishes_intro: { id: "Tinggalkan ucapan atau doa untuk kami.", en: "Leave a wish or a prayer for us to keep." },
  wishes_name_placeholder: { id: "Nama", en: "Name" },
  wishes_message_placeholder: { id: "Tulis ucapan Anda", en: "Give your wish" },
  wishes_submit: { id: "Kirim", en: "Send" },
  wishes_empty: { id: "Jadilah yang pertama mengirim ucapan.", en: "Be the first to send a wish." },
  closing_title: { id: "Terima Kasih", en: "Thank You" },
  closing_message: { id: "Dari lubuk hati kami, terima kasih telah menjadi bagian dari hari bahagia kami. Kami sangat bersyukur memiliki Anda dalam hidup kami dan merasa terhormat Anda dapat hadir bersama kami.", en: "From the bottom of our hearts we just want to thank you for being part of our big day. We are extremely lucky to have each of you in our lives and honored you could be here with us." },
  live_description: { id: "Ikuti upacara kami dari mana pun Anda berada.", en: "Join our ceremony from wherever you are." },
}
for (const field of TEMPLATE_EXTRA_FIELDS) {
  if (!field.templates.includes("swan-garden")) continue
  const hint = SWAN_GARDEN_HINTS[field.key]
  if (!hint) continue
  field.placeholders = { ...(field.placeholders || {}), "swan-garden": hint.id }
  field.placeholdersEn = { ...(field.placeholdersEn || {}), "swan-garden": hint.en }
}

// Ayyara keeps its own welcome / couple-intro / countdown / closing-brand
// copy — the reference's section names are part of the design.
TEMPLATE_EXTRA_FIELDS.push(
  { key: "mempelai_intro", label: "Pengantar Mempelai", labelEn: "Couple Intro", section: "mempelai", order: 20, multiline: true, rows: 2, templates: ["ayyara"], placeholders: { ayyara: "Two families, one celebration — with love, we introduce ourselves." }, placeholdersEn: { ayyara: "Two families, one celebration — with love, we introduce ourselves." } },
  { key: "countdown_title", label: "Judul Hitung Mundur", labelEn: "Countdown Heading", section: "acara", order: 10, templates: ["ayyara"], placeholders: { ayyara: "Menuju Hari Bahagia" }, placeholdersEn: { ayyara: "Counting Down" } },
  { key: "closing_brand", label: "Baris Merek di Penutup", labelEn: "Closing Brand Line", section: "closing", order: 30, templates: ["ayyara"], placeholders: { ayyara: "Aksaraa — Digital Wedding Invitation" }, placeholdersEn: { ayyara: "Aksaraa — Digital Wedding Invitation" } },
)

// Sandhya Ivory keeps the gallery introduction optional, matching Sandhya's
// empty default instead of inheriting another template's sample sentence.
TEMPLATE_EXTRA_FIELDS.push(
  { key: "gallery_intro", label: "Pengantar Galeri", labelEn: "Gallery Introduction", section: "galeri", order: 20, multiline: true, rows: 2, templates: ["sandhya-ivory"], placeholder: "" },
)

// British Garden: every heading/CTA below is read by the component as
// `tc.<key> || <shipped default>`, so the couple can edit the exact copy they
// see in the invitation. Placeholders mirror demoProps (English) and the
// Indonesian defaults the component falls back to via i18n.
TEMPLATE_EXTRA_FIELDS.push(
  { key: "cover_guest_label", label: "Sapaan Tamu", labelEn: "Guest Greeting", section: "sampul", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Kepada" }, placeholdersEn: { "british-garden": "Dear" } },
  { key: "cover_kicker", label: "Label Kecil Sampul", labelEn: "Cover Kicker", section: "sampul", order: 11, templates: ["british-garden"], placeholders: { "british-garden": "Pernikahan" }, placeholdersEn: { "british-garden": "The Wedding of" } },
  { key: "open_button", label: "Teks Tombol Buka", labelEn: "Open Button", section: "sampul", order: 12, templates: ["british-garden"], placeholders: { "british-garden": "Buka Undangan" }, placeholdersEn: { "british-garden": "Open Invitation" } },
  { key: "mempelai_title", label: "Judul Mempelai", labelEn: "Couple Heading", section: "mempelai", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Kedua Mempelai" }, placeholdersEn: { "british-garden": "The Bride & Groom" } },
  { key: "mempelai_intro", label: "Pengantar Mempelai", labelEn: "Couple Intro", section: "mempelai", order: 20, multiline: true, rows: 2, templates: ["british-garden"], placeholders: { "british-garden": "Dengan penuh sukacita kami mengundang Anda di hari pernikahan kami" }, placeholdersEn: { "british-garden": "We cordially invite you to our wedding" } },
  { key: "agenda_title", label: "Judul Acara", labelEn: "Event Heading", section: "acara", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Hari Bahagia" }, placeholdersEn: { "british-garden": "The Day Is!" } },
  { key: "events_intro", label: "Pengantar Acara", labelEn: "Event Intro", section: "acara", order: 15, multiline: true, rows: 2, templates: ["british-garden"], placeholders: { "british-garden": "" }, placeholdersEn: { "british-garden": "" } },
  { key: "maps_label", label: "Teks Tautan Peta", labelEn: "Maps Link", section: "acara", order: 20, templates: ["british-garden"], placeholders: { "british-garden": "Lihat Lokasi" }, placeholdersEn: { "british-garden": "View Maps" } },
  { key: "countdown_title", label: "Judul Hitung Mundur", labelEn: "Countdown Heading", section: "acara", order: 30, templates: ["british-garden"], placeholders: { "british-garden": "Simpan Tanggal" }, placeholdersEn: { "british-garden": "Save the Date" } },
  { key: "countdown_days", label: "Label Hari", labelEn: "Days Label", section: "acara", order: 31, templates: ["british-garden"], placeholders: { "british-garden": "Hari" }, placeholdersEn: { "british-garden": "Days" } },
  { key: "countdown_hours", label: "Label Jam", labelEn: "Hours Label", section: "acara", order: 32, templates: ["british-garden"], placeholders: { "british-garden": "Jam" }, placeholdersEn: { "british-garden": "Hours" } },
  { key: "countdown_minutes", label: "Label Menit", labelEn: "Minutes Label", section: "acara", order: 33, templates: ["british-garden"], placeholders: { "british-garden": "Menit" }, placeholdersEn: { "british-garden": "Minutes" } },
  { key: "countdown_seconds", label: "Label Detik", labelEn: "Seconds Label", section: "acara", order: 34, templates: ["british-garden"], placeholders: { "british-garden": "Detik" }, placeholdersEn: { "british-garden": "Seconds" } },
  { key: "calendar_button", label: "Teks Tombol Kalender", labelEn: "Calendar Button", section: "acara", order: 35, templates: ["british-garden"], placeholders: { "british-garden": "Simpan ke Kalender" }, placeholdersEn: { "british-garden": "Add to Calendar" } },
  { key: "love_story_title", label: "Judul Cerita Cinta", labelEn: "Story Heading", section: "cerita", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Perjalanan Cinta" }, placeholdersEn: { "british-garden": "The First Chapter" } },
  { key: "rundown_title", label: "Judul Rundown", labelEn: "Rundown Heading", section: "rundown", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Susunan Acara" }, placeholdersEn: { "british-garden": "Rundown" } },
  { key: "gallery_title", label: "Judul Galeri", labelEn: "Gallery Heading", section: "galeri", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Galeri" }, placeholdersEn: { "british-garden": "Portraits of Us" } },
  { key: "gallery_intro", label: "Pengantar Galeri", labelEn: "Gallery Intro", section: "galeri", order: 20, multiline: true, rows: 2, templates: ["british-garden"], placeholders: { "british-garden": "" }, placeholdersEn: { "british-garden": "" } },
  { key: "video_title", label: "Judul Video", labelEn: "Video Heading", section: "video", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Video" }, placeholdersEn: { "british-garden": "The Footage" } },
  { key: "video_caption", label: "Keterangan Video", labelEn: "Video Caption", section: "video", order: 20, templates: ["british-garden"], placeholders: { "british-garden": "" }, placeholdersEn: { "british-garden": "Our Prewedding Film" } },
  { key: "gift_intro_title", label: "Judul Hadiah", labelEn: "Gift Heading", section: "gift", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Tanda Kasih" }, placeholdersEn: { "british-garden": "Wedding Gift" } },
  { key: "gift_intro_description", label: "Pengantar Hadiah", labelEn: "Gift Intro", section: "gift", order: 20, multiline: true, rows: 3, templates: ["british-garden"], placeholders: { "british-garden": "Doa dan kehadiran Anda adalah hadiah terindah bagi kami." }, placeholdersEn: { "british-garden": "Your blessing and your presence at our wedding are enough for us." } },
  { key: "gift_account_label", label: "Label Nomor Rekening", labelEn: "Account Number Label", section: "gift", order: 30, templates: ["british-garden"], placeholders: { "british-garden": "Nomor Rekening" }, placeholdersEn: { "british-garden": "Account Number" } },
  { key: "gift_name_label", label: "Label Nama Pemilik Rekening", labelEn: "Account Name Label", section: "gift", order: 40, templates: ["british-garden"], placeholders: { "british-garden": "Nama Pemilik Rekening" }, placeholdersEn: { "british-garden": "Account Name" } },
  { key: "gift_address_title", label: "Judul Kirim Hadiah", labelEn: "Gift Address Heading", section: "gift", order: 50, templates: ["british-garden"], placeholders: { "british-garden": "Kirim Hadiah" }, placeholdersEn: { "british-garden": "Send a Gift" } },
  { key: "copy_account_button", label: "Teks Tombol Salin Rekening", labelEn: "Copy Account Button", section: "gift", order: 60, templates: ["british-garden"], placeholders: { "british-garden": "Salin" }, placeholdersEn: { "british-garden": "Copy" } },
  { key: "copy_address_button", label: "Teks Tombol Salin Alamat", labelEn: "Copy Address Button", section: "gift", order: 70, templates: ["british-garden"], placeholders: { "british-garden": "Salin Alamat" }, placeholdersEn: { "british-garden": "Copy Address" } },
  { key: "copy_account_toast", label: "Notifikasi Salin Rekening", labelEn: "Account Copied Toast", section: "gift", order: 80, templates: ["british-garden"], placeholders: { "british-garden": "Nomor rekening tersalin" }, placeholdersEn: { "british-garden": "Account number copied" } },
  { key: "copy_address_toast", label: "Notifikasi Salin Alamat", labelEn: "Address Copied Toast", section: "gift", order: 90, templates: ["british-garden"], placeholders: { "british-garden": "Alamat tersalin" }, placeholdersEn: { "british-garden": "Address copied" } },
  { key: "dresscode_title", label: "Judul Dress Code", labelEn: "Dress Code Heading", section: "dresscode", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Tema Busana" }, placeholdersEn: { "british-garden": "Dress Code" } },
  { key: "dresscode_intro", label: "Pengantar Dress Code", labelEn: "Dress Code Intro", section: "dresscode", order: 20, multiline: true, rows: 2, templates: ["british-garden"], placeholders: { "british-garden": "Catatan: garden party — siapkan cardigan bila udara dingin." }, placeholdersEn: { "british-garden": "Notes: Garden party — bring a cardigan in case the evening turns cool." } },
  { key: "wishes_title", label: "Judul Ucapan", labelEn: "Wishes Heading", section: "wishes", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Ucapan & Doa" }, placeholdersEn: { "british-garden": "Love Notes" } },
  { key: "wishes_intro", label: "Pengantar Ucapan", labelEn: "Wishes Intro", section: "wishes", order: 20, multiline: true, rows: 2, templates: ["british-garden"], placeholders: { "british-garden": "Tinggalkan ucapan atau doa untuk kami simpan." }, placeholdersEn: { "british-garden": "Leave a note of love and a prayer for us to keep." } },
  { key: "wishes_name_label", label: "Label Nama Pengirim", labelEn: "Wish Name Label", section: "wishes", order: 30, templates: ["british-garden"], placeholders: { "british-garden": "Nama" }, placeholdersEn: { "british-garden": "Name" } },
  { key: "wishes_name_placeholder", label: "Placeholder Nama", labelEn: "Wish Name Placeholder", section: "wishes", order: 40, templates: ["british-garden"], placeholders: { "british-garden": "Nama Anda" }, placeholdersEn: { "british-garden": "Your name" } },
  { key: "wishes_message_label", label: "Label Pesan", labelEn: "Wish Message Label", section: "wishes", order: 50, templates: ["british-garden"], placeholders: { "british-garden": "Ucapan Anda" }, placeholdersEn: { "british-garden": "Your Love Note" } },
  { key: "wishes_message_placeholder", label: "Placeholder Pesan", labelEn: "Wish Message Placeholder", section: "wishes", order: 60, templates: ["british-garden"], placeholders: { "british-garden": "Tulis doa atau ucapan Anda" }, placeholdersEn: { "british-garden": "Give us your wish…" } },
  { key: "wishes_submit", label: "Teks Tombol Kirim", labelEn: "Wish Submit", section: "wishes", order: 70, templates: ["british-garden"], placeholders: { "british-garden": "Kirim" }, placeholdersEn: { "british-garden": "Send" } },
  { key: "wishes_empty", label: "Teks Ucapan Kosong", labelEn: "Empty Wishes Text", section: "wishes", order: 80, templates: ["british-garden"], placeholders: { "british-garden": "Belum ada ucapan. Jadilah yang pertama." }, placeholdersEn: { "british-garden": "Be the first to leave a love note." } },
  { key: "wishes_more", label: "Teks Muat Ucapan Lain", labelEn: "More Wishes Text", section: "wishes", order: 90, templates: ["british-garden"], placeholders: { "british-garden": "Tampilkan Lebih Banyak" }, placeholdersEn: { "british-garden": "Show More Comments" } },
  { key: "inviting_title", label: "Judul Turut Mengundang", labelEn: "Inviting Heading", section: "inviting", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Turut Mengundang" }, placeholdersEn: { "british-garden": "With Honor" } },
  { key: "inviting_intro", label: "Pengantar Turut Mengundang", labelEn: "Inviting Intro", section: "inviting", order: 20, multiline: true, rows: 2, templates: ["british-garden"], placeholders: { "british-garden": "Kami turut menghadirkan keluarga yang menyertai undangan ini." }, placeholdersEn: { "british-garden": "We also present the families who extend this invitation alongside us." } },
  { key: "closing_title", label: "Judul Penutup", labelEn: "Closing Heading", section: "closing", order: 10, templates: ["british-garden"], placeholders: { "british-garden": "Terima Kasih" }, placeholdersEn: { "british-garden": "Thank You!" } },
  { key: "closing_message", label: "Pesan Penutup", labelEn: "Closing Message", section: "closing", order: 20, multiline: true, rows: 4, templates: ["british-garden"], placeholders: { "british-garden": "Dengan hati penuh syukur, kami berterima kasih atas kehadiran, doa, dan ucapan baik Anda." }, placeholdersEn: { "british-garden": "With hearts full of gratitude, we thank you for your presence, prayers, and kind wishes." } },
)

// ── Per-template registration reconciliation ──────────────────────────────
// The table above lists, per field, the templates that render it. These maps
// are the audited delta between that table and what each component actually
// reads (`tc.<key>`). `npm run audit:extras` fails if either side drifts:
//   • ADD  = key a component reads but no field is registered for → uneditable
//   • DROP = field registered for a template that never reads it → dead input
// Code aliases cover the two templates whose map code differs from the folder
// that holds their extras (and their generated defaults).
export const EXTRA_ALIASES: Record<string, string> = {
  "impasto-mosque-dark-gold": "impasto-mosque",
  pixel_quest: "pixel-quest",
}

// Fields that exist for other templates but were never registered here.
const EXTRA_ADD_TEMPLATES: Record<string, string[]> = {
  "sandhya-ivory": ["cover_apology", "gallery_quote", "gallery_title", "gift_intro_title", "gift_intro_description", "closing_message", "dresscode_title", "countdown_title", "countdown_days", "countdown_hours", "countdown_minutes", "countdown_seconds", "save_date_label", "love_story_title", "inviting_title", "wishes_title", "wishes_intro"],
  "adat-banjar": ["dresscode_title", "gallery_title", "livestream_title", "love_story_title", "rundown_title", "wishes_title", "inviting_title", "save_date_label"],
  "adat-betawi": ["dresscode_title", "gallery_title", "livestream_title", "love_story_title", "rundown_title", "wishes_title", "inviting_title", "save_date_label"],
  "adat-dayak": ["dresscode_title", "gallery_title", "livestream_title", "love_story_title", "rundown_title", "wishes_title", "inviting_title", "save_date_label"],
  "adat-jawa": ["dresscode_title", "gallery_title", "livestream_title", "love_story_title", "rundown_title", "wishes_title", "inviting_title", "save_date_label"],
  "adat-jawa-2": ["closing_title", "cover_kicker", "gallery_title", "gift_title", "hero_kicker", "inviting_title", "love_story_title", "video_title", "wishes_title"],
  "adat-minang": ["dresscode_title", "gallery_title", "livestream_title", "love_story_title", "rundown_title", "wishes_title", "inviting_title", "save_date_label"],
  "adat-palembang": ["dresscode_title", "gallery_title", "livestream_title", "love_story_title", "rundown_title", "wishes_title", "inviting_title", "save_date_label"],
  "boarding-pass": ["dresscode_title", "wishes_title"],
  "imagine": ["rundown_title", "wishes_title", "closing_title"],
  "ivory-lace": ["inviting_title", "dresscode_title", "wishes_title"],
  "lace": ["inviting_title", "wishes_title"],
  "lunar-blossom": ["closing_title", "countdown_title", "couple_title", "events_title", "gallery_caption", "gallery_title", "gift_title", "hero_kicker", "inviting_title", "love_story_title", "rsvp_title", "wishes_title"],
  "minang-royal": ["cover_apology", "dresscode_note", "gallery_intro", "wishes_intro", "gallery_title", "video_title", "wishes_title", "closing_title"],
  "n-film": ["rundown_title", "gallery_title", "wishes_title"],
  "still-ever": ["events_title", "rundown_title", "livestream_title", "wishes_title", "closing_title"],
  "traditional-bugis-pinishi": ["events_intro", "love_story_title", "gallery_title", "save_date_label", "wishes_title"],
}

// Registered but never rendered by the template: the couple would edit a field
// that changes nothing. Contact headings are read by the 11 adat templates,
// not by the rest.
const CONTACT_TITLE_READERS = new Set([
  "adat-bali", "adat-banjar", "adat-batak", "adat-betawi", "adat-bugis", "adat-dayak",
  "adat-jawa", "adat-melayu", "adat-minang", "adat-palembang", "traditional-bugis-pinishi",
])
const EXTRA_DROP_TEMPLATES: Record<string, string[]> = {
  evermore: ["countdown_days", "countdown_hours", "countdown_minutes", "countdown_seconds", "events_intro", "events_title"],
  "altar-garden": ["inviting_kicker", "opening_kicker"],
  "piano-garden": ["inviting_kicker", "opening_kicker"],
  noir: ["mempelai_intro"],
  "adat-jawa-2": ["contacts_title"],
}

for (const [code, keys] of Object.entries(EXTRA_ADD_TEMPLATES)) {
  for (const key of keys) {
    const fields = TEMPLATE_EXTRA_FIELDS.filter((f) => f.key === key)
    // Register on the shared field when one exists, else on the first override.
    const target = fields.find((f) => !f.templates.includes(code))
    if (target) target.templates.push(code)
  }
}
for (const [code, keys] of Object.entries(EXTRA_DROP_TEMPLATES)) {
  for (const key of keys) {
    for (const field of TEMPLATE_EXTRA_FIELDS) {
      if (field.key !== key) continue
      field.templates = field.templates.filter((t) => t !== code)
    }
  }
}
for (const field of TEMPLATE_EXTRA_FIELDS) {
  if (field.key !== "contacts_title") continue
  const drop = field.templates.filter((code) => !CONTACT_TITLE_READERS.has(code))
  if (drop.length) field.templates = field.templates.filter((code) => CONTACT_TITLE_READERS.has(code))
}

// Templates whose copy lives in constants/COPY objects: pin the printed text so
// every EKSTRA slot shows that copy in the couple's language.
const EXTRA_HINT_PINS: Record<string, Record<string, { id: string; en: string }>> = {
  "sandhya-ivory": {
    wishes_intro: { id: "Tinggalkan pesan cinta dan doa untuk kami.", en: "Leave a message of love and a prayer for us." },
  },
  "silver-gelatin": {
    story_intro: { id: "Bab-bab kecil yang membawa kami sampai ke hari ini.", en: "The small chapters that brought us to this day." },
    events_note: { id: "Kami menantikan kehadiran Anda.", en: "We look forward to celebrating with you." },
    inviting_intro: { id: "Dengan penuh rasa syukur, kami turut mengundang keluarga besar kami.", en: "With gratitude, we also invite our extended families." },
    rundown_intro: { id: "Bagaimana hari itu akan berjalan.", en: "How the day will unfold." },
    video_intro: { id: "Film singkat tentang kisah kami.", en: "A short film about our story." },
    dresscode_intro: { id: "Kami akan senang bila Anda mengenakan busana senada dengan palet warna kami.", en: "We would love it if you dressed in our colour palette." },
    dresscode_note: { id: "Mohon hindari warna putih, ya.", en: "Please reserve white for the couple." },
    gift_signature: { id: "Dengan penuh kasih,", en: "With love," },
  },
  "pastel-dream-cathedral": {
    love_story_title: { id: "Perjalanan Cinta", en: "Our Love Story" },
    gallery_title: { id: "Galeri", en: "Gallery" },
    gift_intro_description: { id: "Doa restu Anda sudah lebih dari cukup bagi kami.", en: "Your blessing is more than enough for us." },
    wishes_title: { id: "Ucapan & Doa", en: "Wishes & Prayers" },
    wishes_intro: { id: "Tinggalkan ucapan dan doa terbaik untuk kami.", en: "Leave your warmest wishes and prayers for us." },
  },
  "pastel-coastal-cut": {
    love_story_title: { id: "Perjalanan Cinta", en: "Our Love Story" },
    gallery_title: { id: "Galeri", en: "Gallery" },
    gift_intro_description: { id: "Doa restu Anda sudah lebih dari cukup bagi kami.", en: "Your blessing is more than enough for us." },
    wishes_title: { id: "Ucapan & Doa", en: "Wishes & Prayers" },
    wishes_intro: { id: "Tinggalkan ucapan dan doa terbaik untuk kami.", en: "Leave your warmest wishes and prayers for us." },
  },
  "olan": {
    dresscode_intro: { id: "Busana formal dengan nuansa warna hangat.", en: "Formal attire in warm earth tones." },
    gift_intro_description: { id: "Doa restu dan kehadiran Anda sudah cukup bagi kami.", en: "Your blessing and presence are enough for us." },
  },
  "teatro": {
    events_title: { id: "Acara", en: "Event" },
    dresscode_note: { id: "Mohon kenakan busana senada dengan palet kami.", en: "Please dress in our colour palette." },
  },
  "pixel-quest": {
    dresscode_title: { id: "Dress Code", en: "Dress Code" },
    wishes_intro: { id: "Tinggalkan ucapan untuk kami.", en: "Leave a wish for us." },
  },
  "nihara-mist": {
    gallery_intro: { id: "Sekilas momen kebersamaan kami.", en: "A glimpse of our moments together." },
  },
  "skyline-penthouse": {
    wishes_intro: { id: "Tinggalkan ucapan untuk kami.", en: "Leave a wish for us." },
  },
  "pixel-paradise": {
    wishes_intro: { id: "Tinggalkan ucapan untuk kami.", en: "Leave a wish for us." },
  },
  "still-ever": {
    closing_message: { id: "Terima kasih telah menjadi bagian dari kisah kami.", en: "Thank you for being part of our story." },
  },
  "traditional-bugis-pinishi": {
    events_intro: { id: "Dengan penuh syukur kami mengundang Anda untuk hadir.", en: "With gratitude we invite you to celebrate with us." },
  },
}
for (const field of TEMPLATE_EXTRA_FIELDS) {
  for (const raw of field.templates) {
    const code = EXTRA_ALIASES[raw] ?? raw
    const hint = EXTRA_HINT_PINS[code]?.[field.key]
    if (!hint) continue
    field.placeholders = { ...(field.placeholders || {}), [raw]: hint.id }
    field.placeholdersEn = { ...(field.placeholdersEn || {}), [raw]: hint.en }
  }
}

// Authored hints (body copy the generator cannot attribute). Applied last so an
// explicit pin wins over a glossary fallback; every entry carries both
// languages, matching the guard's rule for generated defaults.
for (const field of TEMPLATE_EXTRA_FIELDS) {
  for (const raw of field.templates) {
    const code = EXTRA_ALIASES[raw] ?? raw
    const hint = EXTRA_HINTS[code]?.[field.key]
    if (!hint) continue
    if (hint.id) field.placeholders = { ...(field.placeholders || {}), [raw]: hint.id }
    if (hint.en) field.placeholdersEn = { ...(field.placeholdersEn || {}), [raw]: hint.en }
  }
}

// "Contoh:" / "e.g." hints are editor locators for fields the template renders
// nothing for; merging one into the invitation would print the word "Contoh:"
// to guests. They stay in the accordion, never in the rendered copy.
/**
 * The copy a template prints when the couple has not filled a field: the same
 * text the editor shows as its hint. Merging this under the stored content
 * makes "extra exists ⇒ the invitation shows the hint until it is changed"
 * true for every template, without threading defaults through each component.
 *
 * Example hints are editor locators only: they are never merged, and a stored
 * value still carrying a legacy "Contoh:"/"e.g." marker is ignored as well, so
 * neither the example sentence nor the marker can reach a guest.
 */
export function templateContentWithDefaults(
  templateCode: string | null | undefined,
  lang: "id" | "en",
  content: Record<string, string> | null | undefined,
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const field of getTemplateExtraFields(templateCode, lang)) {
    if (!field.example && field.placeholder) out[field.key] = field.placeholder
  }
  // A stored empty string is "the couple cleared the field", not "use this".
  // Saving the editor writes "" for untouched inputs, so treating it as a value
  // would suppress the hint that is supposed to render as the default.
  for (const [key, value] of Object.entries(content || {})) {
    if (typeof value !== "string" || value.trim() === "" || isExampleHintText(value)) continue
    out[key] = value
  }
  return out
}

// Jazz Vintage — the burgundy-and-olive jazz-age invitation. Hints follow the
// copy the component ships in each language, so an empty field never surprises
// the editor.
TEMPLATE_EXTRA_FIELDS.push(
  { key: "cover_guest_label", label: "Sapaan Tamu", labelEn: "Guest Greeting", section: "sampul", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Dear" }, placeholdersEn: { "jazz-vintage": "Dear" } },
  { key: "open_button", label: "Teks Tombol Buka", labelEn: "Open Button", section: "sampul", order: 20, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Buka Undangan" }, placeholdersEn: { "jazz-vintage": "Open Invitation" } },
  { key: "music_label", label: "Teks Kartu Musik", labelEn: "Music Card Label", section: "pembuka", order: 5, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Putar Musik" }, placeholdersEn: { "jazz-vintage": "Play Music" } },
  { key: "wedding_of_label", label: "Teks “The Wedding Of”", labelEn: "Wedding Of Label", section: "pembuka", order: 8, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Pernikahan" }, placeholdersEn: { "jazz-vintage": "The Wedding Of" } },
  { key: "mempelai_title", label: "Judul Mempelai", labelEn: "Couple Heading", section: "mempelai", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Kedua Mempelai" }, placeholdersEn: { "jazz-vintage": "The Couple" } },
  { key: "mempelai_intro", label: "Pengantar Mempelai", labelEn: "Couple Intro", section: "mempelai", order: 20, multiline: true, rows: 2, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Dua keluarga, satu panggung, dan satu malam yang kami nantikan." }, placeholdersEn: { "jazz-vintage": "Two families, one stage, and one night we have been waiting for." } },
  { key: "events_title", label: "Judul Acara", labelEn: "Event Heading", section: "acara", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Rangkaian Acara" }, placeholdersEn: { "jazz-vintage": "The Celebration" } },
  { key: "events_intro", label: "Pengantar Acara", labelEn: "Event Intro", section: "acara", order: 20, multiline: true, rows: 2, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Kami menantikan kehadiran Anda di hari bahagia kami." }, placeholdersEn: { "jazz-vintage": "We look forward to your presence on our happiest day." } },
  { key: "maps_label", label: "Teks Tautan Peta", labelEn: "Maps Link", section: "acara", order: 30, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Buka Peta" }, placeholdersEn: { "jazz-vintage": "Open Map" } },
  { key: "calendar_button", label: "Teks Tombol Kalender", labelEn: "Calendar Button", section: "acara", order: 40, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Simpan ke Kalender" }, placeholdersEn: { "jazz-vintage": "Save to Calendar" } },
  { key: "save_date_note", label: "Keterangan Simpan Tanggal", labelEn: "Save-the-Date Note", section: "acara", order: 45, multiline: true, rows: 2, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Tambahkan ke kalender Anda agar tidak lupa." }, placeholdersEn: { "jazz-vintage": "Add it to your calendar so you do not miss it." } },
  { key: "countdown_title", label: "Judul Hitung Mundur", labelEn: "Countdown Heading", section: "acara", order: 50, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Kami Menanti Anda" }, placeholdersEn: { "jazz-vintage": "We Are Waiting For You" } },
  { key: "love_story_title", label: "Judul Cerita Cinta", labelEn: "Story Heading", section: "cerita", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Cerita Kami" }, placeholdersEn: { "jazz-vintage": "Our Story" } },
  { key: "love_story_intro", label: "Pengantar Cerita Cinta", labelEn: "Story Intro", section: "cerita", order: 20, multiline: true, rows: 2, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Potongan kecil perjalanan cinta kami." }, placeholdersEn: { "jazz-vintage": "A few chapters from the story that brought us here." } },
  { key: "rundown_title", label: "Judul Rundown", labelEn: "Rundown Heading", section: "rundown", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Susunan Acara" }, placeholdersEn: { "jazz-vintage": "Order of Events" } },
  { key: "rundown_intro", label: "Pengantar Rundown", labelEn: "Rundown Intro", section: "rundown", order: 20, multiline: true, rows: 2, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Susunan acara di hari pernikahan kami." }, placeholdersEn: { "jazz-vintage": "The order of our wedding day." } },
  { key: "gallery_title", label: "Judul Galeri", labelEn: "Gallery Heading", section: "galeri", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Galeri Kenangan" }, placeholdersEn: { "jazz-vintage": "Gallery of Memories" } },
  { key: "gallery_intro", label: "Pengantar Galeri", labelEn: "Gallery Intro", section: "galeri", order: 20, multiline: true, rows: 2, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Potongan kecil perjalanan cinta kami." }, placeholdersEn: { "jazz-vintage": "Small pieces of the journey that brought us here." } },
  { key: "gallery_quote", label: "Kutipan Galeri", labelEn: "Gallery Quote", section: "galeri", order: 30, multiline: true, rows: 2, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Setiap momen adalah kenangan yang kami simpan." }, placeholdersEn: { "jazz-vintage": "Every moment is a memory we keep." } },
  { key: "video_title", label: "Judul Video", labelEn: "Video Heading", section: "video", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Film Kami" }, placeholdersEn: { "jazz-vintage": "Our Film" } },
  { key: "video_intro", label: "Pengantar Video", labelEn: "Video Intro", section: "video", order: 20, multiline: true, rows: 2, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Hari itu, dalam gambar bergerak." }, placeholdersEn: { "jazz-vintage": "The day itself, kept in motion." } },
  { key: "video_caption", label: "Keterangan Video", labelEn: "Video Caption", section: "video", order: 30, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Momen yang kami simpan untuk Anda" }, placeholdersEn: { "jazz-vintage": "A moment we kept for you" } },
  { key: "gift_title", label: "Judul Hadiah", labelEn: "Gift Heading", section: "gift", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Tanda Kasih" }, placeholdersEn: { "jazz-vintage": "Wedding Gift" } },
  { key: "gift_intro", label: "Pengantar Hadiah", labelEn: "Gift Intro", section: "gift", order: 20, multiline: true, rows: 3, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Doa dan kehadiran Anda adalah hadiah terindah bagi kami." }, placeholdersEn: { "jazz-vintage": "Your prayers and presence are the greatest gift to us." } },
  { key: "gift_transfer_tab", label: "Tab Transfer", labelEn: "Transfer Tab", section: "gift", order: 30, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Transfer Bank" }, placeholdersEn: { "jazz-vintage": "Bank Transfer" } },
  { key: "gift_address_tab", label: "Tab Kirim Hadiah", labelEn: "Address Tab", section: "gift", order: 40, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Kirim Hadiah" }, placeholdersEn: { "jazz-vintage": "Send a Gift" } },
  { key: "gift_transfer_lead", label: "Pengantar Transfer", labelEn: "Transfer Lead", section: "gift", order: 50, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Silakan transfer ke rekening berikut:" }, placeholdersEn: { "jazz-vintage": "Please transfer to the account below:" } },
  { key: "gift_address_lead", label: "Pengantar Alamat Hadiah", labelEn: "Address Lead", section: "gift", order: 60, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Anda juga dapat mengirim hadiah ke alamat berikut:" }, placeholdersEn: { "jazz-vintage": "You may also send a gift to this address:" } },
  { key: "copy_address_button", label: "Teks Tombol Salin Alamat", labelEn: "Copy Address Button", section: "gift", order: 70, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Salin Alamat" }, placeholdersEn: { "jazz-vintage": "Copy Address" } },
  { key: "dresscode_title", label: "Judul Dress Code", labelEn: "Dress Code Heading", section: "dresscode", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Tema Busana" }, placeholdersEn: { "jazz-vintage": "Dress Code" } },
  { key: "dresscode_kicker", label: "Label Kecil Dress Code", labelEn: "Dress Code Kicker", section: "dresscode", order: 20, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Black tie, warna hangat" }, placeholdersEn: { "jazz-vintage": "Black tie, warm tones" } },
  { key: "wishes_title", label: "Judul Ucapan", labelEn: "Wishes Heading", section: "wishes", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Doa & Ucapan" }, placeholdersEn: { "jazz-vintage": "Wishes & Prayers" } },
  { key: "wishes_intro", label: "Pengantar Ucapan", labelEn: "Wishes Intro", section: "wishes", order: 20, multiline: true, rows: 2, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Tuliskan doa dan ucapan terbaik Anda untuk kami." }, placeholdersEn: { "jazz-vintage": "Leave your best prayers and wishes for us." } },
  { key: "wishes_name_label", label: "Label Nama", labelEn: "Name Label", section: "wishes", order: 30, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Nama" }, placeholdersEn: { "jazz-vintage": "Name" } },
  { key: "wishes_name_placeholder", label: "Placeholder Nama", labelEn: "Name Placeholder", section: "wishes", order: 40, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Nama lengkap" }, placeholdersEn: { "jazz-vintage": "Full name" } },
  { key: "wishes_message_label", label: "Label Ucapan", labelEn: "Message Label", section: "wishes", order: 50, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Ucapan" }, placeholdersEn: { "jazz-vintage": "Message" } },
  { key: "wishes_message_placeholder", label: "Placeholder Ucapan", labelEn: "Message Placeholder", section: "wishes", order: 60, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Tulis doa atau ucapan Anda" }, placeholdersEn: { "jazz-vintage": "Write your prayer or wish" } },
  { key: "wishes_submit", label: "Teks Tombol Kirim Ucapan", labelEn: "Wishes Submit", section: "wishes", order: 70, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Kirim Ucapan" }, placeholdersEn: { "jazz-vintage": "Send Wishes" } },
  { key: "wishes_empty", label: "Teks Saat Belum Ada Ucapan", labelEn: "Empty Wishes", section: "wishes", order: 80, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Belum ada ucapan. Jadilah yang pertama." }, placeholdersEn: { "jazz-vintage": "No wishes yet. Be the first." } },
  { key: "inviting_title", label: "Judul Turut Mengundang", labelEn: "Inviting Heading", section: "inviting", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Turut Mengundang" }, placeholdersEn: { "jazz-vintage": "With the Blessing of" } },
  { key: "inviting_intro", label: "Pengantar Turut Mengundang", labelEn: "Inviting Intro", section: "inviting", order: 20, multiline: true, rows: 2, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Kami juga menghadirkan keluarga yang turut mengundang:" }, placeholdersEn: { "jazz-vintage": "We also present the families who extend this invitation with us:" } },
  { key: "closing_kicker", label: "Sapaan Penutup", labelEn: "Closing Kicker", section: "closing", order: 10, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Terima Kasih" }, placeholdersEn: { "jazz-vintage": "Thank You" } },
  { key: "closing_message", label: "Kalimat Penutup", labelEn: "Closing Message", section: "closing", order: 20, multiline: true, rows: 3, templates: ["jazz-vintage"], placeholders: { "jazz-vintage": "Merupakan kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu." }, placeholdersEn: { "jazz-vintage": "It is an honour and a joy for us that you would come and give us your blessing." } }
)

// Florea — the forest-garden invitation. English sample copy matches the
// component's defaults so the editor hint is exactly what the guest sees.
TEMPLATE_EXTRA_FIELDS.push(
  { key: "cover_kicker", label: "Label Kecil Sampul", labelEn: "Cover Kicker", section: "sampul", order: 10, templates: ["florea"], placeholders: { florea: "Pernikahan" }, placeholdersEn: { florea: "The Wedding Of" } },
  { key: "cover_guest_label", label: "Sapaan Tamu", labelEn: "Guest Greeting", section: "sampul", order: 11, templates: ["florea"], placeholders: { florea: "Kepada," }, placeholdersEn: { florea: "Dear," } },
  { key: "open_button", label: "Teks Tombol Buka", labelEn: "Open Button", section: "sampul", order: 20, templates: ["florea"], placeholders: { florea: "Buka Undangan" }, placeholdersEn: { florea: "Open Invitation" } },
  { key: "countdown_title", label: "Judul Hitung Mundur", labelEn: "Countdown Heading", section: "acara", order: 10, templates: ["florea"], placeholders: { florea: "Simpan Tanggal" }, placeholdersEn: { florea: "Save the Date" } },
  { key: "countdown_intro", label: "Pengantar Hitung Mundur", labelEn: "Countdown Intro", section: "acara", order: 11, templates: ["florea"], placeholders: { florea: "Menuju hari bahagia" }, placeholdersEn: { florea: "Until the day" } },
  { key: "save_date_label", label: "Teks Tombol Simpan Tanggal", labelEn: "Save the Date Button", section: "acara", order: 12, templates: ["florea"], placeholders: { florea: "Simpan ke Kalender" }, placeholdersEn: { florea: "Add to Calendar" } },
  { key: "mempelai_kicker", label: "Judul Mempelai", labelEn: "Couple Heading", section: "mempelai", order: 10, templates: ["florea"], placeholders: { florea: "Kedua Mempelai" }, placeholdersEn: { florea: "Groom & Bride" } },
  { key: "profiles_intro", label: "Pengantar Mempelai", labelEn: "Couple Intro", section: "mempelai", order: 20, multiline: true, rows: 2, templates: ["florea"], placeholders: { florea: "Dengan penuh sukacita, kami mengundang Anda untuk menyaksikan pernikahan kami" }, placeholdersEn: { florea: "The pleasure of your company is requested at the marriage of" } },
  { key: "love_story_title", label: "Judul Cerita Cinta", labelEn: "Love Story Heading", section: "cerita", order: 10, templates: ["florea"], placeholders: { florea: "Kisah Cinta Kami" }, placeholdersEn: { florea: "Our Love Story" } },
  { key: "events_title", label: "Judul Acara", labelEn: "Events Heading", section: "acara", order: 20, templates: ["florea"], placeholders: { florea: "Rangkaian Acara" }, placeholdersEn: { florea: "The Celebration" } },
  { key: "events_kicker", label: "Label Acara", labelEn: "Events Kicker", section: "acara", order: 21, templates: ["florea"], placeholders: { florea: "Sabtu, 26 Juni 2027" }, placeholdersEn: { florea: "Saturday, 26 June 2027" } },
  { key: "events_note", label: "Catatan Acara", labelEn: "Events Note", section: "acara", order: 22, multiline: true, rows: 2, templates: ["florea"], placeholders: { florea: "Kami menantikan kehadiran dan doa restu Anda." }, placeholdersEn: { florea: "We look forward to celebrating with you." } },
  { key: "maps_label", label: "Teks Tombol Peta", labelEn: "Maps Button", section: "acara", order: 23, templates: ["florea"], placeholders: { florea: "Lihat Lokasi" }, placeholdersEn: { florea: "View Location" } },
  { key: "inviting_title", label: "Judul Turut Mengundang", labelEn: "Inviting Heading", section: "inviting", order: 10, templates: ["florea"], placeholders: { florea: "Turut Mengundang" }, placeholdersEn: { florea: "With Honour" } },
  { key: "inviting_intro", label: "Pengantar Turut Mengundang", labelEn: "Inviting Intro", section: "inviting", order: 20, multiline: true, rows: 2, templates: ["florea"], placeholders: { florea: "Bersama keluarga-keluarga yang turut mengundang dalam hari bahagia kami." }, placeholdersEn: { florea: "Together with the families who extend this invitation alongside us." } },
  { key: "rundown_title", label: "Judul Rundown", labelEn: "Rundown Heading", section: "rundown", order: 10, templates: ["florea"], placeholders: { florea: "Susunan Acara" }, placeholdersEn: { florea: "The Day" } },
  { key: "rundown_kicker", label: "Label Rundown", labelEn: "Rundown Kicker", section: "rundown", order: 20, templates: ["florea"], placeholders: { florea: "Program Acara" }, placeholdersEn: { florea: "Program" } },
  { key: "rundown_intro", label: "Pengantar Rundown", labelEn: "Rundown Intro", section: "rundown", order: 30, multiline: true, rows: 2, templates: ["florea"], placeholders: { florea: "Urutan perayaan kami, dari kedatangan pertama hingga tarian terakhir." }, placeholdersEn: { florea: "The order of our celebration, from the first arrival to the last dance." } },
  { key: "dresscode_title", label: "Judul Dress Code", labelEn: "Dress Code Heading", section: "dresscode", order: 10, templates: ["florea"], placeholders: { florea: "Tema Busana" }, placeholdersEn: { florea: "Dresscode" } },
  { key: "dresscode_intro", label: "Pengantar Dress Code", labelEn: "Dress Code Intro", section: "dresscode", order: 20, multiline: true, rows: 2, templates: ["florea"], placeholders: { florea: "Kami dengan senang hati meminta Anda mengenakan palet warna kami di hari bahagia kami." }, placeholdersEn: { florea: "We kindly request our favourite people to dress in our colour palette on our special day." } },
  { key: "video_title", label: "Judul Video", labelEn: "Video Heading", section: "video", order: 10, templates: ["florea"], placeholders: { florea: "Video Prewedding" }, placeholdersEn: { florea: "Prewedding Video" } },
  { key: "video_intro", label: "Pengantar Video", labelEn: "Video Intro", section: "video", order: 20, multiline: true, rows: 2, templates: ["florea"], placeholders: { florea: "Film singkat dari hari-hari sebelum pernikahan kami." }, placeholdersEn: { florea: "A short film from the days before the wedding." } },
  { key: "livestream_title", label: "Judul Siaran Langsung", labelEn: "Livestream Heading", section: "video", order: 30, templates: ["florea"], placeholders: { florea: "Siaran Langsung" }, placeholdersEn: { florea: "Live Streaming" } },
  { key: "livestream_cta", label: "Teks Tombol Siaran Langsung", labelEn: "Livestream Button", section: "video", order: 40, templates: ["florea"], placeholders: { florea: "Siaran Langsung" }, placeholdersEn: { florea: "Live Streaming" } },
  { key: "gallery_title", label: "Judul Galeri", labelEn: "Gallery Heading", section: "galeri", order: 10, templates: ["florea"], placeholders: { florea: "Momen Kami" }, placeholdersEn: { florea: "Our Moments" } },
  { key: "gallery_intro", label: "Pengantar Galeri", labelEn: "Gallery Intro", section: "galeri", order: 20, multiline: true, rows: 2, templates: ["florea"], placeholders: { florea: "Pernikahan yang bahagia dimulai ketika kita menikah dengan orang yang kita cintai." }, placeholdersEn: { florea: "Happy marriages begin when we marry the ones we love." } },
  { key: "gift_intro_title", label: "Judul Hadiah", labelEn: "Gift Heading", section: "gift", order: 10, templates: ["florea"], placeholders: { florea: "Tanda Kasih" }, placeholdersEn: { florea: "Wedding Gift" } },
  { key: "gift_intro_description", label: "Pengantar Hadiah", labelEn: "Gift Intro", section: "gift", order: 20, multiline: true, rows: 3, templates: ["florea"], placeholders: { florea: "Kehadiran Anda adalah hadiah terbesar bagi kami. Namun jika Anda ingin memberikan tanda kasih, silakan gunakan detail di bawah ini." }, placeholdersEn: { florea: "Your presence is a present in itself. But if you do wish to give us something else, please use the details below." } },
  { key: "gift_wish", label: "Kalimat Kasih Hadiah", labelEn: "Gift Wish", section: "gift", order: 30, multiline: true, rows: 2, templates: ["florea"], placeholders: { florea: "Terima kasih atas kasih dan doa yang Anda berikan." }, placeholdersEn: { florea: "Thank you for your love and prayers." } },
  { key: "copy_account_button", label: "Teks Tombol Salin Rekening", labelEn: "Copy Number Button", section: "gift", order: 40, templates: ["florea"], placeholders: { florea: "Salin" }, placeholdersEn: { florea: "Copy" } },
  { key: "copy_address_button", label: "Teks Tombol Salin Alamat", labelEn: "Copy Address Button", section: "gift", order: 50, templates: ["florea"], placeholders: { florea: "Salin" }, placeholdersEn: { florea: "Copy" } },
  { key: "copy_account_toast", label: "Notifikasi Salin Rekening", labelEn: "Copy Number Toast", section: "gift", order: 60, templates: ["florea"], placeholders: { florea: "Nomor rekening tersalin" }, placeholdersEn: { florea: "Account number copied" } },
  { key: "copy_address_toast", label: "Notifikasi Salin Alamat", labelEn: "Copy Address Toast", section: "gift", order: 70, templates: ["florea"], placeholders: { florea: "Alamat tersalin" }, placeholdersEn: { florea: "Address copied" } },
  { key: "wishes_title", label: "Judul Ucapan", labelEn: "Wishes Heading", section: "wishes", order: 10, templates: ["florea"], placeholders: { florea: "Ucapan Terbaik" }, placeholdersEn: { florea: "Best Wishes" } },
  { key: "wishes_intro", label: "Pengantar Ucapan", labelEn: "Wishes Intro", section: "wishes", order: 20, multiline: true, rows: 2, templates: ["florea"], placeholders: { florea: "Tinggalkan ucapan dan doa terbaik Anda di sini." }, placeholdersEn: { florea: "Leave us your beautiful wishes and most sincere prayers here." } },
  { key: "wishes_name_label", label: "Label Nama Pengirim", labelEn: "Name Label", section: "wishes", order: 30, templates: ["florea"], placeholders: { florea: "Nama" }, placeholdersEn: { florea: "Name" } },
  { key: "wishes_name_placeholder", label: "Placeholder Nama", labelEn: "Name Placeholder", section: "wishes", order: 40, templates: ["florea"], placeholders: { florea: "Nama Anda" }, placeholdersEn: { florea: "Your name" } },
  { key: "wishes_message_label", label: "Label Pesan", labelEn: "Message Label", section: "wishes", order: 50, templates: ["florea"], placeholders: { florea: "Ucapan Terbaik Anda" }, placeholdersEn: { florea: "Your Best Wishes" } },
  { key: "wishes_message_placeholder", label: "Placeholder Pesan", labelEn: "Message Placeholder", section: "wishes", order: 60, templates: ["florea"], placeholders: { florea: "Tulis ucapan Anda…" }, placeholdersEn: { florea: "Write your wish…" } },
  { key: "wishes_submit", label: "Teks Tombol Kirim", labelEn: "Submit Button", section: "wishes", order: 70, templates: ["florea"], placeholders: { florea: "Kirim Ucapan" }, placeholdersEn: { florea: "Send Wishes" } },
  { key: "wishes_empty", label: "Teks Ucapan Kosong", labelEn: "Empty Wishes", section: "wishes", order: 80, templates: ["florea"], placeholders: { florea: "Belum ada ucapan. Jadilah yang pertama." }, placeholdersEn: { florea: "Be the first to leave a wish." } },
  { key: "closing_message", label: "Pesan Penutup", labelEn: "Closing Message", section: "closing", order: 20, multiline: true, rows: 4, templates: ["florea"], placeholders: { florea: "Merupakan kebahagiaan terbesar bagi kami jika Anda hadir dan membawa restu dalam babak baru ini." }, placeholdersEn: { florea: "It would be our greatest joy to have you with us as we begin this new chapter." } },
)
