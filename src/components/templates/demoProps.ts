import type { TemplateProps } from "@/types/template"
import { ASSETS } from "@/lib/assets"
import { eventLabels } from "@/lib/eventType"

const TM = "https://ylmfgorryxzpdckkebnr.supabase.co/storage/v1/object/public/media/template-media"

const DE = "/images/dark-elegance"
const BP = (name: string) => `/templates/boarding-pass/${name}`
const DE_COVERS = [
  `${DE}/cover.webp`,
  `${DE}/cover-1.webp`,
  `${DE}/cover-2.webp`,
  `${DE}/cover-3.webp`,
  `${DE}/cover-4.webp`,
  `${DE}/cover-5.webp`,
  `${DE}/cover-6.webp`,
]
const DE_COVERS_DARK_SPLIT = [
  `${DE}/cover-2.webp`,
  `${DE}/cover-1.webp`,
  `${DE}/cover.webp`,
]
const DE_COVERS_COVER2 = [
  `${DE}/cover-2.webp`,
  `${DE}/cover-1.webp`,
  `${DE}/cover.webp`,
  `${DE}/cover-3.webp`,
  `${DE}/cover-4.webp`,
  `${DE}/cover-5.webp`,
  `${DE}/cover-6.webp`,
]
const DE_GALLERY = [...DE_COVERS]

export const DEMO_PROPS_BY_CODE: Record<string, TemplateProps> = {
  "dark-split-rail": {
    slug: "demo",
    groom_name: "Albarn",
    bride_name: "Faye",
    couple_initials: "AF",
    display_name: "#AlbarnFaye2026",
    groom_full_name: "David Albarn",
    bride_full_name: "Faye Reed",
    estimated_wedding_date: "2026-10-16",
    guest_name: "Tamu Undangan",
    cover_photos: [...DE_COVERS_DARK_SPLIT],
    couple_illustration_url: `${DE}/cover.webp`,
    groom_photo_url: [`${DE}/groom.webp`],
    bride_photo_url: [`${DE}/bride.webp`],
    groom_parents: "Putra dari Bapak & Ibu Albarn",
    bride_parents: "Putri dari Bapak & Ibu Reed",
    groom_instagram: "@wedding.aksaraa",
    bride_instagram: "@wedding.aksaraa",
    opening_title: "Warmest Greetings",
    opening_description:
      "God makes everything beautiful in His time. In His perfect plan, He brought us together, nurtured love between us, and united us in the holy bond of marriage.",
    quote_text:
      "Dan di atas semuanya itu: kenakanlah kasih, sebagai pengikat yang mempersatukan dan menyempurnakan.",
    quote_source: "Kolose 3 : 14",
    sessions: [
      {
        name: "HOLY MATRIMONY",
        date: "2026-10-16",
        time: "10.00 - 12.00 WIB",
        venue: "Gereja HKBP Sukadame",
        address: "Jl. Sisingamangaraja No. 333 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
      },
      {
        name: "CEREMONY",
        date: "2026-10-16",
        time: "13.00 WIB - Selesai",
        venue: "Sopo Godang HKBP",
        address: "Jl. Gereja No. 35 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
      },
    ],
    stories: [
      {
        title: "Pertemuan Pertama",
        description:
          "Semuanya dimulai dari sebuah perkenalan sederhana yang kemudian menumbuhkan rasa nyaman satu sama lain. Waktu membawa kami saling mengenal lebih dalam.",
        image_url: `${DE}/cover.webp`,
      },
      {
        title: "Menuju Selamanya",
        description:
          "Setelah melewati banyak cerita, kami memutuskan untuk melangkah bersama. Hari ini kami mengundang Anda untuk menjadi bagian dari awal perjalanan kami.",
        image_url: `${DE}/cover-1.webp`,
      },
    ],
    gallery_photos: [...DE_GALLERY],
    video_url: "https://youtu.be/-ARVwU58l7A",
    gift_accounts: [
      { provider_name: "Bank Danamon", account_number: "903687866339", account_name: "David Albarn", type: "bank" },
      { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
    ],
    gift_address: "Jl. Sisingamangaraja No. 333, Pematangsiantar, Sumatera Utara, 21142",
    gift_address_name: "David Albarn & Faye Reed",
    track_url:
      "https://ylmfgorryxzpdckkebnr.supabase.co/storage/v1/object/public/media/user-tracks/t-1790768253171-AUD-20260930-WA0016.mp3",
    auto_play: false,
    inviting_families: [
      "Keluarga Bapak & Ibu Albarn",
      "Keluarga Bapak & Ibu Reed",
      "Keluarga Besar Kedua Mempelai",
    ],
    wedding_profile_id: "demo-wedding-profile-id",
    guest_id: "demo-guest-id",
    template_content: {
      cover_kicker: "Undangan Pernikahan",
    },
    feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  },
  "skyline-penthouse": {
    slug: "demo",
    groom_name: "Albarn",
    bride_name: "Faye",
    couple_initials: "AF",
    display_name: "#AlbarnFaye2030",
    groom_full_name: "David Albarn",
    bride_full_name: "Faye Reed",
    estimated_wedding_date: "2030-07-20",
    guest_name: "Tamu Undangan",
    cover_photos: [...DE_COVERS],
    couple_illustration_url: `${DE}/cover.webp`,
    groom_photo_url: [`${DE}/groom.webp`],
    bride_photo_url: [`${DE}/bride.webp`],
    groom_parents: "Putra dari Bapak & Ibu Albarn",
    bride_parents: "Putri dari Bapak & Ibu Reed",
    groom_instagram: "@wedding.aksaraa",
    bride_instagram: "@wedding.aksaraa",
    sessions: [
      {
        name: "Akad Nikah",
        date: "2030-07-20",
        time: "08:00 – 10:00 WIB",
        venue: "The Sky Chapel, Penthouse 48F",
        address: "Jakarta",
        maps_url: "https://maps.google.com",
      },
      {
        name: "Resepsi Pernikahan",
        date: "2030-07-20",
        time: "18:00 – 21:30 WIB",
        venue: "Grand Ballroom Penthouse",
        address: "Jakarta",
        maps_url: "https://maps.google.com",
      },
    ],
    quote_text: "Dua jiwa, satu tujuan, mengarungi samudera kehidupan bersama di bawah gemerlap cakrawala kota.",
    quote_source: "Gus Anwar",
    video_url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    stories: [
      {
        title: "First Met",
        description: "Pertemuan pertama kami di sudut hangat kedai kopi metropolitan, di mana obrolan hangat mengubah dua orang asing menjadi satu tujuan.",
        image_url: `${DE}/cover.webp`,
      },
      {
        title: "The Proposal",
        description: "Di bawah gemerlap cahaya cakrawala kota dari rooftop yang tinggi, sebuah janji terucap dan ‘Ya’ menjadi awal perjalanan abadi kami.",
        image_url: `${DE}/cover-1.webp`,
      },
    ],
    gallery_photos: [...DE_GALLERY],
    gift_accounts: [
      { provider_name: "Bank BCA", account_number: "1234-5678-90", account_name: "David Albarn", type: "bank" },
      { provider_name: "DANA", account_number: "0812-3456-7890", account_name: "Faye Reed", type: "ewallet" },
    ],
    gift_address: "Penthouse Suite 48A, The Grand Metropolitan Tower, Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan, 12190",
    gift_address_name: "David Albarn & Faye Reed",
    track_url: "https://ylmfgorryxzpdckkebnr.supabase.co/storage/v1/object/public/media/template-media/audio.mp3",
    auto_play: false,
    inviting_families: [
      "Keluarga Bapak & Ibu Albarn",
      "Keluarga Bapak & Ibu Reed",
      "Keluarga Besar Kedua Mempelai",
    ],
    feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  },
  sandhya: {
    slug: "demo",
    groom_name: "Albarn",
    bride_name: "Faye",
    couple_initials: "AF",
    display_name: "#AlbarnFaye2026",
    groom_full_name: "David Albarn",
    bride_full_name: "Faye Reed",
    estimated_wedding_date: "2026-10-16",
    guest_name: "Tamu Undangan",
    preview_mode: true,
    wedding_profile_id: "demo-wedding-profile-id",
    guest_id: "demo-guest-id",
    cover_photos: [...DE_COVERS_COVER2],
    couple_illustration_url: `${DE}/cover.webp`,
    groom_photo_url: [`${DE}/groom.webp`],
    bride_photo_url: [`${DE}/bride.webp`],
    groom_parents: "Mr. & Mrs. Albarn",
    bride_parents: "Mr. & Mrs. Reed",
    groom_instagram: "@wedding.aksaraa",
    bride_instagram: "@wedding.aksaraa",
    opening_title: "Warmest Greetings",
    opening_description:
      "With great joy and gratitude, we invite you to share in the beginning of our forever. Your presence and blessings would mean the world to us.",
    quote_text:
      "And over all these virtues put on love, which binds them all together in perfect unity.",
    quote_source: "Colossians 3 : 14",
    sessions: [
      {
        name: "Holy Matrimony",
        date: "2026-10-16",
        time: "10.00 - 12.00 WIB",
        venue: "Gereja HKBP Sukadame",
        address: "Jl. Sisingamangaraja No. 333 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
      },
      {
        name: "Reception",
        date: "2026-10-16",
        time: "13.00 WIB - Selesai",
        venue: "Sopo Godang HKBP",
        address: "Jl. Gereja No. 35 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
      },
    ],
    stories: [
      {
        title: "The First Hello",
        description:
          "It began with a simple introduction that slowly grew into a comfortable companionship. Time brought us closer and taught us to know each other deeply.",
        image_url: `${DE}/cover.webp`,
      },
      {
        title: "Toward Forever",
        description:
          "After many chapters together, we chose to walk hand in hand. Today we invite you to be part of the beginning of our journey.",
        image_url: `${DE}/cover-1.webp`,
      },
    ],
    gallery_photos: [...DE_GALLERY],
    video_url: "https://youtu.be/-ARVwU58l7A",
    gift_accounts: [
      { provider_name: "Bank Danamon", account_number: "903687866339", account_name: "David Albarn", type: "bank" },
      { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
    ],
    gift_address: "Jl. Sisingamangaraja No. 333, Pematangsiantar, Sumatera Utara, 21142",
    gift_address_name: "David Albarn & Faye Reed",
    track_url:
      "https://ylmfgorryxzpdckkebnr.supabase.co/storage/v1/object/public/media/user-tracks/t-1790768253171-AUD-20260930-WA0016.mp3",
    auto_play: false,
    inviting_families: [
      "The Albarn Family",
      "The Reed Family",
      "The Extended Families of Both",
    ],
    dresscode: {
      colors: [
        { hex: "#e8d9c5", name: "Sand" },
        { hex: "#c98f6b", name: "Terracotta" },
        { hex: "#7c5a43", name: "Cocoa" },
        { hex: "#2c241d", name: "Espresso" },
      ],
    },
    livestream: { url: "https://www.youtube.com/live/dummy-livestream-link" },
    template_content: {
      cover_apology: "Kami memohon maaf atas segala kekeliruan penulisan nama dan gelar.",
      gallery_quote: "Setiap kisah cinta itu indah, tetapi kisah kita adalah favoritku.",
      gift_intro_title: "Tanda Kasih",
      gift_intro_description:
        "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya tersedia di bawah ini.",
      closing_message:
        "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan restu pada hari pernikahan kami.",
    },
    feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  },
  imagine: {
    slug: "demo",
    groom_name: "Albarn",
    bride_name: "Faye",
    couple_initials: "AF",
    display_name: "#AlbarnFaye2026",
    groom_full_name: "David Albarn",
    bride_full_name: "Faye Reed",
    estimated_wedding_date: "2027-02-14",
    guest_name: "Tamu Undangan",
    preview_mode: true,
    wedding_profile_id: "demo-wedding-profile-id",
    guest_id: "demo-guest-id",
    cover_photos: [...DE_COVERS_COVER2],
    couple_illustration_url: `${DE}/cover.webp`,
    groom_photo_url: [`${DE}/groom.webp`],
    bride_photo_url: [`${DE}/bride.webp`],
    groom_parents: "Mr. & Mrs. Albarn",
    bride_parents: "Mr. & Mrs. Reed",
    groom_instagram: "@wedding.aksaraa",
    bride_instagram: "@wedding.aksaraa",
    opening_title: "Warmest Greetings",
    opening_description:
      "With great joy and gratitude, we invite you to share in the beginning of our forever. Your presence and blessings would mean the world to us.",
    quote_text:
      "And over all these virtues put on love, which binds them all together in perfect unity.",
    quote_source: "Colossians 3 : 14",
    sessions: [
      {
        name: "Holy Matrimony",
        date: "2027-02-14",
        time: "10.00 - 12.00 WIB",
        venue: "Gereja HKBP Sukadame",
        address: "Jl. Sisingamangaraja No. 333 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
      },
      {
        name: "Reception",
        date: "2027-02-14",
        time: "13.00 WIB - Selesai",
        venue: "Sopo Godang HKBP",
        address: "Jl. Gereja No. 35 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
      },
    ],
    stories: [
      {
        title: "The First Hello",
        description:
          "It began with a simple introduction that slowly grew into a comfortable companionship. Time brought us closer and taught us to know each other deeply.",
        image_url: `${DE}/cover.webp`,
      },
      {
        title: "Toward Forever",
        description:
          "After many chapters together, we chose to walk hand in hand. Today we invite you to be part of the beginning of our journey.",
        image_url: `${DE}/cover-1.webp`,
      },
    ],
    gallery_photos: [...DE_GALLERY],
    video_url: "https://youtu.be/-ARVwU58l7A",
    gift_accounts: [
      { provider_name: "Bank Danamon", account_number: "903687866339", account_name: "David Albarn", type: "bank" },
      { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
    ],
    gift_address: "Jl. Sisingamangaraja No. 333, Pematangsiantar, Sumatera Utara, 21142",
    gift_address_name: "David Albarn & Faye Reed",
    track_url:
      "https://ylmfgorryxzpdckkebnr.supabase.co/storage/v1/object/public/media/user-tracks/t-1790768253171-AUD-20260930-WA0016.mp3",
    auto_play: false,
    inviting_families: [
      "The Albarn Family",
      "The Reed Family",
      "The Extended Families of Both",
    ],
    dresscode: {
      colors: [
        { hex: "#e8d9c5", name: "Sand" },
        { hex: "#c98f6b", name: "Terracotta" },
        { hex: "#7c5a43", name: "Cocoa" },
        { hex: "#2c241d", name: "Espresso" },
      ],
    },
    livestream: { url: "https://www.youtube.com/live/dummy-livestream-link" },
    template_content: {
      couple_description: "With the blessing of our families, we cordially invite you to the wedding of",
      gift_intro_title: "Wedding Gift",
      gift_intro_description:
        "Your presence is the greatest gift to us. If you would like to send another token of love, please use the details below:",
      love_story_title: "Our Love Story",
      gallery_title: "Gallery Of Us",
      wishes_intro: "Leave a message of love and a prayer for Albarn & Faye.",
      closing_message:
        "From the bottom of our hearts we just want to thank you for being part of our big day. We are extremely lucky to have each of you in our lives and honored you could be here with us.",
    },
    feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  },
  evermore: {
    slug: "demo",
    groom_name: "David",
    bride_name: "Faye",
    couple_initials: "DF",
    display_name: "#DavidFaye2026",
    groom_full_name: "David Albarn",
    bride_full_name: "Faye Reed",
    estimated_wedding_date: "2026-10-16",
    guest_name: "Tamu Undangan",
    preview_mode: true,
    wedding_profile_id: "demo-wedding-profile-id",
    guest_id: "demo-guest-id",
    cover_photos: [`${DE}/bride-child.webp`, `${DE}/groom-child.webp`],
    couple_illustration_url: `${DE}/cover.webp`,
    groom_photo_url: [`${DE}/groom.webp`],
    bride_photo_url: [`${DE}/bride.webp`],
    groom_parents: "Putra dari Bapak & Ibu Albarn",
    bride_parents: "Putri dari Bapak & Ibu Reed",
    groom_instagram: "@wedding.aksaraa",
    bride_instagram: "@wedding.aksaraa",
    opening_title: "Dear,",
    opening_description:
      "With great respect, we cordially invite you to celebrate our wedding day with us.",
    quote_text:
      "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan diantaramu rasa kasih dan sayang.",
    quote_source: "QS. Ar-Rum : 21",
    sessions: [
      {
        name: "Akad Nikah",
        date: "2026-10-16",
        time: "09:00 - 11:00 WIB",
        venue: "Masjid Al-Barkah",
        address: "Jl. Kemang Raya No. 12, RT 03/RW 02, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
        maps_url: "https://maps.google.com/?q=Masjid+Al-Barkah",
      },
      {
        name: "Resepsi",
        date: "2026-10-16",
        time: "12:00 - 15:00 WIB",
        venue: "The Garden Hall Kemang",
        address: "Jl. Pangeran Antasari No. 18, RT 05/RW 06, Cilandak Barat, Cilandak, Jakarta Selatan 12430",
        maps_url: "https://maps.google.com/?q=The+Garden+Hall+Kemang",
      },
    ],
    stories: [
      {
        title: "How We Met",
        description:
          "A chance meeting at a friend's gathering in the old town. One long conversation over coffee turned a quiet afternoon into the start of everything.",
        image_url: `${DE}/cover.webp`,
      },
      {
        title: "Falling in Love",
        description:
          "Slow walks, shared playlists, and letters we still keep. Somewhere between the laughter and the silences, we simply knew.",
        image_url: `${DE}/cover-1.webp`,
      },
      {
        title: "Growing Together",
        description:
          "We learned to choose each other through busy days, small surprises, and every imperfect little adventure.",
        image_url: `${DE}/cover-2.webp`,
      },
      {
        title: "Forever Starts Here",
        description:
          "Now we are ready for the next chapter, with the same laughter and a little more room for all our dreams.",
        image_url: `${DE}/cover-3.webp`,
      },
    ],
    gallery_photos: [...DE_GALLERY],
    video_url: "https://youtu.be/-ARVwU58l7A",
    dresscode: {
      title: "Dress Code",
      description:
        "We would be delighted if you could dress in these tones - earthy maroon, dusty rose, gold & sage.",
      colors: [
        { hex: "#8a2822", name: "Maroon" },
        { hex: "#b5746b", name: "Dusty Rose" },
        { hex: "#b08a4f", name: "Gold" },
        { hex: "#8a9a7b", name: "Sage" },
        { hex: "#f2ede7", name: "Cream" },
      ],
    },
    livestream: {
      title: "Join Us Online",
      description:
        "Can't make it in person? Join the live stream and celebrate this lovely day with us from wherever you are.",
      buttonLabel: "Watch Live Stream",
      url: "https://www.youtube.com/live/dummy-livestream-link",
    },
    gift_accounts: [
      { provider_name: "Bank Central Asia (BCA)", account_number: "1234 5678 9012", account_name: "Faye Reed", type: "bank" },
      { provider_name: "Bank Mandiri", account_number: "0987 6543 2100", account_name: "David Albarn", type: "bank" },
    ],
    gift_address: "Jl. Melati No. 10, Menteng, Jakarta Pusat 10310",
    gift_address_name: "David Albarn & Faye Reed",
    track_url: ASSETS.defaultMusic,
    auto_play: false,
    inviting_families: [
      "Keluarga Bapak & Ibu Albarn",
      "Keluarga Bapak & Ibu Reed",
      "Keluarga Besar Kedua Mempelai",
    ],
    template_content: {
      cover_kicker: "Dua Insan Ini\nAkan Menikah",
      profiles_intro: "Dua hati, satu playlist, dan nol kesepakatan soal mau makan apa.",
      story_intro: "Dari pertemuan tak sengaja hingga seumur hidup saling memilih.",
      gallery_intro:
        "Beberapa bingkai yang telah kami lalui bersama, tersimpan seperti foto lama di album keluarga.",
      gallery_quote: "Di antara sapaan pertama dan setiap hari esok, kami menemukan selamanya.",
      gift_intro_title: "Hadiah Pernikahan",
      gift_intro_description:
        "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya dapat ditemukan di bawah ini.",
      wishes_intro: "Tinggalkan beberapa harapan dan doa untuk kedua mempelai.",
      closing_message:
        "Merupakan suatu kehormatan dapat berbagi hari ini dengan Anda, dan terus menulis kisah kami dikelilingi orang-orang yang kami cintai.",
    },
    feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  },
  "nihara-mist": {
    slug: "demo",
    groom_name: "Albarn",
    bride_name: "Faye",
    couple_initials: "AF",
    display_name: "#AlbarnFaye2026",
    groom_full_name: "David Albarn",
    bride_full_name: "Faye Reed",
    estimated_wedding_date: "2026-10-16",
    guest_name: "Tamu Undangan",
    wedding_profile_id: "demo-wedding-profile-id",
    guest_id: "demo-guest-id",
    cover_photos: [...DE_COVERS_COVER2],
    couple_illustration_url: `${DE}/cover.webp`,
    groom_photo_url: [`${DE}/groom.webp`],
    bride_photo_url: [`${DE}/bride.webp`],
    groom_parents: "Putra dari Bapak & Ibu Albarn",
    bride_parents: "Putri dari Bapak & Ibu Reed",
    groom_instagram: "@wedding.aksaraa",
    bride_instagram: "@wedding.aksaraa",
    opening_title: "Warmest Greetings",
    opening_description:
      "Assalamu'alaikum warahmatullahi wabarakatuh. Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta'ala, InsyaaAllah kami akan menyelenggarakan acara pernikahan kami.",
    quote_text:
      "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.",
    quote_source: "QS Ar-Rum : 21",
    sessions: [
      {
        name: "Akad Nikah",
        date: "2026-10-16",
        time: "07.30 - 09.30 WIB",
        venue: "Santika Premiere Dyandra Hotel",
        address: "Jl. Kapten Maulana Lubis No.7, Petisah Tengah, Kota Medan, Sumatera Utara 20111.",
        maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
      },
      {
        name: "Resepsi",
        date: "2026-10-16",
        time: "11.00 - 17.00 WIB",
        venue: "Santika Premiere Dyandra Hotel",
        address: "Jl. Kapten Maulana Lubis No.7, Petisah Tengah, Kota Medan, Sumatera Utara 20111.",
        maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
      },
    ],
    stories: [
      {
        title: "Pertemuan Pertama",
        description:
          "Semuanya dimulai dari sebuah perkenalan sederhana yang kemudian menumbuhkan rasa nyaman satu sama lain. Waktu membawa kami saling mengenal lebih dalam.",
        image_url: `${DE}/cover.webp`,
      },
      {
        title: "Menuju Selamanya",
        description:
          "Setelah melewati banyak cerita, kami memutuskan untuk melangkah bersama. Hari ini kami mengundang Anda untuk menjadi bagian dari awal perjalanan kami.",
        image_url: `${DE}/cover-1.webp`,
      },
    ],
    gallery_photos: [...DE_GALLERY],
    video_url: "https://youtu.be/-ARVwU58l7A",
    gift_accounts: [
      { provider_name: "Bank Danamon", account_number: "903687866339", account_name: "David Albarn", type: "bank" },
      { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
    ],
    gift_address: "Jl. Pahlawan No. 123, Medan 20111",
    gift_address_name: "David Albarn & Faye Reed",
    track_url: "https://ylmfgorryxzpdckkebnr.supabase.co/storage/v1/object/public/media/template-media/audio.mp3",
    auto_play: true,
    inviting_families: [
      "Keluarga Bapak & Ibu Albarn",
      "Keluarga Bapak & Ibu Reed",
      "Keluarga Besar Kedua Mempelai",
    ],
    feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  },
  "piano-garden": {
    slug: "demo",
    groom_name: "Albarn",
    bride_name: "Faye",
    couple_initials: "AF",
    display_name: "#AlbarnFaye2026",
    groom_full_name: "David Albarn",
    bride_full_name: "Faye Reed",
    estimated_wedding_date: "2026-10-16",
    guest_name: "Tamu Undangan",
    preview_mode: true,
    wedding_profile_id: "demo-wedding-profile-id",
    guest_id: "demo-guest-id",
    cover_photos: [...DE_COVERS_COVER2],
    groom_photo_url: [`${DE}/groom.webp`],
    bride_photo_url: [`${DE}/bride.webp`],
    couple_illustration_url: `${DE}/cover.webp`,
    groom_parents: "Mr. & Mrs. Albarn",
    bride_parents: "Mr. & Mrs. Reed",
    groom_instagram: "@wedding.aksaraa",
    bride_instagram: "@wedding.aksaraa",
    opening_title: "Warmest Greetings",
    opening_description:
      "With great joy and gratitude, we invite you to share in the beginning of our forever. Your presence and blessings would mean the world to us.",
    quote_text:
      "And over all these virtues put on love, which binds them all together in perfect unity.",
    quote_source: "Colossians 3 : 14",
    sessions: [
      {
        name: "Holy Matrimony",
        date: "2026-10-16",
        time: "10.00 - 12.00 WIB",
        venue: "Gereja HKBP Sukadame",
        address: "Jl. Sisingamangaraja No. 333 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
      },
      {
        name: "Reception",
        date: "2026-10-16",
        time: "13.00 WIB - Selesai",
        venue: "Sopo Godang HKBP",
        address: "Jl. Gereja No. 35 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
      },
    ],
    stories: [
      {
        title: "The First Hello",
        description:
          "It began with a simple introduction that slowly grew into a comfortable companionship. Time brought us closer and taught us to know each other deeply.",
      },
      {
        title: "Toward Forever",
        description:
          "After many chapters together, we chose to walk hand in hand. Today we invite you to be part of the beginning of our journey.",
      },
    ],
    gallery_photos: [...DE_GALLERY, `${DE}/bride.webp`, `${DE}/groom.webp`],
    video_url: "https://youtu.be/-ARVwU58l7A",
    dresscode: {
      colors: [
        { hex: "#e8d9c5", name: "Sand" },
        { hex: "#c98f6b", name: "Terracotta" },
        { hex: "#7c5a43", name: "Cocoa" },
        { hex: "#2c241d", name: "Espresso" },
      ],
    },
    livestream: { url: "https://www.youtube.com/live/dummy-livestream-link" },
    gift_accounts: [
      { provider_name: "Bank Danamon", account_number: "903687866339", account_name: "David Albarn", type: "bank" },
      { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
    ],
    gift_address: "Jl. Sisingamangaraja No. 333, Pematangsiantar, Sumatera Utara, 21142",
    gift_address_name: "David Albarn & Faye Reed",
    track_url: ASSETS.defaultMusic,
    auto_play: false,
    inviting_families: [
      "The Albarn Family",
      "The Reed Family",
      "The Extended Families of Both",
    ],
    template_content: {
      cover_apology: "Kami memohon maaf atas segala kekeliruan penulisan nama dan gelar.",
      gallery_quote: "Setiap kisah cinta itu indah, tetapi kisah kita adalah favoritku.",
      gift_intro_title: "Tanda Kasih",
      gift_intro_description:
        "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya tersedia di bawah ini.",
      closing_message:
        "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan restu pada hari pernikahan kami.",
    },
    feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  },
  "altar-garden": {
    slug: "demo",
    groom_name: "Albarn",
    bride_name: "Faye",
    couple_initials: "AF",
    display_name: "#AlbarnFaye2026",
    groom_full_name: "David Albarn",
    bride_full_name: "Faye Reed",
    estimated_wedding_date: "2026-10-16",
    guest_name: "Tamu Undangan",
    preview_mode: true,
    wedding_profile_id: "demo-wedding-profile-id",
    guest_id: "demo-guest-id",
    cover_photos: [...DE_COVERS_COVER2],
    groom_photo_url: [`${DE}/groom.webp`],
    bride_photo_url: [`${DE}/bride.webp`],
    couple_illustration_url: `${DE}/cover.webp`,
    groom_parents: "Mr. & Mrs. Albarn",
    bride_parents: "Mr. & Mrs. Reed",
    groom_instagram: "@wedding.aksaraa",
    bride_instagram: "@wedding.aksaraa",
    opening_title: "Warmest Greetings",
    opening_description:
      "With great joy and gratitude, we invite you to share in the beginning of our forever. Your presence and blessings would mean the world to us.",
    quote_text:
      "And over all these virtues put on love, which binds them all together in perfect unity.",
    quote_source: "Colossians 3 : 14",
    sessions: [
      {
        name: "Holy Matrimony",
        date: "2026-10-16",
        time: "10.00 - 12.00 WIB",
        venue: "Gereja HKBP Sukadame",
        address: "Jl. Sisingamangaraja No. 333 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
      },
      {
        name: "Reception",
        date: "2026-10-16",
        time: "13.00 WIB - Selesai",
        venue: "Sopo Godang HKBP",
        address: "Jl. Gereja No. 35 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
      },
    ],
    stories: [
      {
        title: "The First Hello",
        description:
          "It began with a simple introduction that slowly grew into a comfortable companionship. Time brought us closer and taught us to know each other deeply.",
      },
      {
        title: "Toward Forever",
        description:
          "After many chapters together, we chose to walk hand in hand. Today we invite you to be part of the beginning of our journey.",
      },
    ],
    gallery_photos: [...DE_GALLERY, `${DE}/bride.webp`, `${DE}/groom.webp`],
    video_url: "https://youtu.be/-ARVwU58l7A",
    dresscode: {
      colors: [
        { hex: "#e8d9c5", name: "Sand" },
        { hex: "#c98f6b", name: "Terracotta" },
        { hex: "#7c5a43", name: "Cocoa" },
        { hex: "#2c241d", name: "Espresso" },
      ],
    },
    livestream: { url: "https://www.youtube.com/live/dummy-livestream-link" },
    gift_accounts: [
      { provider_name: "Bank Danamon", account_number: "903687866339", account_name: "David Albarn", type: "bank" },
      { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
    ],
    gift_address: "Jl. Sisingamangaraja No. 333, Pematangsiantar, Sumatera Utara, 21142",
    gift_address_name: "David Albarn & Faye Reed",
    track_url: ASSETS.defaultMusic,
    auto_play: false,
    inviting_families: [
      "The Albarn Family",
      "The Reed Family",
      "The Extended Families of Both",
    ],
    template_content: {
      cover_apology: "Kami memohon maaf atas segala kekeliruan penulisan nama dan gelar.",
      gallery_quote: "Setiap kisah cinta itu indah, tetapi kisah kita adalah favoritku.",
      gift_intro_title: "Tanda Kasih",
      gift_intro_description:
        "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya tersedia di bawah ini.",
      closing_message:
        "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan restu pada hari pernikahan kami.",
    },
    feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  },
}

DEMO_PROPS_BY_CODE["sandhya-ivory"] = {
  ...DEMO_PROPS_BY_CODE.sandhya,
  estimated_wedding_date: "2027-10-16",
  display_name: "#AlbarnFaye2027",
  guest_name: "Guest",
  language: "en",
  sessions: (DEMO_PROPS_BY_CODE.sandhya.sessions || []).map((session) => ({ ...session, date: "2027-10-16" })),
  template_content: {
    cover_apology: "We apologize for any error in the writing of names & titles.",
    gallery_quote: "Every love story is beautiful, but ours is my favorite.",
    gallery_title: "Gallery",
    gallery_intro: "A glimpse of the moments we hold closest.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description: "Your presence is the greatest gift. If you would like to send a token of love, the details are available below.",
    closing_message: "It is an honor and a joy for us if you would be pleased to attend and give your blessing on our wedding day.",
    dresscode_title: "Dress Code",
    countdown_title: "Counting Down",
    save_date_label: "Save the Date",
    opening_kicker: "With Joy",
    love_story_title: "Our Love Story",
    inviting_title: "With the Blessing of",
    wishes_title: "Wishes & Prayers",
    wishes_intro: "Leave a message of love and a prayer for Albarn & Faye.",
  },
}

DEMO_PROPS_BY_CODE["adat-melayu"] = {
  ...DEMO_PROPS_BY_CODE["altar-garden"],
  slug: "demo",
  groom_name: "Ridho",
  bride_name: "Aisyah",
  couple_initials: "RA",
  display_name: "#RidhoAisyah2027",
  groom_full_name: "Ridho Pratama",
  bride_full_name: "Aisyah Nurhaliza",
  groom_parents: "Putra dari Bapak H. Abdul Rahman & Ibu Hj. Siti Aminah",
  bride_parents: "Putri dari Bapak H. Muhammad Yusuf & Ibu Hj. Khadijah",
  groom_instagram: "@ridho.pratama",
  bride_instagram: "@aisyah.nurhaliza",
  estimated_wedding_date: "2027-12-31",
  quote_text:
    "Bismillahirrahmanirrahim. Semoga Allah SWT senantiasa melimpahkan keberkahan, kasih, dan keharmonisan dalam perjalanan kami.",
  quote_source: "Doa Pernikahan Adat Melayu",
  sessions: [
    {
      name: "Akad Nikah",
      date: "2027-12-31",
      time: "08.00 - 10.00 WIB",
      venue: "Balai Adat Melayu",
      address:
        "Jl. Hang Tuah No. 7, Kompleks Bandar Seni Raja Ali Haji, Kelurahan Sumahilang, Kecamatan Pekanbaru Kota, Kota Pekanbaru, Riau 28111",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Resepsi Pernikahan",
      date: "2027-12-31",
      time: "11.00 - 14.00 WIB",
      venue: "Balai Adat Melayu",
      address:
        "Jl. Hang Tuah No. 7, Kompleks Bandar Seni Raja Ali Haji, Kelurahan Sumahilang, Kecamatan Pekanbaru Kota, Kota Pekanbaru, Riau 28111",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "Pertama Bertemu",
      description:
        "Kami pertama kali bertemu dalam sebuah acara keluarga di Pekanbaru. Sebuah sapaan sederhana menjadi awal dari kisah yang tidak pernah kami duga.",
    },
    {
      title: "Melangkah Bersama",
      description:
        "Dari hari-hari yang sederhana, kami belajar untuk tumbuh bersama dan menemukan rumah dalam diri satu sama lain.",
    },
    {
      title: "Memantapkan Hati",
      description:
        "Dengan doa dan restu kedua keluarga, kami memantapkan hati untuk mengikat janji pernikahan.",
    },
    {
      title: "Hari Pernikahan",
      description:
        "Dengan penuh syukur, kami memulai perjalanan membangun keluarga kecil. Semoga keberkahan menyertai setiap langkah kami.",
    },
  ],
  gift_accounts: [
    { provider_name: "Bank Mandiri", account_number: "1230009876543", account_name: "Ridho Pratama", type: "bank" },
    { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Aisyah Nurhaliza", type: "bank" },
  ],
  gift_address:
    "Jl. Hang Tuah No. 7, Kompleks Bandar Seni Raja Ali Haji, Kelurahan Sumahilang, Kecamatan Pekanbaru Kota, Kota Pekanbaru, Riau 28111",
  gift_address_name: "Ridho & Aisyah",
  inviting_families: [
    "Keluarga Besar Bapak H. Abdul Rahman",
    "Keluarga Besar Ibu Hj. Siti Aminah",
    "Keluarga Besar Bapak H. Muhammad Yusuf",
    "Keluarga Besar Ibu Hj. Khadijah",
  ],
  track_url: "/templates/adat-melayu/selamat-pengantin-baru.mp3",
  template_content: {
    cover_apology: "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
    gallery_intro: "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
    gallery_quote: "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
    gift_intro_title: "Love Gift",
    gift_intro_description:
      "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
    wishes_intro:
      "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
    closing_message:
      "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
    profiles_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
    events_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Melayu kami:",
  },
  rundown_visible: true,
  contacts_visible: true,
  rundown: [
    { time: "11.30 pagi", description: "Tamu tiba ke venue" },
    { time: "12.00 siang", description: "Kedatangan pengantin" },
    { time: "12.15 siang", description: "Makan bersama tamu" },
    { time: "1.30 siang", description: "Ucapan dan doa restu" },
    { time: "2.00 siang", description: "Sesi foto bersama tamu" },
  ],
  contacts: [
    { name: "Rizky Pratama", description: "Keluarga Mempelai Pria", whatsapp: "+62 812 3456 7890" },
    { name: "Dewi Anggraini", description: "Keluarga Mempelai Wanita", whatsapp: "+62 812 9876 5432" },
  ],
}

DEMO_PROPS_BY_CODE["adat-bugis"] = {
  ...DEMO_PROPS_BY_CODE["adat-melayu"],
  slug: "demo",
  groom_name: "Andi",
  bride_name: "Nurul",
  couple_initials: "AN",
  display_name: "#AndiNurul2027",
  groom_full_name: "Andi Muh. Fadhil Pratama",
  bride_full_name: "Nurul Aisyah Ramadhani",
  groom_parents: "Putra dari Bapak H. Andi Muhammad Idris & Ibu Hj. Andi Nurhayati",
  bride_parents: "Putri dari Bapak H. Abdul Karim & Ibu Hj. Siti Rahmah",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  quote_source: "Doa Pernikahan Adat Bugis",
  sessions: [
    {
      name: "Mappacci",
      date: "2027-12-31",
      time: "08.00 - 10.00 WITA",
      venue: "Balai Adat Bugis",
      address: "Jl. Sultan Hasanuddin No. 12, Makassar, Sulawesi Selatan",
      maps_url: "https://maps.google.com/?q=Balai+Adat+Bugis+Makassar",
    },
    {
      name: "Resepsi Pernikahan",
      date: "2027-12-31",
      time: "11.00 - 14.00 WITA",
      venue: "Balai Adat Bugis",
      address: "Jl. Sultan Hasanuddin No. 12, Makassar, Sulawesi Selatan",
      maps_url: "https://maps.google.com/?q=Balai+Adat+Bugis+Makassar",
    },
  ],
  stories: [
    {
      title: "Pertemuan Pertama",
      description:
        "Kami pertama kali bertemu dalam sebuah acara keluarga di Makassar. Sebuah sapaan sederhana menjadi awal dari kisah yang tidak pernah kami duga.",
    },
    {
      title: "Melangkah Bersama",
      description:
        "Dari hari-hari sederhana, kami belajar tumbuh bersama dan menemukan rumah dalam diri satu sama lain.",
    },
    {
      title: "Memantapkan Hati",
      description:
        "Dengan doa dan restu kedua keluarga, serta adat Bugis yang menyatukan kami, kami memantapkan hati untuk menikah.",
    },
    {
      title: "Hari Pernikahan",
      description:
        "Dengan penuh syukur, kami memulai perjalanan membangun keluarga kecil. Semoga keberkahan menyertai setiap langkah kami.",
    },
  ],
  gift_accounts: [
    { provider_name: "Bank Mandiri", account_number: "1230009876543", account_name: "Andi Muh. Fadhil Pratama", type: "bank" },
    { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Nurul Aisyah Ramadhani", type: "bank" },
  ],
  gift_address: "Jl. Sultan Hasanuddin No. 12, Makassar, Sulawesi Selatan",
  gift_address_name: "Andi & Nurul",
  inviting_families: [
    "Keluarga Besar Bapak H. Andi Muhammad Idris",
    "Keluarga Besar Ibu Hj. Andi Nurhayati",
    "Keluarga Besar Bapak H. Abdul Karim",
    "Keluarga Besar Ibu Hj. Siti Rahmah",
  ],
  track_url: "/templates/adat-bugis/mula-macenning.mp3",
  template_content: {
    cover_apology: "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
    gallery_intro: "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
    gallery_quote: "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
    gift_intro_title: "Love Gift",
    gift_intro_description:
      "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
    wishes_intro:
      "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
    closing_message:
      "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
    profiles_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
    events_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Bugis kami:",
  },
}

DEMO_PROPS_BY_CODE["traditional-bugis-pinishi"] = {
  ...DEMO_PROPS_BY_CODE["adat-bugis"],
  slug: "demo",
  groom_name: "Andi",
  bride_name: "Nurul",
  couple_initials: "AN",
  display_name: "#AndiNurul2027",
  groom_full_name: "Andi Muh. Fadhil Pratama",
  bride_full_name: "Nurul Aisyah Ramadhani",
  groom_parents: "Putra dari Bapak H. Andi Muhammad Idris & Ibu Hj. Andi Nurhayati",
  bride_parents: "Putri dari Bapak H. Abdul Karim & Ibu Hj. Siti Rahmah",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  quote_source: "Doa Pernikahan Adat Bugis",
  cover_photos: [
    "/templates/traditional-bugis-pinishi/pembuka.webp",
    "/templates/traditional-bugis-pinishi/galeri-1.webp",
    "/templates/traditional-bugis-pinishi/galeri-2.webp",
  ],
  gallery_photos: [
    "/templates/traditional-bugis-pinishi/galeri-1.webp",
    "/templates/traditional-bugis-pinishi/galeri-2.webp",
    "/templates/traditional-bugis-pinishi/galeri-3.webp",
    "/templates/traditional-bugis-pinishi/galeri-4.webp",
  ],
  groom_photo_url: "/templates/traditional-bugis-pinishi/pria.webp",
  bride_photo_url: "/templates/traditional-bugis-pinishi/wanita.webp",
  track_url: "/templates/traditional-bugis-pinishi/music.mp3",
  wedding_profile_id: "demo-wedding-profile-id",
  guest_id: "demo-guest-id",
  preview_mode: true,
}

DEMO_PROPS_BY_CODE["adat-dayak"] = {
  ...DEMO_PROPS_BY_CODE["adat-melayu"],
  slug: "demo",
  groom_name: "Andi",
  bride_name: "Nurul",
  couple_initials: "AN",
  display_name: "#AndiNurul2027",
  groom_full_name: "Andi Muh. Fadhil Pratama",
  bride_full_name: "Nurul Aisyah Ramadhani",
  groom_parents: "Putra dari Bapak H. Andi Muhammad Idris & Ibu Hj. Andi Nurhayati",
  bride_parents: "Putri dari Bapak H. Abdul Karim & Ibu Hj. Siti Rahmah",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  quote_source: "Doa Pernikahan Adat Dayak",
  sessions: [
    {
      name: "Penerimaan / Siaga",
      date: "2027-12-31",
      time: "14.00 - 16.00 WITA",
      venue: "Rumah Betang Dayak",
      address: "Jl. Tjilik Riwut No. 7, Palangka Raya, Kalimantan Tengah",
      maps_url: "https://maps.google.com/?q=Rumah+Betang+Dayak+Palangka+Raya",
    },
    {
      name: "Akad Nikah",
      date: "2027-12-31",
      time: "16.30 - 18.00 WITA",
      venue: "Rumah Betang Dayak",
      address: "Jl. Tjilik Riwut No. 7, Palangka Raya, Kalimantan Tengah",
      maps_url: "https://maps.google.com/?q=Rumah+Betang+Dayak+Palangka+Raya",
    },
    {
      name: "Resepsi Pernikahan",
      date: "2027-12-31",
      time: "19.00 - 21.00 WITA",
      venue: "Rumah Betang Dayak",
      address: "Jl. Tjilik Riwut No. 7, Palangka Raya, Kalimantan Tengah",
      maps_url: "https://maps.google.com/?q=Rumah+Betang+Dayak+Palangka+Raya",
    },
  ],
  stories: [
    {
      title: "Pertama Bertemu",
      description:
        "Kami pertama kali bertemu dalam sebuah acara keluarga di Palangka Raya. Sebuah sapaan sederhana menjadi awal dari kisah yang tidak pernah kami duga.",
    },
    {
      title: "Melangkah Bersama",
      description:
        "Dari hari-hari yang sederhana, kami belajar untuk tumbuh bersama dan menemukan rumah dalam diri satu sama lain.",
    },
    {
      title: "Memantapkan Hati",
      description:
        "Dengan doa dan restu kedua keluarga, serta adat Dayak yang menyatukan kami, kami memantapkan hati untuk mengikat janji pernikahan.",
    },
    {
      title: "Hari Pernikahan",
      description:
        "Dengan penuh syukur, kami memulai perjalanan membangun keluarga kecil. Semoga keberkahan menyertai setiap langkah kami.",
    },
  ],
  gift_accounts: [
    { provider_name: "Bank Mandiri", account_number: "1230009876543", account_name: "Andi Muh. Fadhil Pratama", type: "bank" },
    { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Nurul Aisyah Ramadhani", type: "bank" },
  ],
  gift_address: "Jl. Tjilik Riwut No. 7, Palangka Raya, Kalimantan Tengah",
  gift_address_name: "Andi & Nurul",
  inviting_families: [
    "Keluarga Besar Bapak H. Andi Muhammad Idris",
    "Keluarga Besar Ibu Hj. Andi Nurhayati",
    "Keluarga Besar Bapak H. Abdul Karim",
    "Keluarga Besar Ibu Hj. Siti Rahmah",
  ],
  track_url: "/templates/adat-dayak/purnawandi-wawan-tabayang.mp3",
  template_content: {
    cover_apology: "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
    gallery_intro: "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
    gallery_quote: "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
    gift_intro_title: "Love Gift",
    gift_intro_description:
      "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
    wishes_intro:
      "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
    closing_message:
      "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
    profiles_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
    events_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Dayak kami:",
  },
}

DEMO_PROPS_BY_CODE["adat-banjar"] = {
  ...DEMO_PROPS_BY_CODE["adat-melayu"],
  slug: "demo",
  groom_name: "Joseph",
  bride_name: "Sandhya",
  couple_initials: "SJ",
  display_name: "#SandhyaJoseph2027",
  groom_full_name: "Joseph Alexander Wicaksana",
  bride_full_name: "Sandhya Kirana Adiwijaya",
  groom_parents: "Putra dari Bapak Muhammad Yusuf & Ibu Siti Khadijah",
  bride_parents: "Putri dari Bapak Ahmad Fadillah & Ibu Nur Aisyah",
  groom_instagram: "@joseph.alexander",
  bride_instagram: "@sandhya.kirana",
  quote_source: "Doa Pernikahan Adat Banjar",
  sessions: [
    {
      name: "Akad Nikah",
      date: "2027-12-31",
      time: "08.00 - 10.00 WIB",
      venue: "Rumah Bubungan Tinggi Banjar",
      address: "Jl. Ahmad Yani No. 7, Banjarbaru, Kalimantan Selatan",
      maps_url: "https://maps.google.com/?q=Rumah+Bubungan+Tinggi+Banjar+Banjarmasin",
    },
    {
      name: "Resepsi Pernikahan",
      date: "2027-12-31",
      time: "11.00 - 14.00 WIB",
      venue: "Rumah Bubungan Tinggi Banjar",
      address: "Jl. Ahmad Yani No. 7, Banjarbaru, Kalimantan Selatan",
      maps_url: "https://maps.google.com/?q=Rumah+Bubungan+Tinggi+Banjar+Banjarmasin",
    },
  ],
  stories: [
    {
      title: "Pertama Bertemu",
      description:
        "Kami pertama kali bertemu dalam sebuah acara keluarga di Banjarmasin. Sebuah sapaan sederhana menjadi awal dari kisah yang tidak pernah kami duga.",
    },
    {
      title: "Melangkah Bersama",
      description:
        "Dari hari-hari yang sederhana, kami belajar untuk tumbuh bersama dan menemukan rumah dalam diri satu sama lain.",
    },
    {
      title: "Memantapkan Hati",
      description:
        "Dengan doa dan restu kedua keluarga, serta adat Banjar yang menyatukan kami, kami memantapkan hati untuk mengikat janji pernikahan.",
    },
    {
      title: "Hari Pernikahan",
      description:
        "Dengan penuh syukur, kami memulai perjalanan membangun keluarga kecil. Semoga keberkahan menyertai setiap langkah kami.",
    },
  ],
  gift_accounts: [
    { provider_name: "Bank Mandiri", account_number: "1230009876543", account_name: "Joseph Alexander Wicaksana", type: "bank" },
    { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Sandhya Kirana Adiwijaya", type: "bank" },
  ],
  gift_address: "Jl. Ahmad Yani No. 7, Banjarbaru, Kalimantan Selatan",
  gift_address_name: "Joseph & Sandhya",
  inviting_families: [
    "Keluarga Bapak Muhammad Yusuf",
    "Keluarga Ibu Siti Khadijah",
    "Keluarga Bapak Ahmad Fadillah",
    "Keluarga Ibu Nur Aisyah",
  ],
  track_url: "/templates/adat-banjar/h-anang-ardiansyah-kembang-goyang.mp3",
  template_content: {
    cover_apology: "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
    gallery_intro: "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
    gallery_quote: "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
    gift_intro_title: "Love Gift",
    gift_intro_description:
      "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
    wishes_intro:
      "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
    closing_message:
      "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
    profiles_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
    events_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Banjar kami:",
  },
}

DEMO_PROPS_BY_CODE["adat-batak"] = {
  ...DEMO_PROPS_BY_CODE["adat-melayu"],
  slug: "demo",
  groom_name: "Bona",
  bride_name: "Ruth",
  couple_initials: "BR",
  display_name: "#BonaRuth2027",
  groom_full_name: "Bona Simanjuntak",
  bride_full_name: "Ruth Hutapea",
  groom_parents: "Putra dari Bapak Ir. T. Simanjuntak & Ibu br. Siregar",
  bride_parents: "Putri dari Bapak Drs. Hutapea & Ibu br. Nainggolan",
  groom_instagram: "@bona.simanjuntak",
  bride_instagram: "@ruth.hutapea",
  quote_text:
    "Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.",
  quote_source: "Matius 19 : 6",
  sessions: [
    {
      name: "Ibadah Pernikahan",
      date: "2027-12-31",
      time: "08.00 - 10.00 WIB",
      venue: "Gereja HKBP Pematangsiantar",
      address: "Jl. Sisingamangaraja No. 333, Pematangsiantar, Sumatera Utara",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Resepsi Adat Batak",
      date: "2027-12-31",
      time: "11.00 - 14.00 WIB",
      venue: "Sopo Godang HKBP",
      address: "Jl. Gereja No. 35, Pematangsiantar, Sumatera Utara",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "Pertemuan Pertama",
      description:
        "Kami pertama kali bertemu dalam sebuah acara keluarga di Pematangsiantar. Sebuah sapaan sederhana menjadi awal dari kisah yang tidak pernah kami duga.",
    },
    {
      title: "Melangkah Bersama",
      description:
        "Dari hari-hari sederhana, kami belajar tumbuh bersama dan menemukan rumah dalam diri satu sama lain.",
    },
    {
      title: "Memantapkan Hati",
      description:
        "Dengan doa dan restu kedua keluarga, serta adat Batak yang menyatukan marga kami, kami memantapkan hati untuk menikah.",
    },
    {
      title: "Hari Pernikahan",
      description:
        "Dengan penuh syukur, kami memulai perjalanan membangun keluarga kecil. Semoga berkat Tuhan menyertai setiap langkah kami.",
    },
  ],
  gift_accounts: [
    { provider_name: "Bank Mandiri", account_number: "1230009876543", account_name: "Bona Simanjuntak", type: "bank" },
    { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Ruth Hutapea", type: "bank" },
  ],
  gift_address:
    "Jl. Sisingamangaraja No. 333, Pematangsiantar, Sumatera Utara 21142",
  gift_address_name: "Bona & Ruth",
  inviting_families: [
    "Keluarga Besar Bapak Ir. T. Simanjuntak",
    "Keluarga Besar Ibu br. Siregar",
    "Keluarga Besar Bapak Drs. Hutapea",
    "Keluarga Besar Ibu br. Nainggolan",
  ],
  track_url: "/templates/adat-batak/dongan-matua.mp3",
  template_content: {
    cover_apology: "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
    gallery_intro: "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
    gallery_quote: "Cinta tumbuh dalam doa, restu keluarga, dan setiap langkah yang kami jalani bersama.",
    gift_intro_title: "Love Gift",
    gift_intro_description:
      "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
    wishes_intro:
      "Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan menyampaikan doa restu.",
    closing_message:
      "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Tuhan senantiasa melimpahkan berkat-Nya.",
    profiles_intro:
      "Dengan memohon rahmat Tuhan Yang Maha Esa, kami dipertemukan untuk melangkah bersama dalam kasih dan keharmonisan.",
    events_intro:
      "Dengan memohon rahmat Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Batak kami:",
  },
}

DEMO_PROPS_BY_CODE["adat-minang"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: DEMO_PROPS_BY_CODE["adat-melayu"].estimated_wedding_date,
  quote_text: DEMO_PROPS_BY_CODE["adat-melayu"].quote_text,
  quote_source: "Doa Pernikahan Adat Minang",
  sessions: DEMO_PROPS_BY_CODE["adat-melayu"].sessions,
  stories: DEMO_PROPS_BY_CODE["adat-melayu"].stories,
  template_content: {
    ...DEMO_PROPS_BY_CODE["adat-melayu"].template_content,
    events_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Minang kami:",
  },
  rundown: DEMO_PROPS_BY_CODE["adat-melayu"].rundown,
  contacts: DEMO_PROPS_BY_CODE["adat-melayu"].contacts,
  rundown_visible: true,
  contacts_visible: true,
  track_url: "/templates/adat-minang/urang-minang.mp3",
}

DEMO_PROPS_BY_CODE["lunar-blossom"] = {
    slug: "demo",
    groom_name: "Albarn",
    bride_name: "Faye",
    couple_initials: "AF",
    display_name: "#AlbarnFaye2026",
    groom_full_name: "David Albarn",
    bride_full_name: "Faye Reed",
    estimated_wedding_date: "2026-10-16",
    guest_name: "Tamu Undangan",
    preview_mode: true,
    wedding_profile_id: "demo-wedding-profile-id",
    guest_id: "demo-guest-id",
    cover_photos: [...DE_COVERS_COVER2],
    groom_photo_url: [`${DE}/groom.webp`],
    bride_photo_url: [`${DE}/bride.webp`],
    couple_illustration_url: `${DE}/cover.webp`,
    groom_parents: "Mr. & Mrs. Albarn",
    bride_parents: "Mr. & Mrs. Reed",
    groom_instagram: "@wedding.aksaraa",
    bride_instagram: "@wedding.aksaraa",
    opening_title: "Warmest Greetings",
    opening_description:
      "With great joy and gratitude, we invite you to share in the beginning of our forever. Your presence and blessings would mean the world to us.",
    quote_text:
      "And over all these virtues put on love, which binds them all together in perfect unity.",
    quote_source: "Colossians 3 : 14",
    sessions: [
      {
        name: "Holy Matrimony",
        date: "2026-10-16",
        time: "10.00 - 12.00 WIB",
        venue: "Gereja HKBP Sukadame",
        address: "Jl. Sisingamangaraja No. 333 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
      },
      {
        name: "Reception",
        date: "2026-10-16",
        time: "13.00 WIB - Selesai",
        venue: "Sopo Godang HKBP",
        address: "Jl. Gereja No. 35 Pematangsiantar, Sumatera Utara",
        maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
      },
    ],
    gallery_photos: [...DE_GALLERY, `${DE}/bride.webp`, `${DE}/groom.webp`],
    stories: [
      {
        title: "The First Hello",
        description:
          "It began with a simple introduction that slowly grew into a comfortable companionship. Time brought us closer and taught us to know each other deeply.",
        image_url: `${DE}/cover.webp`,
      },
      {
        title: "Toward Forever",
        description:
          "After many chapters together, we chose to walk hand in hand. Today we invite you to be part of the beginning of our journey.",
        image_url: `${DE}/cover-1.webp`,
      },
    ],
    video_url: "https://youtu.be/-ARVwU58l7A",
    gift_accounts: [
      { provider_name: "Bank Danamon", account_number: "903687866339", account_name: "David Albarn", type: "bank" },
      { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
    ],
    gift_address: "Jl. Sisingamangaraja No. 333, Pematangsiantar, Sumatera Utara, 21142",
    gift_address_name: "David Albarn & Faye Reed",
    track_url: ASSETS.defaultMusic,
    auto_play: false,
    inviting_families: [
      "The Albarn Family",
      "The Reed Family",
      "The Extended Families of Both",
    ],
    template_content: {
      welcome_invite: "You are invited to celebrate the wedding of",
      events_intro:
        "By the grace of God, we cordially request the honour of your presence at the marriage of our beloved children",
      gift_intro_description:
        "Your presence is the greatest gift. If you wish to send a token of love, the details are available below.",
      closing_message:
        "Thanks for your presence, participation and blessing. It is our honor and joy to share this special moment with you.",
    },
    feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  }

DEMO_PROPS_BY_CODE["adat-jawa"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: DEMO_PROPS_BY_CODE["adat-melayu"].estimated_wedding_date,
  quote_text: DEMO_PROPS_BY_CODE["adat-melayu"].quote_text,
  quote_source: "Doa Pernikahan Adat Jawa",
  sessions: DEMO_PROPS_BY_CODE["adat-melayu"].sessions,
  stories: DEMO_PROPS_BY_CODE["adat-melayu"].stories,
  template_content: {
    ...DEMO_PROPS_BY_CODE["adat-melayu"].template_content,
    events_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Jawa kami:",
  },
  rundown: DEMO_PROPS_BY_CODE["adat-melayu"].rundown,
  contacts: DEMO_PROPS_BY_CODE["adat-melayu"].contacts,
  rundown_visible: true,
  contacts_visible: true,
  track_url: "/templates/adat-jawa/pujaningsih.mp3",
}
DEMO_PROPS_BY_CODE["adat-jawa-2"] = {
  slug: "demo",
  groom_name: "Albarn",
  bride_name: "Faye",
  couple_initials: "AF",
  display_name: "#AlbarnFaye2026",
  groom_full_name: "David Albarn",
  bride_full_name: "Faye Reed",
  estimated_wedding_date: "2026-10-16",
  guest_name: "Tamu Undangan",
  preview_mode: true,
  wedding_profile_id: "demo-wedding-profile-id",
  guest_id: "demo-guest-id",
  cover_photos: [...DE_COVERS_COVER2],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  couple_illustration_url: `${DE}/cover.webp`,
  groom_parents: "Mr. & Mrs. Albarn",
  bride_parents: "Mr. & Mrs. Reed",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  quote_text: "And over all these virtues put on love, which binds them all together in perfect unity.",
  quote_source: "Colossians 3 : 14",
  sessions: [
    { name: "Akad Nikah", date: "2026-10-16", time: "10.00 - 12.00 WIB", venue: "Gereja HKBP Sukadame", address: "Jl. Sisingamangaraja No. 333 Pematangsiantar, Sumatera Utara", maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6" },
    { name: "Resepsi", date: "2026-10-16", time: "13.00 WIB - Selesai", venue: "Sopo Godang HKBP", address: "Jl. Gereja No. 35 Pematangsiantar, Sumatera Utara", maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6" },
  ],
  gallery_photos: [...DE_GALLERY, `${DE}/bride.webp`, `${DE}/groom.webp`],
  stories: [
    { title: "The First Hello", description: "It began with a simple introduction that slowly grew into a comfortable companionship.", image_url: `${DE}/cover.webp` },
    { title: "Toward Forever", description: "After many chapters together, we chose to walk hand in hand toward forever.", image_url: `${DE}/cover-1.webp` },
  ],
  video_url: "https://youtu.be/-ARVwU58l7A",
  gift_accounts: [
    { provider_name: "Bank Danamon", account_number: "903687866339", account_name: "David Albarn", type: "bank" },
    { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
  ],
  gift_address: "Jl. Sisingamangaraja No. 333, Pematangsiantar, Sumatera Utara, 21142",
  gift_address_name: "David Albarn & Faye Reed",
  track_url: ASSETS.defaultMusic,
  auto_play: false,
  inviting_families: ["The Albarn Family", "The Reed Family"],
  template_content: {
    gift_intro_description: "Kehadiran Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, detailnya tersedia di bawah ini.",
    closing_message: "Terima kasih atas kehadiran dan doa terbaik Anda. Kami berharap kebahagiaan ini menjadi keajaiban dalam hidup kita.",
  },
  feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
}

DEMO_PROPS_BY_CODE["adat-palembang"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: DEMO_PROPS_BY_CODE["adat-melayu"].estimated_wedding_date,
  quote_text: DEMO_PROPS_BY_CODE["adat-melayu"].quote_text,
  quote_source: "Doa Pernikahan Adat Palembang",
  sessions: DEMO_PROPS_BY_CODE["adat-melayu"].sessions,
  stories: DEMO_PROPS_BY_CODE["adat-melayu"].stories,
  template_content: {
    ...DEMO_PROPS_BY_CODE["adat-melayu"].template_content,
    events_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Palembang kami:",
  },
  rundown: DEMO_PROPS_BY_CODE["adat-melayu"].rundown,
  contacts: DEMO_PROPS_BY_CODE["adat-melayu"].contacts,
  rundown_visible: true,
  contacts_visible: true,
  track_url: "/templates/adat-palembang/pagar-pengantin.mp3",
}

DEMO_PROPS_BY_CODE["adat-betawi"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: DEMO_PROPS_BY_CODE["adat-melayu"].estimated_wedding_date,
  quote_text: DEMO_PROPS_BY_CODE["adat-melayu"].quote_text,
  quote_source: "Doa Pernikahan Adat Betawi",
  sessions: DEMO_PROPS_BY_CODE["adat-melayu"].sessions,
  stories: DEMO_PROPS_BY_CODE["adat-melayu"].stories,
  template_content: {
    ...DEMO_PROPS_BY_CODE["adat-melayu"].template_content,
    events_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Betawi kami:",
  },
  rundown: DEMO_PROPS_BY_CODE["adat-melayu"].rundown,
  contacts: DEMO_PROPS_BY_CODE["adat-melayu"].contacts,
  rundown_visible: true,
  contacts_visible: true,
  track_url: "/templates/adat-betawi/sirih-kuning.mp3",
}

DEMO_PROPS_BY_CODE["adat-bali"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: DEMO_PROPS_BY_CODE["adat-melayu"].estimated_wedding_date,
  quote_text: DEMO_PROPS_BY_CODE["adat-melayu"].quote_text,
  quote_source: "Doa Pernikahan Adat Bali",
  sessions: DEMO_PROPS_BY_CODE["adat-melayu"].sessions,
  stories: DEMO_PROPS_BY_CODE["adat-melayu"].stories,
  template_content: {
    ...DEMO_PROPS_BY_CODE["adat-melayu"].template_content,
    events_intro:
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri rangkaian pernikahan adat Bali kami:",
  },
  rundown: DEMO_PROPS_BY_CODE["adat-melayu"].rundown,
  contacts: DEMO_PROPS_BY_CODE["adat-melayu"].contacts,
  rundown_visible: true,
  contacts_visible: true,
  track_url: "/templates/adat-bali/sacred-bali.mp3",
}

DEMO_PROPS_BY_CODE["manjari"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  estimated_wedding_date: "2027-12-31",
  sessions: (DEMO_PROPS_BY_CODE["sandhya"].sessions || []).map((s) => ({ ...s, date: "2027-12-31" })),
  rundown: DEMO_PROPS_BY_CODE["adat-melayu"].rundown,
  rundown_visible: true,
  track_url: "/templates/manjari/lee-hi-only.mp3",
  template_content: {
    cover_apology: "We apologize for any misspelling of your name.",
    love_story_title: "A Love Written in Time",
    gallery_title: "Where Our Memories Live",
    gallery_quote: "A lifetime with you is the most beautiful story I could ever choose.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description: "Your presence is the greatest gift to us. If you would like to send another token of love, please use the details below:",
    wishes_intro: "Please let us know whether you will join our wedding celebration by completing the form below.",
    closing_message: "Thank you for being part of our story. Your presence, prayers, and warm wishes mean more to us than words can express.",
  },
}

DEMO_PROPS_BY_CODE["minang-royal"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  groom_full_name: "David Albarn",
  bride_full_name: "Faye Reed",
  groom_parents: "Putra dari Bapak H. Ahmad Fadillah & Ibu Hj. Nur Aisyah",
  bride_parents: "Putri dari Bapak H. Muhammad Yusuf & Ibu Hj. Siti Khadijah",
  cover_photos: [...DE_COVERS_COVER2].slice(0, 2),
  opening_description:
    "Bismillahirrahmanirrahim\nAssalamu'alaikum Warahmatullahi Wabarakatuh\nMaha Suci Allah yang telah menciptakan mahkluk-Nya berpasang-pasangan\nYa Allah, perkenankanlah putra-putri kami:",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: DEMO_PROPS_BY_CODE["adat-melayu"].estimated_wedding_date,
  quote_text: DEMO_PROPS_BY_CODE["adat-melayu"].quote_text,
  quote_source: "Doa Pernikahan Adat Minang",
  sessions: DEMO_PROPS_BY_CODE["adat-melayu"].sessions,
  stories: DEMO_PROPS_BY_CODE["adat-melayu"].stories,
  rundown: DEMO_PROPS_BY_CODE["adat-melayu"].rundown,
  rundown_visible: true,
  dresscode: {
    title: "Dresscode",
    description: "Formal Attire",
    colors: [
      { hex: "#650b04", name: "Maroon" },
      { hex: "#f4e1c3", name: "Cream" },
      { hex: "#ffde8f", name: "Gold" },
      { hex: "#501817", name: "Deep Maroon" },
    ],
  },
  inviting_families: [
    "Keluarga Besar Bapak Ahmad Fadillah",
    "Keluarga Besar Ibu Nur Aisyah",
    "Keluarga Besar Bapak Muhammad Yusuf",
    "Keluarga Besar Ibu Siti Khadijah",
  ],
  livestream: {
    title: "Live Streaming",
    description: "Saksikan momen akad dan resepsi kami secara langsung.",
    url: "https://www.youtube.com/live/dummy-livestream-link",
  },
  template_content: {
    events_intro:
      "Untuk melaksanakan syariat agama-Mu, mengikuti sunnah rasul-Mu dalam membentuk keluarga yang Sakinah, Mawaddah, Warahmah yang Insya Allah akan diselenggarakan pada hari:",
    cover_apology: "Kami mohon maaf apabila terdapat kesalahan dalam penulisan nama dan gelar.",
    gallery_intro: "Beberapa bingkai yang kami simpan erat, menjadi saksi perjalanan menuju hari bahagia.",
    dresscode_note: "Kenakan pakaian formal yang serasi dengan nuansa adat Minang.",
    gift_intro_title: "Love Gift",
    gift_intro_description:
      "Tanpa mengurangi rasa hormat, bagi Bapak/Ibu/Saudara/i yang ingin memberikan tanda kasih untuk kami, dapat melalui:",
    wishes_intro: "Tinggalkan doa dan ucapan terbaik Anda untuk kedua mempelai.",
    closing_message:
      "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami haturkan terima kasih. Semoga Allah SWT senantiasa melimpahkan keberkahan.",
  },
  track_url: "/templates/minang-royal/bergema.mp3",
}

DEMO_PROPS_BY_CODE["still-ever"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: "2027-12-31",
  sessions: (DEMO_PROPS_BY_CODE["sandhya"].sessions || []).map((s) => ({ ...s, date: "2027-12-31" })),
  cover_photos: [...DE_COVERS_COVER2].slice(0, 4),
  gallery_photos: [...DE_GALLERY],
  rundown_visible: true,
  rundown: [
    { time: "10.00", description: "Guests are seated at the chapel" },
    { time: "10.30", description: "The ceremony begins" },
    { time: "11.30", description: "Family photographs and greetings" },
    { time: "12.30", description: "Reception and lunch together" },
    { time: "14.00", description: "A closing word and farewell" },
  ],
  track_url: ASSETS.defaultMusic,
  template_content: {
    cover_apology: "We apologize for any misspelling of your name or title.",
    quote_title: "A Word From Us",
    love_story_title: "How Our Story Began",
    gallery_title: "The Days We Kept",
    gallery_quote: "A lifetime with you is the story I would choose again and again.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your presence is the greatest gift. Should you wish to send a token of love, the details are below.",
    wishes_intro: "Leave a wish, a prayer, or a memory for us to keep.",
    closing_message:
      "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
  },
}

DEMO_PROPS_BY_CODE["embroidered-garden"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: "2027-12-31",
  sessions: (DEMO_PROPS_BY_CODE["sandhya"].sessions || []).map((s) => ({ ...s, date: "2027-12-31" })),
  cover_photos: [...DE_COVERS_COVER2].slice(0, 1),
  video_url: "https://youtu.be/-ARVwU58l7A",
  gallery_photos: [
    `${DE}/cover-2.webp`,
    `${DE}/cover-3.webp`,
    `${DE}/cover-4.webp`,
    `${DE}/cover-5.webp`,
    `${DE}/cover.webp`,
    `${DE}/cover-1.webp`,
  ],
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  stories: [
    {
      title: "First Met",
      description:
        "It began with a chance introduction at a friend's dinner, two chairs apart and a conversation that outlasted the dessert.",
      image_url: `${DE}/cover.webp`,
    },
    {
      title: "The Proposal",
      description:
        "Years later, on a quiet morning walk through the gardens we love, one question was asked and answered before the sun was fully up.",
      image_url: `${DE}/cover-1.webp`,
    },
  ],
  gift_accounts: [
    { provider_name: "Bank Danamon", account_number: "903687866339", account_name: "David Albarn", type: "bank" },
    { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
    { provider_name: "DANA", account_number: "0812 3456 7890", account_name: "Faye Reed", type: "ewallet" },
  ],
  rundown_visible: true,
  rundown: [
    { time: "4:45 PM", description: "Guests arrive" },
    { time: "5:00 PM", description: "Ceremony begins" },
    { time: "6:00 PM", description: "Cocktail hour" },
    { time: "7:00 PM", description: "Reception and dancing" },
    { time: "11:00 PM", description: "Farewell" },
  ],
  inviting_families: [
    "The Albarn Family",
    "The Reed Family",
    "The Extended Families of Both",
  ],
  track_url: ASSETS.defaultMusic,
  template_content: {
    cover_kicker: "The Wedding Of",
    welcome_invite: "Our Wedding",
    welcome_message:
      "We are so happy to celebrate this day with you, surrounded by the people we love most.",
    events_intro: "We would be honoured to have you with us as we say our vows.",
    inviting_intro:
      "With deep gratitude we also present the families who extend this invitation alongside us.",
    rundown_title: "Order of the Day",
    rundown_intro: "Our ceremony will be followed by an apéritif, dinner and dancing.",
    love_story_title: "Our Story",
    story_intro: "Every chapter of our story has been leading to this day.",
    cover_apology: "We apologize for any misspelling of your name or title.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your presence at our wedding is the greatest gift of all. Should you wish to celebrate with a gift, the details are below.",
    wishes_intro: "Leave a wish, a prayer, or a memory for us to keep.",
    closing_message:
      "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
  },
}

// Photo-less reference design: every surface is lace art, so there are no
// cover/gallery/story photos and no film. `track_url` is the shared default
// demo track — never the reference site's own music.
DEMO_PROPS_BY_CODE["lace"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: "2027-05-20",
  sessions: [
    {
      name: "The Ceremony",
      date: "2027-05-20",
      time: "4:45 PM – 6:30 PM",
      venue: "Villa Aurelia",
      address: "Via della Lungara 12, 00165 Roma RM, Italy",
      maps_url: "https://maps.google.com/?q=Villa+Aurelia+Rome",
    },
    {
      name: "The Reception",
      date: "2027-05-20",
      time: "7:00 PM – 11:00 PM",
      venue: "Villa Aurelia, Garden Terrace",
      address: "Via della Lungara 12, 00165 Roma RM, Italy",
      maps_url: "https://maps.google.com/?q=Villa+Aurelia+Rome",
    },
  ],
  groom_full_name: "David Albarn",
  bride_full_name: "Faye Reed",
  groom_parents: "The Son of Mr. James Albarn & Mrs. Clara Albarn",
  bride_parents: "The Daughter of Mr. Edward Reed & Mrs. Anne Reed",
  cover_photos: [`${DE}/cover-2.webp`, `${DE}/cover-4.webp`],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  gallery_photos: [...DE_GALLERY].slice(0, 6),
  stories: [
    {
      title: "First Met",
      description:
        "It began with a chance introduction at a friend's dinner, two chairs apart and a conversation that outlasted the dessert.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "The Little Things",
      description:
        "Slow mornings, long walks home, and a habit of saving the last bite for each other, the years that made the answer obvious.",
      image_url: `${DE}/cover-5.webp`,
    },
    {
      title: "The Proposal",
      description:
        "On a quiet morning in the garden we love, one question was asked and answered before the sun was fully up.",
      image_url: `${DE}/cover.webp`,
    },
  ],
  video_url: "https://youtu.be/-ARVwU58l7A",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  gift_accounts: [
    { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
    { provider_name: "Bank Mandiri", account_number: "1370012345678", account_name: "David Albarn", type: "bank" },
  ],
  gift_address_name: "Albarn & Faye",
  gift_address: "Via della Lungara 12, 00165 Roma RM, Italy",
  rundown_visible: true,
  rundown: [
    { time: "4:45 PM", description: "Guests arrive and are welcomed with a glass of Prosecco." },
    { time: "5:00 PM", description: "The ceremony begins in the garden courtyard." },
    { time: "6:00 PM", description: "Cocktails and photographs on the terrace." },
    { time: "7:00 PM", description: "Dinner is served beneath the garlands." },
    { time: "9:00 PM", description: "The first dance, and dancing until late." },
  ],
  inviting_families: [
    "The Reed Family",
    "The Albarn Family",
    "The Extended Families of Both",
  ],
  dresscode: {
    title: "Formal Attire",
    description: "We would love to see you in these tones, anything from a soft neutral to a deep burgundy.",
    colors: [
      { hex: "#f3ece4", name: "Ivory" },
      { hex: "#c9b49a", name: "Sand" },
      { hex: "#8c6a63", name: "Rosewood" },
      { hex: "#511f2b", name: "Burgundy" },
    ],
  },
  track_url: ASSETS.defaultMusic,
  template_content: {
    cover_kicker: "The Wedding Of",
    welcome_invite: "Together with their families",
    welcome_message:
      "We are so happy to celebrate this day with you, surrounded by the people we love most.",
    profiles_intro:
      "Two families, two homes, and one day we will remember for the rest of our lives.",
    events_intro: "We would be honoured to have you with us as we say our vows.",
    rundown_title: "The Day",
    rundown_intro: "Our ceremony will be followed by an aperitivo, dinner and dancing.",
    inviting_intro: "Together with the families who share this invitation.",
    gallery_title: "Our Moments",
    gallery_intro: "A few frames from the days that led us here, the quiet ones we keep closest.",
    video_title: "Our Film",
    video_intro: "The day as it happened, kept in motion.",
    video_caption: "Filmed on the day, from the first look to the last dance.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Should you wish to give a gift, you may do so in cash or by bank transfer.",
    wishes_intro:
      "Nothing would make us happier than celebrating this day surrounded by our favourite people. Please let us know whether you'll be able to join us.",
    closing_message:
      "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
  },
}

DEMO_PROPS_BY_CODE["n-film"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  // display_name is the editor/ops "Hashtag Instagram Post" — the demo carries it
  // so the cover shows the same value a couple would type.
  display_name: "#AlbarnFayeForever",
  estimated_wedding_date: "2027-08-24",
  sessions: (DEMO_PROPS_BY_CODE["sandhya"].sessions || []).map((session) => ({ ...session, date: "2027-08-24" })),
  cover_photos: [`${DE}/cover-2.webp`, `${DE}/cover.webp`, `${DE}/cover-4.webp`],
  gallery_photos: [...DE_GALLERY],
  stories: [
    {
      title: "The First Encounter",
      description:
        "Two strangers, one rainy evening, and a conversation that never really ended.",
      image_url: `${DE}/cover-1.webp`,
    },
    {
      title: "The Promise",
      description: "Through every season and every distance, they kept choosing each other.",
      image_url: `${DE}/cover-2.webp`,
    },
    {
      title: "The Proposal",
      description: "One question, one ring, and the easiest yes.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "The New Beginning",
      description:
        "Not the end of the story, but the first page of a new chapter, together.",
      image_url: `${DE}/cover-4.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "10.00", description: "Guests are seated" },
    { time: "10.30", description: "The ceremony begins" },
    { time: "11.30", description: "Family photographs and greetings" },
    { time: "12.30", description: "Reception and lunch together" },
    { time: "14.00", description: "A closing word and farewell" },
  ],
  dresscode_visible: true,
  dresscode: {
    description:
      "We would love to see you in these tones, so the frames we keep from the day sit together.",
    colors: [
      { hex: "#f5f5f1", name: "Paper" },
      { hex: "#e50914", name: "Cinema Red" },
      { hex: "#8c8c8c", name: "Silver" },
      { hex: "#141414", name: "Midnight" },
    ],
  },
  template_content: {
    cover_kicker: "#AlbarnFayeForever",
    cover_title: "Now Showing",
    open_button: "Start the Film",
    cover_apology: "We apologize for any misspelling of your name or title.",
    hero_badge: "#1",
    hero_meta: "100% Love · 2027 · Forever · Romance",
    gallery_intro: "click to preview",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Having our family, friends, and loved ones share in our special day is the greatest gift. If you would like to express your love through a gift, we have provided the details below.",
    wishes_intro: "Leave a wish, a prayer, or a memory for us to keep.",
    inviting_intro: "With the blessings of their families, we invite you to celebrate with us.",
    closing_message:
      "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
  },
}

DEMO_PROPS_BY_CODE["ivory-lace"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: "2027-04-17",
  guest_name: "Tamu Undangan",
  opening_title: "Dear Family & Friends",
  opening_description:
    "We are so happy to share this day with you. Here you will find everything about the celebration, the ceremony, the day itself, and the people we cannot wait to see.",
  wedding_profile_id: "demo-wedding-profile-id",
  guest_id: "demo-guest-id",
  cover_photos: [`${DE}/cover-1.webp`, `${DE}/cover-3.webp`, `${DE}/cover-2.webp`, `${DE}/cover-4.webp`, `${DE}/cover-5.webp`],
  gallery_photos: [...DE_GALLERY].slice(0, 6),
  stories: [
    {
      title: "The First Chapter",
      description:
        "It began with a borrowed umbrella and an afternoon that ran long. What was meant to be a short walk home turned into the first of a thousand conversations we never wanted to end.",
      image_url: `${DE}/cover-2.webp`,
    },
    {
      title: "The Promise",
      description:
        "Years later, on a quiet morning by the water, one small question changed the shape of every day that followed. We have been planning this celebration ever since.",
      image_url: `${DE}/cover-4.webp`,
    },
  ],
  sessions: [
    {
      name: "The Ceremony",
      date: "2027-04-17",
      time: "Four in the afternoon",
      venue: "The Orangery",
      address: "Ashford Park, Kent, England",
      maps_url: "https://maps.google.com/?q=Ashford+Park+Kent",
    },
    {
      name: "The Reception",
      date: "2027-04-17",
      time: "Six in the evening",
      venue: "The Orangery, Garden Terrace",
      address: "Ashford Park, Kent, England",
      maps_url: "https://maps.google.com/?q=Ashford+Park+Kent",
    },
  ],
  video_url: "https://youtu.be/-ARVwU58l7A",
  rundown_visible: true,
  rundown: [
    { time: "04:00 PM", description: "Guests arrive and are welcomed in the garden" },
    { time: "04:30 PM", description: "The ceremony begins beneath the orangery arch" },
    { time: "05:15 PM", description: "Congratulations and photographs on the lawn" },
    { time: "06:00 PM", description: "Dinner is served at long tables" },
    { time: "08:00 PM", description: "Cake, toasts, and the first dance" },
    { time: "09:30 PM", description: "Dancing under the lanterns" },
    { time: "11:00 PM", description: "A quiet farewell" },
  ],
  inviting_families: ["The Whitmore Family", "The Sinclair Family", "The Families of Both"],
  dresscode: {
    title: "Garden Formal",
    description:
      "We would love to see you in soft neutrals, muted hues, or timeless classic tones, anything that feels at home in a spring garden.",
    colors: [
      { hex: "#22211f", name: "Ink" },
      { hex: "#4a4a48", name: "Charcoal" },
      { hex: "#f2ede3", name: "Ivory" },
      { hex: "#a3927c", name: "Taupe" },
    ],
  },
  gift_accounts: [
    { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
    { provider_name: "Bank Mandiri", account_number: "1370012345678", account_name: "David Albarn", type: "bank" },
  ],
  gift_address_name: "Albarn & Faye",
  gift_address: "12 Ashford Park Lane, Kent TN24 8TE, England",
  // Manjari's in-house track (the reference has no music of its own).
  track_url: "/templates/manjari/lee-hi-only.mp3",
  template_content: {
    cover_kicker: "The Wedding Of",
    cover_apology: "We apologize for any misspelling of your name or title.",
    welcome_invite: "Dear Family & Friends",
    welcome_message:
      "We are so happy to share this day with you. Here you will find everything about the celebration, the ceremony, the day itself, and the people we cannot wait to see.",
    profiles_intro: "Two families, two homes, and one day we will remember for the rest of our lives.",
    love_story_title: "Our Love Story",
    story_intro: "The chapters that brought us here",
    events_intro: "We would be honoured to have you with us as we say our vows.",
    rundown_title: "Wedding Time Line",
    rundown_intro: "How the day will unfold, from the first arrival to the last farewell.",
    gallery_title: "Our Moments",
    gallery_intro: "A few frames from the days that led us here, the quiet ones we keep closest.",
    gallery_quote: "Every love story is beautiful, but ours is my favourite.",
    video_title: "Our Film",
    video_intro: "The day as it happened, kept in motion.",
    video_caption: "Filmed on the day, from the first look to the last dance.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your presence is the greatest gift. Should you wish to send a token of love, the details are below.",
    inviting_intro: "Together with the families who share this invitation.",
    wishes_intro:
      "Nothing would make us happier than celebrating this day surrounded by the people we love. Leave us a wish, and let us know you are coming.",
    closing_message:
      "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
  },
}

DEMO_PROPS_BY_CODE["boarding-pass"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  // Demo imagery is the reference design's own set, vendored into
  // public/templates/boarding-pass so the preview reads exactly like it.
  display_name: "#AlbarnFayeForever",
  estimated_wedding_date: "2027-12-11",
  // cover + hero are the reference's beach frame; closing borrows a couple frame
  cover_photos: [BP("hero-beach.webp"), BP("hero-beach.webp"), BP("couple-3.webp")],
  groom_photo_url: [BP("couple-1.webp")],
  bride_photo_url: [BP("couple-2.webp")],
  gallery_photos: [BP("gallery-1.webp"), BP("gallery-2.webp"), BP("gallery-3.webp"), BP("gallery-4.webp"),
                   BP("couple-3.webp"), BP("couple-4.webp"), BP("couple-5.webp"), BP("couple-1.webp")],
  sessions: [
    {
      name: "Akad Nikah",
      date: "2027-12-11",
      time: "08.00 - 10.00 WIB",
      venue: "Masjid Al-Bahar",
      address: "Jl. Pesisir No. 12, Badung, Bali",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Resepsi",
      date: "2027-12-11",
      time: "11.00 - 14.00 WIB",
      venue: "Taman Nyiur",
      address: "Jl. Pesisir No. 30, Badung, Bali",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "2019 · Pertemuan Pertama",
      description:
        "Kami berkenalan di sebuah acara kantor yang sebenarnya sama-sama ingin kami lewatkan. Satu obrolan di dekat meja kopi berlanjut sampai lampu ruangan dimatikan.",
      image_url: BP("couple-3.webp"),
    },
    {
      title: "2022 · Jatuh Hati",
      description:
        "Dari teman bertukar cerita menjadi teman seperjalanan. Kami belajar bahwa jalan pulang terasa paling dekat bila ditempuh berdua.",
      image_url: BP("couple-4.webp"),
    },
    {
      title: "2025 · Sebuah Janji",
      description:
        "Di tepi pantai saat matahari turun, satu pertanyaan sederhana dijawab dengan anggukan dan tawa yang bercampur haru.",
      image_url: BP("couple-5.webp"),
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "07.30", description: "Tamu tiba dan registrasi di gerbang" },
    { time: "08.00", description: "Akad nikah dimulai" },
    { time: "09.30", description: "Sungkeman dan foto keluarga" },
    { time: "11.00", description: "Resepsi dibuka" },
    { time: "14.00", description: "Penutup dan pamit" },
  ],
  dresscode_visible: true,
  dresscode: {
    colors: [
      { hex: "#fffcf6", name: "Ivory" },
      { hex: "#1f5a60", name: "Teal" },
      { hex: "#bfd6d0", name: "Mint" },
      { hex: "#e4dccd", name: "Sand" },
    ],
  },
  template_content: {
    hero_tagline: "tujuan akhir: hari bahagia kami",
    board_footer: "sampai jumpa di gerbang keberangkatan",
    events_note: "Mohon hadir 30 menit sebelum boarding.",
    seat_class: "VIP",
    dresscode_intro:
      "Kami akan senang bila Anda hadir dengan nuansa warna berikut, agar setiap bingkai dari hari itu terasa satu cerita.",
    cover_kicker: "AF 27 · 01A",
    cover_apology: "Tunjukkan tiket ini dengan senyuman.",
    gallery_intro: "oleh-oleh dari perjalanan kami",
    gift_intro_title: "Tanda Kasih",
    gift_intro_description:
      "Doa restu Anda adalah bekal terbaik untuk perjalanan kami. Bila ingin memberi lebih, kami menerimanya dengan penuh syukur.",
    wishes_intro: "Titipkan pesan dan doa terbaik untuk perjalanan baru kami.",
    inviting_intro:
      "Dengan penuh rasa syukur, kami mengundang Anda untuk ikut dalam perjalanan ini bersama keluarga kami.",
    closing_message:
      "Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Terima kasih telah menjadi bagian dari perjalanan kami.",
  },
}


DEMO_PROPS_BY_CODE["cinnabar-seal"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  // Aksaraa's own sample couple (dark-elegance set), never the reference's.
  display_name: "Albarn & Faye",
  couple_initials: "AF",
  estimated_wedding_date: "2027-03-20",
  cover_photos: [`${DE}/cover.webp`, `${DE}/cover-1.webp`, `${DE}/cover-2.webp`],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  gallery_photos: [
    `${DE}/cover-3.webp`, `${DE}/cover-4.webp`, `${DE}/cover-5.webp`, `${DE}/cover-6.webp`,
    `${DE}/cover.webp`, `${DE}/cover-1.webp`, `${DE}/cover-2.webp`, `${DE}/bride.webp`,
  ],
  sessions: [
    {
      name: "Tea Pai",
      date: "2027-03-20",
      time: "09.00 – 11.00 WIB",
      venue: "Kediaman Keluarga Reed",
      address: "Jl. Kemang Raya No. 18, Jakarta Selatan",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Reception",
      date: "2027-03-20",
      time: "18.30 – 21.30 WIB",
      venue: "Grand Ballroom Lotus",
      address: "Jl. Gunung Sahari No. 7, Jakarta Utara",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "The First Cup",
      description:
        "Kami bertemu di sebuah kedai teh tua di sudut kota. Meja terakhir harus dibagi dua orang asing, dan percakapan itu tidak pernah benar-benar selesai.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "Beneath the Lanterns",
      description:
        "Di malam yang tenang di sepanjang jalan berlampion merah, sebuah pertanyaan akhirnya diucapkan. Jawabannya sederhana: ya.",
      image_url: `${DE}/cover-4.webp`,
    },
    {
      title: "Towards Forever",
      description:
        "Kini kami melangkah melewati pintu yang sama, membawa restu keluarga dan janji untuk saling menjaga.",
      image_url: `${DE}/cover-5.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "08.30", description: "Tamu tiba dan registrasi" },
    { time: "09.00", description: "Upacara Tea Pai dimulai" },
    { time: "10.30", description: "Sesi foto keluarga" },
    { time: "18.30", description: "Resepsi dibuka" },
    { time: "21.00", description: "Salam perpisahan" },
  ],
  dresscode_visible: true,
  dresscode: {
    title: "Shades of Red",
    description: "Kami akan senang bila Anda hadir dengan nuansa warna berikut.",
    colors: [
      { hex: "#f3e8d8", name: "Ivory" },
      { hex: "#d6b676", name: "Gold" },
      { hex: "#9c1c22", name: "Lacquer Red" },
      { hex: "#2b0709", name: "Ink" },
    ],
  },
  template_content: {
    cover_kicker: "The Wedding Of",
    open_button: "Open Invitation",
    opening_kicker: "With Blessings",
    mempelai_kicker: "Mempelai",
    parents_label: "Anak dari",
    story_kicker: "Our",
    love_story_title: "Love Story",
    story_intro: "Bab-bab kecil yang membawa kami sampai ke hari ini.",
    events_kicker: "Save the Date",
    events_title: "The Celebration",
    events_intro: "Kami akan senang bila Anda berkenan hadir di hari bahagia kami.",
    maps_label: "Lihat Lokasi",
    inviting_kicker: "Turut Mengundang",
    inviting_title: "Keluarga & Sahabat",
    inviting_intro:
      "Dengan penuh rasa syukur, kami mengundang Anda untuk ikut dalam perayaan ini bersama keluarga kami.",
    rundown_kicker: "Rundown",
    rundown_title: "Rangkaian Acara",
    rundown_intro: "Bagaimana hari itu akan berjalan, dari kedatangan pertama hingga salam perpisahan.",
    gallery_kicker: "Precious",
    gallery_title: "Moments",
    gallery_intro: "Bingkai kecil dari perjalanan kami, disimpan untuk dikenang bersama.",
    video_kicker: "Our Film",
    video_title: "The Wedding Film",
    gift_kicker: "Digital Envelope",
    gift_intro_title: "Send your gift",
    gift_button: "Make a Gift Now",
    gift_intro_description:
      "Doa restu Anda adalah hadiah terindah. Bila ingin memberi lebih, kami menerimanya dengan penuh syukur.",
    dresscode_kicker: "Dress Code",
    dresscode_intro:
      "Kami akan senang bila Anda hadir dengan nuansa warna berikut, agar setiap bingkai dari hari itu terasa satu cerita.",
    wishes_kicker: "Words for Us",
    wishes_title: "Wishes",
    wishes_intro: "Titipkan pesan dan doa terbaik untuk perjalanan baru kami.",
    wishes_name_label: "Nama",
    wishes_name_placeholder: "Nama lengkap",
    wishes_message_label: "Ucapan & Doa",
    wishes_message_placeholder: "Titipkan pesan dan doa terbaik",
    wishes_submit: "Kirim Ucapan",
    wishes_empty: "Belum ada ucapan. Jadilah yang pertama.",
    copy_account_toast: "Nomor rekening disalin",
    copy_address_toast: "Alamat disalin",
    closing_kicker: "Thank You",
    closing_message:
      "Merupakan suatu kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu. Terima kasih telah menjadi bagian dari cerita kami.",
  },
}

DEMO_PROPS_BY_CODE.iris = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  display_name: "Albarn & Faye",
  couple_initials: "AF",
  estimated_wedding_date: "2027-11-12",
  cover_photos: [`${DE}/cover.webp`, `${DE}/cover-1.webp`, `${DE}/cover-2.webp`],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  gallery_photos: [
    `${DE}/cover-3.webp`, `${DE}/cover-4.webp`, `${DE}/cover-5.webp`, `${DE}/cover-6.webp`,
    `${DE}/cover.webp`, `${DE}/cover-1.webp`, `${DE}/cover-2.webp`, `${DE}/bride.webp`,
  ],
  sessions: [
    {
      name: "Pemberkatan",
      date: "2027-11-12",
      time: "09.00 WIB",
      venue: "The Dharmawangsa Jakarta",
      address: "Jl. Brawijaya Raya No. 26, Pulo, Kec. Kebayoran Baru, Jakarta Selatan 12160",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Resepsi",
      date: "2027-11-12",
      time: "18.30 WIB",
      venue: "The Dharmawangsa Jakarta",
      address: "Jl. Brawijaya Raya No. 26, Pulo, Kec. Kebayoran Baru, Jakarta Selatan 12160",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "Awal Pertemuan",
      description:
        "Kami bertemu di sebuah acara keluarga di Jakarta. Percakapan singkat tentang kopi berlanjut menjadi obrolan panjang yang tidak ingin kami akhiri.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "Menjalin Hubungan",
      description:
        "Dari teman menjadi teman seperjalanan. Kami belajar bahwa rumah bukan hanya soal tempat, tetapi tentang siapa yang menunggu di sana.",
      image_url: `${DE}/cover-4.webp`,
    },
    {
      title: "Sebuah Janji",
      description:
        "Di sebuah taman pada sore hari, pertanyaan sederhana dijawab dengan senyum dan anggukan yang menyatukan kami untuk selamanya.",
      image_url: `${DE}/cover-5.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "08.30", description: "Tamu tiba dan registrasi" },
    { time: "09.00", description: "Pemberkatan dimulai" },
    { time: "10.30", description: "Sesi foto keluarga" },
    { time: "18.30", description: "Resepsi dibuka" },
    { time: "21.00", description: "Salam perpisahan" },
  ],
  dresscode_visible: true,
  dresscode: {
    title: "Dresscode",
    description: "Kami dengan hormat menganjurkan para tamu mengenakan warna-warna ini untuk hari istimewa kami.",
    colors: [
      { hex: "#5c1f1c", name: "Maroon" },
      { hex: "#e8cf9e", name: "Champagne" },
      { hex: "#b06a3b", name: "Terracotta" },
      { hex: "#3b2a1e", name: "Coklat" },
    ],
  },
  template_content: {
    cover_kicker: "The Wedding of",
    open_button: "Buka Undangan",
    opening_kicker: "Ayat Suci",
    mempelai_kicker: "With Love",
    parents_label: "Anak dari",
    profiles_intro:
      "Tanpa mengurangi rasa hormat, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.",
    love_story_title: "Kisah Cinta",
    story_intro: "Bab-bab kecil yang membawa kami sampai ke hari ini.",
    save_date_label: "SAVE the DATE",
    events_intro: "Kami akan senang bila Anda berkenan hadir di hari bahagia kami.",
    maps_label: "Lihat Lokasi",
    inviting_kicker: "Turut Mengundang",
    inviting_title: "Keluarga & Sahabat",
    inviting_intro: "Dengan penuh rasa syukur, kami mengundang Anda untuk ikut dalam perayaan ini bersama keluarga kami.",
    rundown_kicker: "Rundown",
    rundown_title: "Rangkaian Acara",
    rundown_intro: "Bagaimana hari itu akan berjalan, dari kedatangan pertama hingga salam perpisahan.",
    gallery_title: "Gallery",
    gallery_intro: "Bingkai-bingkai yang kami simpan untuk dikenang bersama.",
    video_title: "Our Film",
    video_intro: "Hari itu, direkam agar bisa kami putar kembali kapan saja.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Kehadiran dan doa Anda adalah hadiah terindah bagi kami. Namun, apabila berkenan memberikan tanda kasih, silakan gunakan informasi di bawah ini.",
    gift_button: "Kirim Hadiah",
    dresscode_kicker: "Dresscode",
    dresscode_intro:
      "Kami dengan hormat menganjurkan para tamu mengenakan warna-warna ini untuk hari istimewa kami.",
    wishes_kicker: "Ucapan & Doa",
    wishes_title: "",
    wishes_intro: "Sampaikan doa dan harapan terbaik di sini, saat kami memulai perjalanan baru bersama.",
    wishes_name_label: "Nama",
    wishes_name_placeholder: "Nama lengkap",
    wishes_message_label: "Ucapan & Doa",
    wishes_message_placeholder: "Titipkan pesan dan doa terbaik",
    wishes_submit: "Kirim Ucapan",
    wishes_empty: "Belum ada ucapan. Jadilah yang pertama.",
    closing_kicker: "Terima Kasih",
    closing_message:
      "Menjadi sebuah kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dalam hari bahagia kami. Terima kasih atas segala ucapan, doa, dan perhatian yang diberikan.",
    copy_account_toast: "Nomor rekening disalin",
    copy_address_toast: "Alamat disalin",
    copy_address_button: "Salin Alamat",
  },
}

DEMO_PROPS_BY_CODE.teatro = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  track_url: "/templates/teatro/intro-music.mp3",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: "2027-06-19",
  cover_photos: [`${DE}/cover.webp`, `${DE}/cover-1.webp`, `${DE}/cover-2.webp`],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  gallery_photos: [
    `${DE}/cover-3.webp`,
    `${DE}/cover-4.webp`,
    `${DE}/cover-5.webp`,
    `${DE}/cover-6.webp`,
    `${DE}/cover.webp`,
    `${DE}/cover-1.webp`,
    `${DE}/cover-2.webp`,
    `${DE}/bride.webp`,
  ],
  opening_title: "Welcome to Our Opening Night",
  opening_description:
    "With full hearts and the blessing of our families, we invite you to take your seat for the first act of our life together.",
  quote_text: "Love is not love which alters when it alteration finds.",
  quote_source: "William Shakespeare",
  sessions: [
    {
      name: "The Ceremony",
      date: "2027-06-19",
      time: "10.00 – 12.00 WIB",
      venue: "Teater Jakarta",
      address: "Taman Ismail Marzuki, Jl. Cikini Raya No. 73, Jakarta Pusat 10330",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "The Reception",
      date: "2027-06-19",
      time: "18.00 – 22.00 WIB",
      venue: "Teater Jakarta",
      address: "Taman Ismail Marzuki, Jl. Cikini Raya No. 73, Jakarta Pusat 10330",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "The First Hello",
      description:
        "A borrowed programme, a shared row of seats, and a conversation that ran long past the final curtain. We have been in the same story ever since.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "The Long Engagement",
      description:
        "Between cities and seasons we kept rehearsing the same promise, learning each other's lines until they felt like home.",
      image_url: `${DE}/cover-4.webp`,
    },
    {
      title: "Opening Night",
      description:
        "Now the house lights dim, the curtain rises, and we step on stage together for the part we have waited our whole lives to play.",
      image_url: `${DE}/cover-5.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "09.30", description: "Doors open and guests are seated" },
    { time: "10.00", description: "The ceremony begins" },
    { time: "11.30", description: "Family portraits in the foyer" },
    { time: "18.00", description: "Reception and dinner service" },
    { time: "21.30", description: "The final bow and farewell" },
  ],
  dresscode_visible: true,
  dresscode: {
    title: "Black Tie in Burgundy",
    description:
      "We would be delighted if you joined us in the palette below, a quiet nod to the velvet curtains of our favourite theatre.",
    colors: [
      { hex: "#5c2018", name: "Burgundy" },
      { hex: "#c9a961", name: "Gold" },
      { hex: "#faf8f5", name: "Ivory" },
      { hex: "#3b2b27", name: "Espresso" },
    ],
  },
  template_content: {
    cover_kicker: "The Wedding of",
    open_button: "Tap to continue",
    welcome_invite: "Together with our families, we invite you to this important moment.",
    cover_apology: "We apologize for any misspelling of your name or title.",
    opening_kicker: "Prologue",
    quote_title: "Prologue",
    mempelai_kicker: "The Cast",
    profiles_intro: "Two families, one stage, and a lifetime of curtain calls.",
    parents_label: "Blessed By",
    story_kicker: "In Three Acts",
    love_story_title: "Our Story",
    story_intro: "The acts that brought us to opening night.",
    events_kicker: "The celebration will take place at",
    events_title: "The Venue",
    events_intro: "We would be honoured to have you with us as we say our vows.",
    events_note: "Doors open thirty minutes before the ceremony. Latecomers are seated between acts.",
    maps_label: "View location",
    save_date_label: "Save the Date",
    reveal_hint: "Scratch to discover the date",
    countdown_intro: "until the curtain rises",
    inviting_kicker: "With the blessing of",
    inviting_title: "Our Families",
    inviting_intro:
      "With deep gratitude we also present the families who extend this invitation alongside us.",
    rundown_kicker: "The Programme",
    rundown_title: "Order of the Day",
    rundown_intro: "How the evening will unfold, from the first arrival to the final bow.",
    gallery_kicker: "Gallery",
    gallery_title: "Scenes",
    gallery_intro: "Frames from the days that led us here, kept like programmes from a favourite show.",
    gallery_quote: "Every love story is beautiful, but ours is my favourite.",
    video_kicker: "The Film",
    video_title: "Our Film",
    video_intro: "The day as it happened, kept in motion.",
    gift_kicker: "Wedding Registry",
    gift_intro_title: "Gifts",
    gift_intro_description:
      "Your presence is the greatest gift. Should you wish to send a token of love, the details are below.",
    gift_signature: "With love and gratitude",
    gift_button: "Open the registry",
    copy_account_toast: "Account number copied",
    copy_address_toast: "Address copied",
    copy_address_button: "Copy address",
    dresscode_kicker: "Dress Code",
    dresscode_intro: "We would be delighted if you joined us in the palette below.",
    dresscode_note: "Please avoid white and burgundy, which are reserved for the couple.",
    wishes_kicker: "Wishes",
    wishes_title: "Curtain Call",
    wishes_intro: "Leave a wish, a prayer, or a memory for us to keep.",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Your full name",
    wishes_message_label: "Message",
    wishes_message_placeholder: "Leave a wish for the couple",
    wishes_submit: "Send wishes",
    wishes_empty: "No wishes yet. Be the first.",
    closing_kicker: "Thank You",
    closing_message:
      "Thank you for being part of our story. Your presence, your prayers, and every warm wish you leave here mean more to us than we can say.",
    closing_see: "See you on opening night.",
  },
}

DEMO_PROPS_BY_CODE["silver-gelatin"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  // Aksaraa's own sample couple (dark-elegance set), never the reference's.
  // display_name is the editor/ops "Hashtag", rendered in the closing.
  display_name: "#AlbarnFaye2027",
  couple_initials: "AF",
  estimated_wedding_date: "2027-06-26",
  guest_name: "The Reed Family",
  // Slot order is the editor's: Venue, Sampul, Gift, Dresscode.
  cover_photos: [`${DE}/cover-1.webp`, `${DE}/cover.webp`, `${DE}/cover-2.webp`, `${DE}/cover-6.webp`],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  gallery_photos: [
    `${DE}/cover-3.webp`, `${DE}/cover-4.webp`, `${DE}/cover-5.webp`, `${DE}/cover-6.webp`,
    `${DE}/cover.webp`, `${DE}/cover-1.webp`, `${DE}/cover-2.webp`, `${DE}/bride.webp`,
  ],
  sessions: [
    {
      name: "The Ceremony",
      date: "2027-06-26",
      time: "09.00 – 11.00",
      venue: "Kapel Santo Ignatius",
      address: "Jl. Cipete Raya No. 12, Jakarta Selatan",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "The Reception",
      date: "2027-06-26",
      time: "18.30 – 21.30",
      venue: "Grand Ballroom Lotus",
      address: "Jl. Gunung Sahari No. 7, Jakarta Utara",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "The First Frame",
      description:
        "We met over a borrowed camera and a roll of expired film. Neither of us could have known how much would develop from that afternoon.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "The Long Exposure",
      description:
        "Five years of quiet mornings, long drives and the same two cups of coffee. Somewhere in between, we stopped imagining a life apart.",
      image_url: `${DE}/cover-4.webp`,
    },
    {
      title: "The Next Chapter",
      description:
        "On a grey afternoon in June, we chose each other for good. Now we are asking you to be in the frame with us.",
      image_url: `${DE}/cover-5.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "08.30", description: "Guests arrive at the chapel" },
    { time: "09.00", description: "The ceremony begins" },
    { time: "10.30", description: "Family photographs in the garden" },
    { time: "18.30", description: "The reception opens" },
    { time: "21.00", description: "Farewell" },
  ],
  dresscode_visible: true,
  dresscode: {
    title: "Ivory & Ink",
    description: "We would love to see you in tones of ivory, stone and soft black.",
    colors: [
      { hex: "#f4efe9", name: "Ivory" },
      { hex: "#d9d2c7", name: "Stone" },
      { hex: "#8c8578", name: "Ash" },
      { hex: "#111111", name: "Ink" },
    ],
  },
  template_content: {
    cover_kicker: "Dear",
    open_button: "Open Invitation",
    cover_apology: "We apologize for any misspelling of your name or title.",
    events_kicker: "The celebration will take place on",
    story_kicker: "Love story",
    gallery_kicker: "Wedding",
    mempelai_kicker: "The Couple",
    love_story_title: "Our Story",
    story_intro: "Three chapters, one long exposure.",
    events_title: "Venue",
    events_intro: "We look forward to welcoming you at:",
    events_note: "Please arrive fifteen minutes before the ceremony begins.",
    maps_label: "View Location",
    countdown_intro: "Counting down to our big day, only a little time left",
    inviting_kicker: "With the blessing of",
    inviting_title: "Our Families",
    inviting_intro:
      "With deep gratitude we also present the families who extend this invitation alongside us.",
    rundown_kicker: "The Programme",
    rundown_title: "Order of the Day",
    rundown_intro: "How the day will unfold, from the first arrival to the last farewell.",
    gallery_title: "Moments",
    gallery_intro: "Little snippets of our journey",
    video_title: "Our Film",
    video_intro: "The day as it happened, kept in motion.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your blessings are the most beautiful gift to us. But should you wish to give a token of love, you may do so via:",
    gift_button: "Direct Transfer",
    gift_send_label: "Send Gift",
    gift_transfer_note: "Transfer directly to the account below:",
    gift_address_note: "Send your gift to the address below:",
    gift_signature: "With love and gratitude",
    copy_account_toast: "Account number copied",
    copy_address_toast: "Address copied",
    copy_address_button: "Copy address",
    dresscode_kicker: "Dresscode",
    dresscode_note: "Please avoid white and bright patterns.",
    wishes_title: "Wishes",
    wishes_intro: "Write your best prayers and wishes for us.",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Your full name",
    wishes_message_label: "Message",
    wishes_message_placeholder: "Leave a wish for the couple",
    wishes_submit: "Send wishes",
    wishes_empty: "No wishes yet. Be the first.",
    closing_message:
      "Thank you for your prayers and presence. It is an honour for us to celebrate this day with you.",
    closing_see: "See you!",
  },
}

DEMO_PROPS_BY_CODE["film-roll"] = {
  ...DEMO_PROPS_BY_CODE.sandhya,
  slug: "demo",
  // Aksaraa's own sample couple (dark-elegance set), never the reference's.
  display_name: "#AlbarnFaye2027",
  couple_initials: "AF",
  estimated_wedding_date: "2027-03-20",
  guest_name: "The Reed Family",
  cover_photos: [
    `${DE}/cover.webp`,
    `${DE}/cover-1.webp`,
    `${DE}/cover-2.webp`,
    `${DE}/cover-3.webp`,
    `${DE}/cover-4.webp`,
    `${DE}/cover-5.webp`,
    `${DE}/cover-6.webp`,
    `${DE}/groom.webp`,
    `${DE}/bride.webp`,
  ],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  gallery_photos: [
    `${DE}/cover-3.webp`,
    `${DE}/cover-4.webp`,
    `${DE}/cover-5.webp`,
    `${DE}/cover-6.webp`,
    `${DE}/cover-1.webp`,
    `${DE}/cover-2.webp`,
    `${DE}/bride.webp`,
    `${DE}/groom.webp`,
  ],
  opening_title: "Prologue",
  opening_description:
    "Before the credits roll and the lights come up, there was a first look, a first laugh, and a promise we kept rehearsing until it became a life.",
  quote_text: "Whatever our souls are made of, his and mine are the same.",
  quote_source: "Emily Brontë",
  sessions: [
    {
      name: "The Ceremony",
      date: "2027-03-20",
      time: "09.00 – 11.00",
      venue: "Kapel Santo Ignatius",
      address: "Jl. Cipete Raya No. 12, Jakarta Selatan",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "The Reception",
      date: "2027-03-20",
      time: "18.30 – 21.30",
      venue: "Grand Ballroom Lotus",
      address: "Jl. Gunung Sahari No. 7, Jakarta Utara",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "The First Reel",
      description:
        "We met on a set neither of us was supposed to be on. One shared umbrella, one long wait between takes, and a conversation the director had to interrupt twice.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "The Long Shoot",
      description:
        "Five years of early calls, late wraps and the same two cups of coffee. Somewhere between the outtakes we stopped imagining a life apart.",
      image_url: `${DE}/cover-4.webp`,
    },
    {
      title: "The Final Cut",
      description:
        "On a quiet morning in March we chose each other for good. Now we are asking you to be in the frame with us.",
      image_url: `${DE}/cover-5.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "08.30", description: "Doors open, guests are seated" },
    { time: "09.00", description: "The ceremony begins" },
    { time: "10.30", description: "Portraits in the garden" },
    { time: "18.30", description: "The reception opens" },
    { time: "21.00", description: "Last dance and farewell" },
  ],
  dresscode_visible: true,
  dresscode: {
    title: "Black Tie, Warm Neutrals",
    description: "We would love to see you in ivory, stone and soft black, our palette for the evening.",
    colors: [
      { hex: "#faf7ef", name: "Ivory" },
      { hex: "#d6d3cc", name: "Stone" },
      { hex: "#8c8578", name: "Ash" },
      { hex: "#111111", name: "Ink" },
    ],
  },
  template_content: {
    cover_kicker: "The Wedding of",
    cover_title: "The Wedding of",
    open_button: "Enter",
    cover_apology: "Dear",
    opening_kicker: "Prologue",
    welcome_message:
      "Before the credits roll and the lights come up, there was a first look, a first laugh, and a promise we kept rehearsing until it became a life.",
    mempelai_kicker: "Starring",
    parents_label: "With the blessing of",
    story_kicker: "Scene",
    love_story_title: "Our Story",
    story_intro: "Three scenes that brought us to the same frame.",
    events_kicker: "Save the Date",
    events_title: "The Celebration",
    events_intro: "We would be honoured to have you with us as we say our vows.",
    events_note: "Save to calendar",
    maps_label: "Open Map",
    rundown_kicker: "The Programme",
    rundown_title: "Order of the Day",
    rundown_intro: "How the day will unfold, from the first arrival to the last farewell.",
    gallery_kicker: "Stills",
    gallery_title: "Precious Moments",
    gallery_quote: "Every love story is beautiful, but ours is our favourite.",
    video_kicker: "Action!",
    video_title: "Trailer",
    video_intro: "The day as it happened, kept in motion.",
    gift_kicker: "With Love",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your blessings are the most beautiful gift to us. Should you wish to give a token of love, you may do so here.",
    gift_signature: "With love and gratitude",
    copy_account_toast: "Account number copied",
    copy_address_toast: "Address copied",
    copy_address_button: "Copy address",
    dresscode_kicker: "Dresscode",
    dresscode_note: "Please avoid white and bright patterns.",
    wishes_kicker: "Prayers & Wishes",
    wishes_title: "Wishes",
    wishes_intro: "Write your best prayers and wishes for us.",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Your full name",
    wishes_message_label: "Message",
    wishes_message_placeholder: "Leave a wish for the couple",
    wishes_submit: "Send wishes",
    wishes_empty: "No wishes yet. Be the first.",
    inviting_kicker: "Also inviting",
    closing_kicker: "Thank You",
    closing_message:
      "It is an honour and a happiness for us to have you with us on our wedding day. Thank you for your prayers and your presence.",
    closing_see: "See you at the pictures.",
  },
}

DEMO_PROPS_BY_CODE["love-line"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  display_name: "#AlbarnFaye2028",
  couple_initials: "AF",
  groom_name: "Albarn",
  bride_name: "Faye",
  groom_full_name: "David Albarn",
  bride_full_name: "Faye Ashcroft",
  estimated_wedding_date: "2028-02-28",
  guest_name: "The Reed Family",
  groom_parents: "Bapak Bambang Prakoso & Ibu Sri Lestari",
  bride_parents: "Bapak Hadi Anindito & Ibu Ratna Sari",
  groom_instagram: "@david.albarn",
  bride_instagram: "@faye.ashcroft",
  opening_title: "",
  opening_description:
    "By the grace of God, we are getting married. Your presence and prayers will make the day so much happier.",
  quote_text:
    "And among His signs, He created for you spouses so that you may find tranquillity.",
  quote_source: "QS. Ar-Rum: 21",
  sessions: [
    {
      name: "Solemnisation",
      date: "2028-02-28",
      time: "15:00",
      venue: "Villa Mawar",
      address: "Jl. Bukit Indah No. 8, Bogor",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
  ],
  stories: [
    {
      title: "First met",
      description:
        "It began with a quick chat at a coffee shop, and we clicked so well that we lost track of time.",
    },
    {
      title: "Hanging out",
      description:
        "Rain, traffic jams and an umbrella far too small. It's all funny when you go through it together.",
    },
    {
      title: "Engagement",
      description: "One simple question, and the fastest answer ever given: yes.",
    },
    {
      title: "Towards halal",
      description:
        "Now we're ready to begin a new chapter, and you'll be there to witness it.",
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "15:00", description: "Solemnisation" },
    { time: "16:00", description: "Meet and greet" },
    { time: "18:00", description: "Dinner" },
    { time: "19:30", description: "Dance party" },
  ],
  dresscode_visible: true,
  dresscode: {
    title: "Dress Code",
    description:
      "Your presence is the greatest gift, but we'd love it if you dressed in our colour palette.",
    colors: [
      { hex: "#1B1B1B", name: "Ink" },
      { hex: "#6F7B5F", name: "Olive" },
      { hex: "#C9B99A", name: "Sand" },
      { hex: "#EFE5D6", name: "Cream" },
      { hex: "#B05A4F", name: "Terracotta" },
    ],
  },
  gift_accounts: [
    {
      provider_name: "BCA",
      account_number: "0660580697",
      account_name: "a/n Faye Ashcroft",
      type: "bank",
    },
    {
      provider_name: "Bank Central Asia (BCA)",
      account_number: "12132131231",
      account_name: "a/n David Albarn",
      type: "bank",
    },
  ],
  gift_address_name: "Albarn & Faye",
  gift_address: "Jl. Bukit Indah No. 8, Bogor, Jawa Barat 16143",
  inviting_families: [
    "Keluarga Besar Bapak Bambang Prakoso & Ibu Sri Lestari",
    "Keluarga Besar Bapak Hadi Anindito & Ibu Ratna Sari",
    "Sahabat serta kerabat Albarn & Faye",
  ],
  template_content: {
    ...DEMO_PROPS_BY_CODE["sandhya"].template_content,
    cover_apology: "We apologize for any misspelling of your name or title.",
    cover_kicker: "you're invited to our wedding",
    cover_guest_label: "Dear honoured guest",
    open_button: "Open Invitation",
    opening_kicker: "with grateful hearts",
    mempelai_kicker: "two people, one story",
    mempelai_title: "The Couple",
    person_one_label: "the one",
    person_two_label: "the beauty",
    parents_label_male: "son of",
    parents_label_female: "daughter of",
    story_kicker: "our journey",
    love_story_title: "Story",
    story_intro: "",
    events_kicker: "details of our big day",
    events_title: "Date & Venue",
    events_intro: "",
    maps_label: "Open Map",
    countdown_intro: "counting down",
    inviting_kicker: "with honour",
    inviting_title: "Turut Mengundang",
    inviting_intro: "",
    rundown_kicker: "programme",
    rundown_title: "Schedule",
    rundown_intro: "",
    gallery_kicker: "our moments",
    gallery_title: "Gallery",
    video_title: "Wedding Film",
    video_intro: "The day as it happened, kept in motion.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your blessings are more than enough. If you'd like to give more, we'll receive it with deep gratitude.",
    gift_button: "Direct Transfer",
    gift_send_label: "Send Gift",
    gift_transfer_note: "Transfer directly to the account below:",
    gift_address_note: "Send your gift to the address below:",
    dresscode_kicker: "Dress Code",
    dresscode_intro:
      "Your presence is the greatest gift, but we'd love it if you dressed in our colour palette.",
    wishes_title: "Prayers & Wishes",
    wishes_intro: "Leave your best prayers and wishes for us.",
    wishes_name_label: "Your name",
    wishes_name_placeholder: "Your full name",
    wishes_message_label: "Your wish",
    wishes_message_placeholder: "ex. congrats for this event",
    wishes_submit: "Submit now",
    wishes_empty: "No wishes yet. Be the first.",
    copy_account_toast: "Account number copied",
    copy_address_toast: "Address copied",
    closing_message:
      "Thank you for being part of our story. See you on the big day!",
  },
}

// Reference demo photos, vendored for the design preview only. Real couples
// always use their own uploads; nothing here is ever shown on a live invitation.
const DEMO_SKM = {
  cover: "/templates/songket-marun/demo/cover.webp",
  putra: "/templates/songket-marun/demo/putra.webp",
  venue: "/templates/songket-marun/demo/venue.webp",
  closing: "/templates/songket-marun/demo/closing.webp",
  g1: "/templates/songket-marun/demo/gallery-1.webp",
  g2: "/templates/songket-marun/demo/gallery-2.webp",
}

// Ceriavite (kids) demo. One name, one parent line, "Walimatul Khitan" copy —
// the same props the `?event=` registration flow writes for a khitanan profile.
// Sample names/photos are Aksaraa's own; never the reference couple's.
DEMO_PROPS_BY_CODE["songket-marun"] = {
  slug: "demo",
  groom_name: "Raka",
  groom_full_name: "Raka Pratama",
  estimated_wedding_date: "2026-12-20",
  guest_name: "Tamu Undangan",
  cover_photos: [DEMO_SKM.cover, DEMO_SKM.venue, DEMO_SKM.closing],
  couple_illustration_url: DEMO_SKM.cover,
  groom_photo_url: [DEMO_SKM.putra],
  groom_parents: "Bapak Hendra Pratama & Ibu Sari Dewi",
  opening_title: "Bismillahirrahmanirrahim",
  opening_description:
    "Dengan memohon rahmat dan rida Allah SWT, kami bermaksud menyelenggarakan walimatul khitan putra kami tercinta. Merupakan suatu kehormatan apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.",
  quote_text:
    "Ya Tuhanku, anugerahkanlah kepadaku (seorang anak) yang termasuk orang-orang yang saleh.",
  quote_source: "QS. Ash-Shaffat: 100",
  sessions: [
    {
      name: "Walimatul Khitan",
      date: "2026-12-20",
      time: "10:00-14:00 WIB",
      venue: "Kediaman Bapak Hendra Pratama",
      address: "Jl. Melati No. 12, Medan Kota, Sumatera Utara",
      maps_url: "https://maps.google.com/?q=Medan",
    },
    {
      name: "Syukuran",
      date: "2026-12-20",
      time: "19:00-21:00 WIB",
      venue: "Aula Serbaguna Melati",
      address: "Jl. Melati Raya No. 40, Medan Baru, Sumatera Utara",
      maps_url: "https://maps.google.com/?q=Medan+Baru",
    },
  ],
  gallery_photos: [DEMO_SKM.g1, DEMO_SKM.g2, DEMO_SKM.putra, DEMO_SKM.venue, DEMO_SKM.cover, DEMO_SKM.closing],
  gift_accounts: [
    { provider_name: "Bank Mandiri", account_number: "1234567890", account_name: "Hendra Pratama", type: "bank" },
  ],
  gift_address: "Jl. Melati No. 12, Medan Kota, Sumatera Utara",
  gift_address_name: "Hendra Pratama",
  gift_section_visible: true,
  inviting_families: [
    "Keluarga Bapak Hendra Pratama",
    "Keluarga Ibu Sari Dewi",
    "Kerabat dan Sahabat",
  ],
  inviting_families_visible: true,
  event_type: "khitanan",
  subject_gender: "putra",
  event_labels: eventLabels("khitanan", "putra"),
  feature_gates: {
    story: false,
    gift_address: true,
    inviting_families: true,
    video: false,
    qr_code_book: false,
  },
  template_content: {
    closing_message:
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu. Atas kehadiran dan doanya kami ucapkan terima kasih.",
  },
}

// Ubin Ottoman demo: the same Ceriavite kids shape, different palette and
// section rhythm. Reference demo photos, vendored under /templates/ubin-ottoman/
// for the design preview only — a real couple always sees their own uploads.
const DEMO_UBIN = {
  cover: "/templates/ubin-ottoman/demo/cover.webp",
  putra: "/templates/ubin-ottoman/demo/putra.webp",
  venue: "/templates/ubin-ottoman/demo/venue.webp",
  gallery: [
    "/templates/ubin-ottoman/demo/gallery-1.webp",
    "/templates/ubin-ottoman/demo/gallery-2.webp",
    "/templates/ubin-ottoman/demo/gallery-3.webp",
    "/templates/ubin-ottoman/demo/gallery-4.webp",
  ],
}

DEMO_PROPS_BY_CODE["ubin-ottoman"] = {
  slug: "demo",
  groom_name: "Alfatih",
  groom_full_name: "Raka Alfatih Pratama",
  estimated_wedding_date: "2027-03-14",
  guest_name: "Tamu Undangan",
  cover_photos: [DEMO_UBIN.putra, DEMO_UBIN.venue, DEMO_UBIN.cover],
  couple_illustration_url: DEMO_UBIN.putra,
  groom_photo_url: [DEMO_UBIN.putra],
  groom_parents: "Bapak Hendra Pratama & Ibu Sari Dewi",
  groom_instagram: "rakaalfatih",
  opening_title: "Bismillahirrahmanirrahim",
  opening_description:
    "Dengan memohon rahmat dan rido Allah SWT, kami mengundang Bapak/Ibu/Saudara pada tasyakuran khitanan putra kami:",
  quote_text:
    "Ya Tuhanku, jadikanlah aku dan anak cucuku orang yang tetap melaksanakan salat, ya Tuhan kami, perkenankanlah doaku.",
  quote_source: "QS. Ibrahim: 40",
  sessions: [
    {
      name: "Tasyakuran Khitan",
      date: "2027-03-14",
      time: "10:00",
      venue: "Kediaman Bapak Hendra Pratama",
      address: "Jl. Melati No. 12, Medan Kota, Sumatera Utara",
      maps_url: "https://maps.google.com/?q=Medan",
    },
    {
      name: "Syukuran Keluarga",
      date: "2027-03-14",
      time: "19:00",
      venue: "Aula Serbaguna Melati",
      address: "Jl. Melati Raya No. 40, Medan Baru, Sumatera Utara",
      maps_url: "https://maps.google.com/?q=Medan+Baru",
    },
  ],
  gallery_photos: DEMO_UBIN.gallery,
  // Demo-only khitanan track (shared with Songket Marun). A real couple always
  // hears profile.track_url.
  track_url: ASSETS.kidsMusic,
  auto_play: true,
  gift_accounts: [
    { provider_name: "Bank Mandiri", account_number: "1234567890", account_name: "Hendra Pratama", type: "bank" },
  ],
  gift_address: "Jl. Melati No. 12, Medan Kota, Sumatera Utara",
  gift_address_name: "Hendra Pratama",
  gift_section_visible: true,
  inviting_families: [
    "Keluarga Bapak Hendra Pratama",
    "Keluarga Ibu Sari Dewi",
    "Kerabat dan Sahabat",
  ],
  inviting_families_visible: true,
  event_type: "khitanan",
  subject_gender: "putra",
  event_labels: eventLabels("khitanan", "putra"),
  feature_gates: {
    story: false,
    gift_address: true,
    inviting_families: true,
    video: false,
    qr_code_book: false,
  },
  template_content: {
    cover_kicker: "Tasyakuran Khitan",
    closing_message:
      "Merupakan kehormatan dan kebahagiaan bagi kami atas kehadiran serta doa restu Bapak/Ibu/Saudara.",
  },
}

// Lentera Zamrud demo: same kids content, its own reference photos.
DEMO_PROPS_BY_CODE["lentera-zamrud"] = {
  ...DEMO_PROPS_BY_CODE["songket-marun"],
  event_type: "khitanan",
  subject_gender: "putra",
  event_labels: eventLabels("khitanan", "putra"),
  cover_photos: [
    "/templates/lentera-zamrud/demo/cover.webp",
    "/templates/lentera-zamrud/demo/putra.webp",
    "/templates/lentera-zamrud/demo/penutup.webp",
  ],
  couple_illustration_url: "/templates/lentera-zamrud/demo/cover.webp",
  groom_photo_url: ["/templates/lentera-zamrud/demo/putra.webp"],
  gallery_photos: [
    "/templates/lentera-zamrud/demo/gallery-1.webp",
    "/templates/lentera-zamrud/demo/gallery-2.webp",
    "/templates/lentera-zamrud/demo/gallery-3.webp",
    "/templates/lentera-zamrud/demo/gallery-4.webp",
  ],
  template_content: {
    cover_kicker: "Walimatul Khitan",
    closing_message:
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu untuk putra kami.",
  },
}

// Fresco — the Mediterranean painted-invitation demo. Names, venues, stories
// and photographs are Aksaraa's own sample content (the same couple as the
// Sandhya demo); nothing is borrowed from the reference couple.

// Majestic — beaded ivory invitation. Sample copy is Indonesian (the template's
// own defaults) and the photographs are Aksaraa's demo set, never the
// reference couple's.
DEMO_PROPS_BY_CODE.majestic = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  quote_text:
    "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu dapat ketenangan hati dan menjadikan kasih sayang di antara kamu.",
  quote_source: "QS. Ar-Rum: 21",
  slug: "demo",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: "2027-09-18",
  cover_photos: [`${DE}/cover-2.webp`, `${DE}/cover-1.webp`],
  couple_illustration_url: `${DE}/cover.webp`,
  guest_name: "Tamu Undangan",
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  groom_parents: "Bapak David Albarn & Ibu Maria Albarn",
  bride_parents: "Bapak Robert Reed & Ibu Anne Reed",
  sessions: [
    {
      name: "Akad Nikah",
      date: "2027-09-18",
      time: "09.00 - 11.00 WIB",
      venue: "Masjid Agung Al-Azhar",
      address: "Jl. Sisingamangaraja No. 1, Kebayoran Baru, Jakarta Selatan",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Resepsi Pernikahan",
      date: "2027-09-18",
      time: "18.00 WIB - Selesai",
      venue: "The Grand Ballroom, Hotel Mulia",
      address: "Jl. Asia Afrika No. 8, Senayan, Jakarta Pusat",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "Pertemuan Pertama",
      year: "2019",
      description:
        "Berawal dari perkenalan sederhana di sebuah kedai kopi, obrolan singkat itu tumbuh menjadi kebiasaan yang selalu dinantikan.",
      image_url: `${DE}/cover.webp`,
    },
    {
      title: "Mulai Berjalan Bersama",
      year: "2023",
      description:
        "Tahun-tahun berikutnya kami lalui dengan saling menemani, saling menguatkan, dan belajar memahami satu sama lain.",
      image_url: `${DE}/cover-1.webp`,
    },
    {
      title: "Menuju Selamanya",
      year: "2027",
      description:
        "Hari ini kami memilih untuk melangkah bersama, dan kami mengundang Anda untuk menjadi bagian dari awal perjalanan kami.",
      image_url: `${DE}/cover-2.webp`,
    },
  ],
  gallery_photos: [...DE_GALLERY],
  video_url: "https://youtu.be/-ARVwU58l7A",
  rundown_visible: true,
  rundown: [
    { time: "17.00", description: "Kedatangan Tamu & Welcome Drink" },
    { time: "17.30", description: "Upacara Pernikahan" },
    { time: "19.00", description: "Jamuan Malam" },
  ],
  dresscode: {
    title: "Formal",
    description:
      "Kami memohon Bapak/Ibu/Saudara/i berkenan hadir dengan pakaian formal untuk turut menyemarakkan hari istimewa kami.",
    colors: [
      { hex: "#5c6342", name: "Sage" },
      { hex: "#c3a06a", name: "Emas" },
      { hex: "#e6d8c6", name: "Krem" },
      { hex: "#7c2b3a", name: "Marun" },
    ],
  },
  gift_accounts: [
    { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "David Albarn", type: "bank" },
    { provider_name: "Bank Mandiri", account_number: "1370012345678", account_name: "Faye Reed", type: "bank" },
  ],
  gift_address: "Jl. Sisingamangaraja No. 333, Pematangsiantar, Sumatera Utara, 21142",
  gift_address_name: "David Albarn & Faye Reed",
  track_url: ASSETS.demoAudio,
  inviting_families: ["Keluarga Besar Bapak David Albarn", "Keluarga Besar Bapak Robert Reed", "Kerabat dan Sahabat"],
  feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  template_content: {
    cover_kicker: "Kami Akan Menikah",
    cover_guest_label: "Kepada Yth. Bapak/Ibu/Saudara/i",
    open_button: "Buka Undangan",
    gate_hint: "Ketuk untuk Membuka",
    mempelai_kicker: "Kedua Mempelai",
    mempelai_title: "Mempelai",
    person_one_label: "Mempelai Pertama",
    person_two_label: "Mempelai Kedua",
    parents_label: "Putra/Putri dari",
    story_kicker: "Cerita Kami",
    love_story_title: "Kisah Cinta",
    story_intro: "Bab-bab kecil yang membawa kami sampai ke hari ini.",
    events_kicker: "Rangkaian Acara",
    events_title: "The Wedding Day",
    events_note: "Kami menantikan kehadiran Anda di hari istimewa kami.",
    maps_label: "Lihat Lokasi",
    calendar_button: "Simpan Tanggal",
    countdown_title: "Save the Date",
    countdown_intro: "Menuju hari bahagia kami",
    inviting_kicker: "Turut Mengundang",
    inviting_title: "Keluarga & Kerabat",
    inviting_intro: "Dengan penuh rasa syukur, kami juga menghadirkan keluarga yang turut mengundang.",
    rundown_title: "Rangkaian Hari",
    rundown_intro: "Kami menyiapkan rangkaian acara berikut agar Anda tidak melewatkan momen apa pun.",
    gallery_kicker: "Galeri",
    gallery_title: "Gallery of Us",
    gallery_intro: "Sepenggal kenangan sebelum hari istimewa ini.",
    gallery_quote: "Setiap kisah cinta indah, tetapi kisah kami adalah favorit kami.",
    video_kicker: "Video",
    video_title: "The Film",
    video_intro: "Hari kami, dalam gerak dan gambar.",
    gift_kicker: "Tanda Kasih",
    gift_intro_title: "The Wedding Gift",
    gift_intro_description:
      "Doa restu Bapak/Ibu/Saudara/i adalah hadiah terindah bagi kami. Bila berkenan memberikan tanda kasih, dapat melalui kanal berikut.",
    gift_send_label: "Kirim Hadiah",
    copy_account_button: "Salin Nomor",
    copy_address_button: "Salin Alamat",
    copy_account_toast: "Nomor rekening disalin",
    copy_address_toast: "Alamat disalin",
    dresscode_kicker: "Dress Code",
    dresscode_intro: "Beberapa catatan kecil",
    dresscode_note: "Mohon hindari warna putih — warna tersebut kami sediakan untuk mempelai.",
    wishes_kicker: "Doa & Ucapan",
    wishes_title: "Wishes",
    wishes_intro: "Sampaikan doa dan harapan terbaik untuk kami di hari istimewa ini.",
    wishes_name_label: "Nama Anda",
    wishes_name_placeholder: "Nama lengkap",
    wishes_message_label: "Ucapan & doa",
    wishes_message_placeholder: "Tuliskan pesan Anda",
    wishes_submit: "Kirim Ucapan",
    wishes_empty: "Belum ada ucapan. Jadilah yang pertama.",
    wishes_loading: "Memuat ucapan",
    closing_title: "Terima Kasih",
    closing_message:
      "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    countdown_days: "Hari",
    countdown_hours: "Jam",
    countdown_minutes: "Menit",
    countdown_seconds: "Detik",
  },
}

// Fresco — the Mediterranean painted-invitation demo. Names, venues, stories
// and photographs are Aksaraa's own sample content (the same couple as the
// Sandhya demo); nothing is borrowed from the reference couple.
DEMO_PROPS_BY_CODE.fresco = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  estimated_wedding_date: "2027-06-12",
  guest_name: "Tamu Undangan",
  groom_parents: "Mr. & Mrs. Albarn",
  bride_parents: "Mr. & Mrs. Reed",
  sessions: [
    {
      name: "The Ceremony",
      date: "2027-06-12",
      time: "5:30 PM",
      venue: "Villa Uluwatu",
      address: "Jl. Raya Uluwatu No. 12, Pecatu, Badung, Bali 80361",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Dinner & Dancing",
      date: "2027-06-12",
      time: "7:30 PM",
      venue: "The Terrace, Villa Uluwatu",
      address: "Jl. Raya Uluwatu No. 12, Pecatu, Badung, Bali 80361",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "",
      description:
        "Some of the best love stories begin unexpectedly, and ours was no different.",
    },
    {
      title: "",
      description:
        "What started as a chance encounter soon became endless conversations, spontaneous adventures, and countless memories together.",
    },
    {
      title: "",
      description:
        "Somewhere along the way, we found our favourite place: by each other's side.",
    },
    {
      title: "",
      description:
        "And now we are ready for our greatest adventure yet — a lifetime together.",
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "17:00", description: "Guests Arrival & Welcome Drinks" },
    { time: "17:30", description: "Ceremony" },
    { time: "19:15", description: "Cocktail Hour" },
    { time: "20:30", description: "Dinner" },
    { time: "22:30", description: "Cake & Toasts" },
    { time: "23:00", description: "First Dance" },
    { time: "23:15", description: "Dancing under the Stars" },
  ],
  dresscode: {
    title: "Black Tie",
    description:
      "Under a Mediterranean sky, with the sea as our witness — wear the dress you have dreamed of, and dance until the last star fades.",
    colors: [
      { hex: "#585b2f", name: "Olive" },
      { hex: "#efe3cf", name: "Sand" },
      { hex: "#c9a24b", name: "Gold" },
      { hex: "#7f1f2a", name: "Burgundy" },
    ],
  },
  video_url: "https://youtu.be/-ARVwU58l7A",
  // The reference's own score, vendored for the demo (see docs §4/§9).
  track_url: "/templates/fresco/music.mp3",
  template_content: {
    cover_kicker: "We invite you to\ncelebrate our wedding",
    open_button: "Tap to open",
    countdown_title: "Countdown",
    countdown_intro: "Until",
    opening_title: "A Word of Welcome",
    mempelai_kicker: "The Couple",
    profiles_intro: "Two families, one long table, and the sea as our witness.",
    parents_label: "Blessed by",
    love_story_title: "Our Story",
    events_title: "The Celebration",
    events_kicker: "Ceremony & Dinner",
    events_note: "Doors open thirty minutes before the ceremony.",
    maps_label: "View on Map",
    inviting_title: "With Honor",
    inviting_intro: "We also present the families who extend this invitation alongside us.",
    rundown_title: "The Day",
    rundown_kicker: "Program",
    rundown_intro: "Our wedding day, from sunset drinks to the last dance.",
    gallery_title: "Gallery",
    gallery_intro: "A few frames from the days that led us here.",
    gallery_quote: "Every love story is beautiful, but ours is my favourite.",
    video_kicker: "The Film",
    video_title: "Our Film",
    video_intro: "The day as it happened, kept in motion.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description: "Your presence is our greatest gift.",
    gift_wish:
      "If you wish to honour us with a gift, we kindly prefer monetary contributions.",
    gift_button: "View bank details",
    dresscode_kicker: "Dress Code",
    dresscode_note: "Please reserve white for the couple.",
    wishes_title: "Best Wishes",
    wishes_intro: "Leave a wish, a prayer, or a memory for us to keep.",
    wishes_name_label: "Your name",
    wishes_name_placeholder: "Full name",
    wishes_message_label: "A message for the couple",
    wishes_message_placeholder: "We would be delighted to hear from you.",
    wishes_submit: "Send wishes",
    wishes_empty: "No wishes yet. Be the first.",
    closing_message: "Thank you for being part of our story.",
    copy_account_toast: "Account number copied",
    copy_address_toast: "Address copied",
    copy_address_button: "Copy address",
  },
}

// Majestic — beaded ivory invitation. Sample copy is Indonesian (the template's
// own defaults) and the photographs are Aksaraa's demo set, never the
// reference couple's.

// Emerald Heirloom — Victorian emerald-and-lace invitation. Sample copy is the
// reference's English voice; couple, dates, venues, photographs and wishes are
// Aksaraa's own demo set (never the reference couple's).
DEMO_PROPS_BY_CODE["emerald-heirloom"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  estimated_wedding_date: "2027-05-30",
  guest_name: "Tamu Undangan",
  groom_parents: "First son of Mr. & Mrs. Albarn",
  bride_parents: "Daughter of Mr. & Mrs. Reed",
  sessions: [
    {
      name: "Holy Matrimony",
      date: "2027-05-30",
      time: "09.00 - 11.00 AM",
      venue: "Bride House",
      address: "Jl. Jend. Sudirman Kav. 1, Karet Tengsin, Tanah Abang, Jakarta Pusat 10220",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Wedding Reception",
      date: "2027-05-30",
      time: "03.00 - 09.00 PM",
      venue: "The Garden Pavilion",
      address: "Jl. Jend. Sudirman Kav. 1, Karet Tengsin, Tanah Abang, Jakarta Pusat 10220",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "The First Chapter",
      description:
        "We have shared countless adventures that brought us closer together. With each laugh, shared secret and late-night conversation, our bond deepened.",
      image_url: `${DE}/cover-1.webp`,
    },
    {
      title: "The Promise",
      description:
        "Somewhere between the long walks and the quiet mornings, love stopped being a possibility and became a home we both recognised.",
      image_url: `${DE}/cover-2.webp`,
    },
    {
      title: "The Garden",
      description:
        "Now, surrounded by cherished friends and family, we are excited to embark on this beautiful journey of marriage.",
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "09.00", description: "Guests Arrival" },
    { time: "09.30", description: "Holy Matrimony" },
    { time: "11.00", description: "Family Portraits" },
    { time: "15.00", description: "Reception Opens" },
    { time: "17.30", description: "Cake & Toasts" },
    { time: "19.00", description: "First Dance" },
  ],
  dresscode: {
    title: "Garden Formal",
    description:
      "In the green of the garden and the cream of the lace, we would love to see you in the palette below.",
    colors: [
      { hex: "#566a58", name: "Sage" },
      { hex: "#e9f6e4", name: "Ivory" },
      { hex: "#6e2237", name: "Burgundy" },
      { hex: "#c9a24b", name: "Gold" },
    ],
  },
  gift_accounts: [
    { provider_name: "Bank Mandiri", account_number: "1370012345678", account_name: "David Albarn", type: "bank" },
    { provider_name: "Bank Central Asia (BCA)", account_number: "8200891083", account_name: "Faye Reed", type: "bank" },
  ],
  gift_address: "Jl. Jend. Sudirman Kav. 1, Karet Tengsin, Jakarta Pusat 10220",
  gift_address_name: "David Albarn & Faye Reed",
  inviting_families: [
    "Keluarga Bapak & Ibu Albarn",
    "Keluarga Bapak & Ibu Reed",
    "Keluarga Besar Kedua Mempelai",
  ],
  // The reference has no "Kalimat Pembuka" band: the cover, the countdown and
  // the mempelai follow each other directly. The surface still exists for a
  // couple who fills these fields (see docs §5), so the demo leaves them empty.
  opening_title: "",
  opening_description: "",
  quote_text: "",
  quote_source: "",
  video_url: "https://youtu.be/-ARVwU58l7A",
  livestream_visible: true,
  livestream: {
    title: "Live Streaming",
    description: "Join us from wherever you are, as we say our vows.",
    buttonLabel: "Join Live",
    url: "https://youtu.be/-ARVwU58l7A",
  },
  feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  template_content: {
    cover_kicker: "We Invite You to\nThe Wedding of",
    open_button: "Open Invitation",
    cover_guest_label: "Dear,",
    cover_apology: "We apologize for any misspelling of your name or title.",
    welcome_invite: "We're getting married.",
    opening_kicker: "A Word of Welcome",
    countdown_title: "Save The Date",
    countdown_intro: "Counting the days until",
    save_date_label: "Save The Date",
    mempelai_title: "Bride & Groom",
    mempelai_kicker: "Bride & Groom",
    profiles_intro:
      "With great joy and respect, we cordially invite you to attend the wedding celebration of our beloved son and daughter.",
    parents_label: "Child of",
    love_story_title: "Our Story",
    story_kicker: "Chapters",
    story_intro: "A few of the moments that led us here.",
    events_title: "Event & Venue",
    events_kicker: "The Celebration",
    events_intro:
      "With due respect, we would like to inform you that for those who wish to attend, below are the details of the time and venue of the event.",
    events_note: "Doors open thirty minutes before the ceremony.",
    maps_label: "See Location",
    inviting_kicker: "With Honor",
    inviting_title: "Turut Mengundang",
    inviting_intro: "Together with the families who extend this invitation alongside us.",
    rundown_title: "Rundown",
    rundown_kicker: "Program",
    rundown_intro: "The order of our celebration, from the first arrival to the last dance.",
    gallery_title: "Our Gallery",
    gallery_intro: "A few frames from the days that led us here.",
    gallery_quote: "Every love story is beautiful, but ours is my favourite.",
    video_kicker: "Our Film",
    video_title: "Our Film",
    video_intro: "The day as it happened, kept in motion.",
    livestream_cta: "Join Live",
    gift_intro_title: "E - Gift",
    gift_intro_description: "Ladies and gentlemen, you can give digital gifts to us via the form below.",
    gift_wish: "Your presence is the greatest gift, but if you wish to honour us with a gift, we would be grateful.",
    gift_button: "Wedding Gift",
    dresscode_kicker: "Dress Code",
    dresscode_title: "Garden Formal",
    dresscode_intro:
      "In the green of the garden and the cream of the lace, we would love to see you in the palette below.",
    dresscode_note: "Please reserve white for the couple.",
    wishes_title: "Wedding Wishes",
    wishes_intro: "Leave a wish, a prayer, or a memory for us to keep.",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Your full name",
    wishes_message_label: "Message",
    wishes_message_placeholder: "Leave a wish for the couple",
    wishes_submit: "Send Greeting",
    wishes_empty: "No wishes yet. Be the first.",
    closing_kicker: "Thank You",
    closing_message: "Thank you for being part of our story.",
    copy_account_toast: "Account number copied",
    copy_address_toast: "Address copied",
    copy_address_button: "Copy address",
    copy_account_button: "Copy account number",
  },
}

// Olan — classical oil-painting split screen. English sample copy (the
// template's own defaults are English) and Aksaraa's demo couple/photos,
// never the reference's.
DEMO_PROPS_BY_CODE.olan = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  groom_name: "Albarn",
  bride_name: "Faye",
  groom_full_name: "David Albarn",
  bride_full_name: "Faye Reed",
  display_name: "#TheAlbarns",
  estimated_wedding_date: "2027-01-04",
  guest_name: "Tamu Undangan",
  cover_photos: [`${DE}/cover-2.webp`, `${DE}/cover-3.webp`],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  gallery_photos: [...DE_GALLERY],
  groom_parents: "The son of Mr. Albarn & Mrs. Reed",
  bride_parents: "The daughter of Mr. Reed & Mrs. Reed",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  opening_title: "The Wedding Of",
  opening_description:
    "Assalamualaikum Warahmatullahi Wabarakatuh. With the blessing and mercy of Allah SWT, we cordially invite you to the wedding of",
  quote_text:
    "And among His signs is this, that He created for you mates from among yourselves, that you may dwell in tranquillity with them, and He has put love and mercy between your hearts.",
  quote_source: "QS. Ar-Rum: 21",
  sessions: [
    {
      name: "Religious Ceremony",
      date: "2027-01-04",
      time: "09:00 - 10:00",
      venue: "The Gherkin Hall",
      address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Wedding Celebration",
      date: "2027-01-04",
      time: "11:00 - 14:00",
      venue: "The Gherkin Hall",
      address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "Our First Sight",
      description:
        "It started with a first glance — not the dramatic kind from the films, but enough to make the heart skip. We did not fall in love at once; from that day on, everything simply clicked.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "The Little Things",
      description:
        "Coffee that grew cold while we talked, long walks home that took twice as long, and the quiet certainty that we had found our favourite person.",
      image_url: `${DE}/cover-4.webp`,
    },
    {
      title: "Forever Starts Here",
      description:
        "Somewhere between an ordinary hello and this extraordinary day, we decided to spend the rest of our lives together.",
      image_url: `${DE}/cover-5.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "11:00 AM", description: "Grand Entrance" },
    { time: "11:15 AM", description: "Cut the cake & Speeches" },
    { time: "11:30 AM", description: "Photo Session" },
    { time: "12:30 PM", description: "First Dance Bride & Groom" },
    { time: "01:00 PM", description: "Games" },
    { time: "01:30 PM", description: "Grand Exit" },
  ],
  dresscode: {
    title: "Dress Code",
    description: "Elegant attire in warm earth tones — please reserve white for the couple.",
    colors: [
      { hex: "#7e3942", name: "Maroon" },
      { hex: "#e4d5c0", name: "Sand" },
      { hex: "#1e3f43", name: "Forest" },
      { hex: "#c8a24a", name: "Gold" },
    ],
  },
  livestream: {
    title: "Live Streaming",
    description: "Join our celebration from wherever you are.",
    buttonLabel: "Watch Here",
    url: "https://youtu.be/-ARVwU58l7A",
  },
  livestream_visible: true,
  video_url: "https://youtu.be/-ARVwU58l7A",
  track_url:
    "https://ylmfgorryxzpdckkebnr.supabase.co/storage/v1/object/public/media/user-tracks/t-1790768253171-AUD-20260930-WA0016.mp3",
  auto_play: false,
  gift_accounts: [
    { provider_name: "Bank Central Asia (BCA)", account_number: "7297648165", account_name: "Faye Reed", type: "bank" },
    { provider_name: "Bank Mandiri", account_number: "1370012345678", account_name: "David Albarn", type: "bank" },
  ],
  gift_address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
  gift_address_name: "David Albarn & Faye Reed",
  inviting_families: [
    "The Family of Mr. Albarn & Mrs. Reed",
    "The Family of Mr. Reed & Mrs. Reed",
    "The Extended Families of the Bride and Groom",
  ],
  feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  template_content: {
    cover_kicker: "Wedding Invitation",
    cover_guest_label: "Dear",
    open_button: "Open Invitation",
    wedding_of_label: "The Wedding Of",
    gallery_title: "Portraits of Us",
    gallery_intro: "",
    video_title: "Our Footage",
    video_caption: "Our Romantic Engaged",
    countdown_title: "Countdown",
    countdown_days: "Days",
    countdown_hours: "Hours",
    countdown_minutes: "Minutes",
    countdown_seconds: "Seconds",
    calendar_button: "Add to Calendar",
    agenda_title: "Wedding Day",
    events_intro:
      "To fulfil the requirements of our faith and follow the sunnah of the Prophet in building a family that is sakinah, mawaddah, warahmah, which, God willing, will be held on:",
    maps_label: "View Maps",
    inviting_title: "With Honor",
    inviting_intro: "We also present the families who extend this invitation alongside us.",
    rundown_title: "Rundown",
    love_story_title: "Our Story",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your blessing and your presence at our wedding are enough for us. However, if you wish to give a gift, we provide a digital envelope to make it easier for you. Thank you.",
    gift_account_label: "Account Number",
    gift_name_label: "Account Name",
    gift_address_title: "Send a Gift",
    copy_account_toast: "Account number copied",
    copy_address_button: "Copy Address",
    copy_address_toast: "Address copied",
    dresscode_title: "Dress Code",
    dresscode_intro: "Elegant attire in warm earth tones — please reserve white for the couple.",
    wishes_title: "Wedding Wish",
    wishes_intro: "",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Your name",
    wishes_message_label: "Message",
    wishes_message_placeholder: "Give your wish...",
    wishes_submit: "Send",
    wishes_empty: "Be the first to leave a wish.",
    wishes_more: "Show more comments",
    wishes_loading: "Loading",
    closing_title: "Thank You",
    closing_message:
      "Family & Friends. From the bottom of our hearts we want to thank you for being part of our big day. We are extremely lucky to have each of you in our lives and honoured that you could be here with us.",
  },
}

// Swan Garden — the painted-garden demo. Couple, venues, stories and photos are
// Aksaraa's own sample content (the Sandhya couple); nothing comes from the
// reference invitation.
DEMO_PROPS_BY_CODE["swan-garden"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  estimated_wedding_date: "2027-04-10",
  guest_name: "Tamu Undangan",
  groom_parents: "The Son of Mr. & Mrs. Albarn",
  bride_parents: "The Daughter of Mr. & Mrs. Reed",
  sessions: [
    {
      name: "Holy Matrimony",
      date: "2027-04-10",
      time: "09:00 - 10:00",
      venue: "The Royal Garden Chapel",
      address: "Jl. Raya Ubud No. 88, Gianyar, Bali 80571",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Reception",
      date: "2027-04-10",
      time: "11:00 - 14:00",
      venue: "The Royal Garden Chapel",
      address: "Jl. Raya Ubud No. 88, Gianyar, Bali 80571",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  quote_text: "A successful marriage requires falling in love many times, always with the same person.",
  quote_source: "Mignon McLaughlin",
  opening_title: "Warmest Greetings",
  opening_description:
    "With grateful hearts we invite you to share the day our two families become one, in a garden by the water.",
  stories: [
    {
      title: "First Meet",
      description:
        "It all started with a smile — two souls crossing paths at the right time, in the right place.",
      image_url: `${DE}/cover-1.webp`,
    },
    {
      title: "Together",
      description:
        "Through every laugh, every challenge, and every quiet moment, we have grown side by side.",
      image_url: `${DE}/cover-2.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "09:00", description: "Holy Matrimony" },
    { time: "10:00", description: "Family Photographs" },
    { time: "11:00", description: "Reception Opens" },
    { time: "11:30", description: "Speeches & Cake" },
    { time: "12:30", description: "First Dance" },
    { time: "14:00", description: "Farewell" },
  ],
  dresscode: {
    title: "Garden Formal — earthy tones, dusty rose and sage",
    description: "Elegant",
    colors: [
      { hex: "#723d4c", name: "Plum" },
      { hex: "#c9a24b", name: "Gold" },
      { hex: "#3b5d3b", name: "Leaf" },
      { hex: "#e8c7d0", name: "Blush" },
    ],
  },
  livestream: {
    title: "Live Streaming",
    description: "Join our ceremony from wherever you are.",
    buttonLabel: "Open Link",
    url: "https://youtu.be/-ARVwU58l7A",
  },
  video_url: "https://youtu.be/-ARVwU58l7A",
  inviting_families: ["Keluarga Bapak David Albarn", "Keluarga Bapak Faye Reed"],
  template_content: {
    cover_kicker: "Wedding Invitation",
    open_button: "Open Invitation",
    mempelai_title: "The Wedding Of",
    mempelai_intro: "We cordially invite you to celebrate our wedding",
    countdown_title: "Save the Date",
    save_date_label: "Add to Calendar",
    events_title: "The Wedding Day",
    maps_label: "View Maps",
    dresscode_title: "Dresscode",
    dresscode_note: "We kindly ask that guests please attend wearing our wedding colors.",
    rundown_title: "Rundown",
    rundown_event_title: "Reception",
    inviting_title: "With Honor",
    inviting_intro: "Together with the families who make this day possible.",
    gallery_title: "Portraits of Us",
    video_title: "Our Footage",
    video_intro: "A short film from the days before the wedding.",
    video_caption: "The Pre-Wedding",
    story_title: "Our Story",
    gift_title: "Wedding Gift",
    gift_intro:
      "Your blessing and coming to our wedding are enough for us. However, if you want to give a gift we provide a Digital Envelope to make it easier for you. Thank you.",
    gift_address_title: "Send a Gift",
    wishes_title: "Wedding Wish",
    wishes_intro: "Leave a wish or a prayer for us to keep.",
    wishes_name_placeholder: "Name",
    wishes_message_placeholder: "Give your wish",
    wishes_submit: "Send",
    wishes_empty: "Be the first to send a wish.",
    closing_title: "Thank You",
    closing_message:
      "From the bottom of our hearts we just want to thank you for being part of our big day. We are extremely lucky to have each of you in our lives and honored you could be here with us.",
  },
}

// Noir — the black poster invitation. English sample copy that mirrors the
// component's defaults, so editor hints never contradict the rendered page.
DEMO_PROPS_BY_CODE.noir = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  groom_name: "Alden",
  bride_name: "Vera",
  groom_full_name: "Alden Mahesa",
  bride_full_name: "Vera Larasati",
  display_name: "#AldenVera",
  estimated_wedding_date: "2027-03-14",
  guest_name: "Tamu Undangan",
  cover_photos: [`${DE}/cover-4.webp`, `${DE}/cover-3.webp`, `${DE}/cover-6.webp`, `${DE}/cover-5.webp`],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  gallery_photos: [...DE_GALLERY],
  groom_parents: "Mr. Mahesa Wijaya & Mrs. Ratna Wijaya",
  bride_parents: "Mr. Larasatya Putra & Mrs. Indah Larasatya",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  opening_title: "Warmest Greetings",
  opening_description:
    "Together with our families, we joyfully invite you to celebrate this special moment with us. Your presence, love, and warm wishes will complete our happiness on this memorable day.",
  quote_text:
    "And of His signs is that He created for you from yourselves mates that you may find tranquillity in them; and He placed between you affection and mercy.",
  quote_source: "QS. Ar-Rum: 21",
  sessions: [
    {
      name: "The Ceremony",
      date: "2027-03-14",
      time: "09:00 - 10:30",
      venue: "The Loft, Grand Kemang",
      address: "Jl. Kemang Raya No. 2, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "The Reception",
      date: "2027-03-14",
      time: "11:30 - 14:00",
      venue: "The Loft, Grand Kemang",
      address: "Jl. Kemang Raya No. 2, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "A First Hello",
      description:
        "It began with a borrowed umbrella and a conversation that ran long past the rain. Nothing dramatic — just the quiet feeling that we had met before.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "The Ordinary Days",
      description:
        "Coffee that went cold while we talked, walks home that took twice as long, and the small certainty that we had found our favourite person.",
      image_url: `${DE}/cover-4.webp`,
    },
    {
      title: "A Promise",
      description:
        "Somewhere between an ordinary hello and this extraordinary day, we chose each other — and we choose each other still.",
      image_url: `${DE}/cover-5.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "11:30", description: "Doors open & welcome drinks" },
    { time: "12:00", description: "The couple's entrance" },
    { time: "12:20", description: "Speeches & cake cutting" },
    { time: "13:00", description: "Portrait session" },
    { time: "13:30", description: "First dance" },
    { time: "14:00", description: "Farewell" },
  ],
  dresscode: {
    title: "Dress Code",
    description: "Black tie in warm neutrals — please leave white for the couple.",
    colors: [
      { hex: "#000000", name: "Noir" },
      { hex: "#e6d8d5", name: "Blush" },
      { hex: "#6b5b52", name: "Taupe" },
      { hex: "#c9a24a", name: "Gold" },
    ],
  },
  livestream_visible: false,
  video_url: "https://youtu.be/-ARVwU58l7A",
  track_url:
    "https://ylmfgorryxzpdckkebnr.supabase.co/storage/v1/object/public/media/user-tracks/t-1790768253171-AUD-20260930-WA0016.mp3",
  auto_play: false,
  gift_accounts: [
    { provider_name: "Bank Central Asia (BCA)", account_number: "7297648165", account_name: "Vera Larasati", type: "bank" },
    { provider_name: "Bank Mandiri", account_number: "1370012345678", account_name: "Alden Mahesa", type: "bank" },
  ],
  gift_address: "Jl. Kemang Raya No. 2, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
  gift_address_name: "Alden Mahesa & Vera Larasati",
  inviting_families: [
    "The Family of Mr. Mahesa Wijaya",
    "The Family of Mr. Larasatya Putra",
    "The Extended Families of the Bride & Groom",
  ],
  feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  template_content: {
    cover_kicker: "Wedding Invitation",
    cover_guest_label: "Dear",
    open_button: "Open Invitation",
    wedding_of_label: "The Wedding Of",
    agenda_title: "The Celebration",
    events_intro:
      "With the blessing of our families, we invite you to celebrate the beginning of our life together, God willing, on:",
    countdown_title: "Counting Down",
    countdown_days: "Days",
    countdown_hours: "Hours",
    countdown_minutes: "Minutes",
    countdown_seconds: "Seconds",
    calendar_button: "Add to Calendar",
    maps_label: "View Maps",
    love_story_title: "Our Story",
    rundown_title: "Rundown",
    gallery_title: "Moments",
    gallery_intro: "",
    video_title: "Our Film",
    video_caption: "The days before the wedding",
    gift_section_title: "Wedding Gift",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your presence and your prayers are the greatest gift. If you wish to send a token of love, we have prepared a digital envelope below.",
    copy_account_button: "Copy Number",
    gift_address_title: "Send a Gift",
    copy_address_button: "Copy Address",
    copy_account_toast: "Account number copied",
    copy_address_toast: "Address copied",
    dresscode_title: "Dress Code",
    dresscode_intro: "Black tie in warm neutrals — please leave white for the couple.",
    wishes_title: "Wishes & Prayers",
    wishes_intro: "Leave a wish or a prayer for us to keep.",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Your name",
    wishes_message_label: "Message",
    wishes_message_placeholder: "Write your wish...",
    wishes_submit: "Send",
    wishes_empty: "Be the first to leave a wish.",
    wishes_more: "Show more wishes",
    wishes_loading: "Loading wishes",
    inviting_title: "With Honor",
    inviting_intro: "We also present the families who extend this invitation alongside us.",
    closing_title: "Thank You",
    closing_message:
      "From the bottom of our hearts, thank you for being part of our day. We are lucky to have each of you in our lives, and honoured that you were here with us.",
    closing_brand: "Aksaraa — Digital Wedding Invitation",
  },
}

DEMO_PROPS_BY_CODE["jazz-vintage"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  groom_name: "Albarn",
  bride_name: "Faye",
  couple_initials: "AF",
  display_name: "Albarn & Faye",
  groom_full_name: "David Albarn",
  bride_full_name: "Faye Reed",
  estimated_wedding_date: "2027-07-17",
  guest_name: "Tamu Undangan",
  groom_parents: "Mr. & Mrs. Albarn",
  bride_parents: "Mr. & Mrs. Reed",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  opening_title: "Sepatah kata dari kami",
  opening_description:
    "Dengan penuh rasa syukur, kami mengundang Anda untuk hadir dan menjadi bagian dari hari istimewa kami.",
  sessions: [
    {
      name: "Akad Nikah",
      date: "2027-07-17",
      time: "15:00 WIB",
      venue: "Gedung Kencana Sari",
      address: "Jl. Kertanegara No. 21, Kebayoran Baru, Jakarta Selatan",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Reception",
      date: "2027-07-17",
      time: "19:00 WIB",
      venue: "The Grand Ballroom, Gedung Kencana Sari",
      address: "Jl. Kertanegara No. 21, Kebayoran Baru, Jakarta Selatan",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "The First Note",
      description:
        "It started in a small record bar in Kemang — one shared table, one scratched vinyl, and a conversation that ran until closing time.",
      image_url: `${DE}/cover-2.webp`,
    },
    {
      title: "The Long Encore",
      description:
        "Weekends became playlists, then road trips, then a home filled with half-finished songs and two very spoilt cats.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "The Question",
      description:
        "On a rainy evening in Bandung, between the last song and the first light, one question was asked and answered before the record ended.",
      image_url: `${DE}/cover-4.webp`,
    },
    {
      title: "The Overture",
      description:
        "And now the curtain rises on our greatest performance yet — we would love for you to be in the audience.",
      image_url: `${DE}/cover-5.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "15:00", description: "Kedatangan tamu" },
    { time: "16:00", description: "Solemnisation" },
    { time: "17:00", description: "Reception" },
    { time: "19:00", description: "Makan malam & toast" },
    { time: "20:00", description: "Penutupan acara" },
  ],
  dresscode: {
    title: "Black Tie",
    description:
      "Beludru burgundy, zaitun tua, dan emas tua. Silakan kenakan busana terbaik Anda — mohon sisakan warna krem untuk kedua mempelai.",
    colors: [
      { hex: "#6a1424", name: "Burgundy" },
      { hex: "#5d6838", name: "Olive" },
      { hex: "#c9a15a", name: "Gold" },
      { hex: "#f2e6d2", name: "Cream" },
    ],
  },
  cover_photos: [`${DE}/cover-2.webp`, `${DE}/cover-3.webp`],
  gallery_photos: [...DE_GALLERY],
  video_url: "https://youtu.be/-ARVwU58l7A",
  gift_accounts: [
    { provider_name: "Bank Central Asia (BCA)", account_number: "0660580697", account_name: "Faye Reed", type: "bank" },
    { provider_name: "Bank Mandiri", account_number: "1213213123", account_name: "David Albarn", type: "bank" },
  ],
  gift_address: "Jl. Kertanegara No. 21, Kebayoran Baru, Jakarta Selatan 12190",
  gift_address_name: "David Albarn & Faye Reed",
  track_url: ASSETS.demoAudio,
  auto_play: false,
  inviting_families: [
    "Keluarga Besar Bapak & Ibu Albarn",
    "Keluarga Besar Bapak & Ibu Reed",
    "Keluarga Besar Kedua Mempelai",
  ],
  wedding_profile_id: "demo-wedding-profile-id",
  guest_id: "demo-guest-id",
  feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  template_content: {
    cover_guest_label: "Dear",
    open_button: "Open Invitation",
    wedding_of_label: "The Wedding Of",
    music_label: "putar musik",
    welcome_title: "Keluarga dan sahabat terkasih!",
    welcome_message:
      "Dengan penuh sukacita, kami ingin Anda hadir di hari pernikahan kami, dan berbagi momen istimewa ini bersama.",
    pembuka_title: "Kami menanti Anda",
    mempelai_title: "The Couple",
    mempelai_intro: "Dua keluarga, satu panggung, dan satu malam yang kami nantikan.",
    events_title: "Lokasi acara",
    events_intro: "Kami menantikan kehadiran Anda di hari bahagia kami.",
    maps_label: "Open Map",
    calendar_button: "Save the Date",
    save_date_note: "Tambahkan ke kalender Anda agar tidak lupa.",
    countdown_title: "Kami menanti Anda",
    countdown_intro: "Hitung mundur menuju hari bahagia kami.",
    love_story_title: "Cerita kami",
    love_story_intro: "Potongan kecil perjalanan cinta kami.",
    rundown_title: "Rangkaian acara",
    rundown_intro: "Susunan acara di hari pernikahan kami.",
    gallery_title: "Galeri kenangan",
    gallery_intro: "Potongan kecil perjalanan cinta kami.",
    gallery_quote: "Setiap momen adalah kenangan yang kami simpan.",
    video_title: "Film kami",
    video_intro: "Hari itu, dalam gambar bergerak.",
    video_caption: "Momen yang kami simpan untuk Anda",
    gift_title: "Wedding gift",
    gift_intro: "Doa dan kehadiran Anda adalah hadiah terindah bagi kami.",
    gift_transfer_tab: "Transfer Bank",
    gift_address_tab: "Kirim Hadiah",
    gift_transfer_lead: "Silakan transfer ke rekening berikut:",
    gift_address_lead: "Anda juga dapat mengirim hadiah ke alamat berikut:",
    copy_address_button: "Salin Alamat",
    dresscode_title: "Dress code",
    dresscode_kicker: "Black tie, warm tones",
    dresscode_note: "Mohon sisakan warna krem untuk kedua mempelai.",
    wishes_title: "Doa & ucapan",
    wishes_intro: "Tuliskan doa dan ucapan terbaik Anda untuk kami.",
    wishes_name_label: "Nama",
    wishes_name_placeholder: "Nama lengkap",
    wishes_message_label: "Ucapan",
    wishes_message_placeholder: "Tulis doa atau ucapan Anda",
    wishes_submit: "Kirim Ucapan",
    wishes_empty: "Belum ada ucapan. Jadilah yang pertama.",
    inviting_title: "Turut mengundang",
    inviting_intro: "Kami juga menghadirkan keluarga yang turut mengundang:",
    closing_kicker: "Thank you",
    closing_message:
      "Merupakan kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.",
  },
}

// Ayyara — the two-pane black/red poster invitation. English sample copy that
// mirrors the component's defaults and the reference's own section names.
DEMO_PROPS_BY_CODE.ayyara = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  language: "en",
  guest_name: "Honored Guest",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: "2027-06-12",
  sessions: (DEMO_PROPS_BY_CODE["sandhya"].sessions || []).map((session) => ({ ...session, date: "2027-06-12" })),
  cover_photos: [`${DE}/cover-3.webp`, `${DE}/cover-2.webp`],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  opening_title: "A Warm Welcome",
  opening_description:
    "With grateful hearts, we invite you to witness the day our two lives become one — a quiet promise we will keep for a lifetime.",
  template_content: {
    ...DEMO_PROPS_BY_CODE["sandhya"].template_content,
    cover_kicker: "Wedding Invitation",
    cover_guest_label: "Dear",
    open_button: "Open Invitation",
    welcome_note: "It would be our honour to have you with us as we begin this new chapter.",
    mempelai_title: "The Wedding Of",
    mempelai_intro:
      "By the grace of God, we intend to unite our two families in marriage. With love and respect, we introduce ourselves.",
    agenda_title: "Wedding Day",
    events_intro: "We would be delighted to have you join us on the day we say our vows.",
    maps_label: "View Maps",
    countdown_title: "Save The Date",
    countdown_days: "Days",
    countdown_hours: "Hours",
    countdown_minutes: "Minutes",
    countdown_seconds: "Seconds",
    calendar_button: "Add to Calendar",
    love_story_title: "Our Love Story",
    rundown_title: "Rundown",
    gallery_title: "Our Gallery",
    gallery_intro: "",
    video_title: "Our Footage",
    video_caption: "",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your presence and prayers are the greatest gift. If you wish to send a token of love, our digital envelope is below.",
    copy_account_button: "Copy Number",
    gift_address_title: "Send a Gift",
    copy_address_button: "Copy Address",
    copy_account_toast: "Account number copied",
    copy_address_toast: "Address copied",
    dresscode_title: "Dress Code",
    dresscode_intro: "Formal in deep tones — please leave white for the couple.",
    wishes_title: "Wedding Wish",
    wishes_intro: "Leave a wish or a prayer for us to keep.",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Name",
    wishes_message_label: "Message",
    wishes_message_placeholder: "Write Something...",
    wishes_submit: "Send",
    wishes_empty: "Be the first to leave a wish.",
    wishes_more: "Show More Comments",
    wishes_loading: "Loading",
    inviting_title: "With Honour",
    inviting_intro: "We also present the families who extend this invitation alongside us.",
    closing_title: "Thank You",
    closing_message:
      "From the bottom of our hearts we thank you for being part of our big day. We are extremely lucky to have each of you in our lives, and honoured that you could be here with us.",
    closing_brand: "Aksaraa — Digital Wedding Invitation",
  },
  dresscode: {
    title: "Dress Code",
    description: "Formal in deep tones — please leave white for the couple.",
    colors: [
      { hex: "#141414", name: "Black" },
      { hex: "#ec1d23", name: "Crimson" },
      { hex: "#971113", name: "Maroon" },
      { hex: "#ededed", name: "Ivory" },
    ],
  },
  livestream: {
    title: "Live Streaming",
    description: "Please join and watch us become husband & wife.",
    buttonLabel: "Watch",
    url: "https://youtu.be/-ARVwU58l7A",
  },
  livestream_visible: true,
}

DEMO_PROPS_BY_CODE.romano = {
  ...DEMO_PROPS_BY_CODE.sandhya,
  slug: "demo",
  language: "en",
  groom_name: "Albarn",
  bride_name: "Faye",
  groom_full_name: "David Albarn",
  bride_full_name: "Faye Reed",
  display_name: "#AlbarnFaye2026",
  estimated_wedding_date: "2027-02-14",
  guest_name: "Tamu Undangan",
  cover_photos: [
    `${DE}/cover.webp`,
    `${DE}/cover-3.webp`,
    `${DE}/cover-5.webp`,
    `${DE}/cover-4.webp`,
    `${DE}/cover-6.webp`,
    `${DE}/cover-1.webp`,
  ],
  gallery_photos: [
    `${DE}/cover-3.webp`,
    `${DE}/cover-4.webp`,
    `${DE}/cover-5.webp`,
    `${DE}/cover-6.webp`,
    `${DE}/cover.webp`,
    `${DE}/cover-1.webp`,
    `${DE}/cover-2.webp`,
    `${DE}/cover-3.webp`,
    `${DE}/cover-5.webp`,
    `${DE}/cover-6.webp`,
    `${DE}/groom.webp`,
    `${DE}/bride.webp`,
  ],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  groom_parents: "Mr. & Mrs. Albarn",
  bride_parents: "Mr. & Mrs. Reed",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  sessions: [
    {
      name: "Vow Ceremony",
      date: "2027-02-14",
      time: "08.00 – Finished",
      venue: "The Colonnade",
      address: "Jl. Kemang Raya No. 2, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Reception",
      date: "2027-02-14",
      time: "12.00 – Finished",
      venue: "The Colonnade",
      address: "Jl. Kemang Raya No. 2, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "The Start of Us",
      description:
        "At the beginning of our acquaintance, we were in the same class in college. He sent a private chat because he knew we were from the same city. From there we got to know each other.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "Two Become One",
      description:
        "After getting closer when we met at the Chancellor's Cup, we started communicating and meeting up frequently. Then he expressed his feelings and said he wanted to commit.",
      image_url: `${DE}/cover-4.webp`,
    },
    {
      title: "Forever Starts Here",
      description:
        "Year after year passed and brought us closer, and we became convinced that we were meant to be together. It was not easy to get to this point, but it was all worth it.",
      image_url: `${DE}/cover-5.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "08.00", description: "Guests seated at the colonnade" },
    { time: "08.30", description: "Vow ceremony" },
    { time: "10.00", description: "Family photographs" },
    { time: "12.00", description: "Reception & lunch" },
    { time: "13.00", description: "Speeches and cake cutting" },
    { time: "14.30", description: "Farewell" },
  ],
  inviting_families: [
    "The Family of Mr. & Mrs. Albarn",
    "The Family of Mr. & Mrs. Reed",
    "The Family of Mr. & Mrs. Whitmore",
  ],
  dresscode: {
    title: "Dress Code",
    description: "We kindly request our favourite people to dress in our colour palette on our special day.",
    colors: [
      { hex: "#6d1219", name: "Burgundy" },
      { hex: "#bf8c45", name: "Gold" },
      { hex: "#ddbf94", name: "Champagne" },
      { hex: "#f2e3c6", name: "Ivory" },
    ],
  },
  livestream: {
    title: "Live Streaming",
    description:
      "We invite those of you who cannot attend in person to join our special moment through a virtual live stream by clicking the following:",
    buttonLabel: "Live Streaming",
    url: "https://youtu.be/-ARVwU58l7A",
  },
  livestream_visible: true,
  video_url: "https://youtu.be/-ARVwU58l7A",
  template_content: {
    cover_kicker: "The Wedding of",
    open_button: "Open Invitation",
    quote_title: "Endless Love",
    mempelai_title: "Groom & Bride",
    profiles_intro: "The pleasure of your company is requested at the marriage of",
    countdown_title: "Count the Date",
    save_date_label: "Save the Date",
    inviting_title: "With the Blessing of",
    inviting_intro: "With deepest gratitude, we also invite our beloved family and friends:",
    rundown_title: "Order of Events",
    rundown_intro: "We would be delighted to have you join us for the following programme.",
    love_story_title: "Our Love Story",
    livestream_title: "Live Streaming",
    livestream_intro:
      "We invite those of you who cannot attend in person to join our special moment through a virtual live stream by clicking the following:",
    livestream_cta: "Live Streaming",
    video_title: "Prewedding Video",
    video_intro: "If there are any problems when playing the video above, please press the button below.",
    video_caption: "Play Video",
    gallery_title: "Our Moments",
    gallery_quote:
      "Happy marriages begin when we marry the ones we love, and they blossom when we love the ones we marry.",
    dresscode_title: "Dress Code",
    dresscode_intro:
      "We kindly request our favourite people to dress in our colour palette on our special day.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your presence is a present in itself. But if you do wish to give us something else, please tap the button below for further information.",
    gift_button: "Wedding Gift",
    gift_popup_intro:
      "Please send a gift via the following account number, digital wallet or shipping address:",
    gift_address_note: "Send a Gift",
    wishes_title: "Best Wishes",
    wishes_intro:
      "Leave us your beautiful wishes and most sincere prayers here as we are so excited to embark on this new journey together:",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Your name",
    wishes_message_label: "Your Best Wishes",
    wishes_message_placeholder: "Write your wishes and prayers…",
    wishes_submit: "Send Wishes",
    wishes_empty: "No wishes yet. Be the first.",
    closing_title: "Thank You",
    closing_message:
      "It is a pleasure and honour for us if you are willing to attend and give us your blessing.",
    maps_label: "View Location",
  },
}

// Florea — forest-garden invitation. English sample copy (the reference is an
// English theme), Aksaraa's own dark-elegance photographs, never the
// reference couple's names, dates, photos or prose.
DEMO_PROPS_BY_CODE.florea = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  language: "en",
  groom_name: "Albarn",
  bride_name: "Faye",
  couple_initials: "AF",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: "2027-06-26",
  guest_name: "The Reed Family",
  cover_photos: [
    `${DE}/cover-3.webp`,
    `${DE}/cover.webp`,
    `${DE}/cover-1.webp`,
    `${DE}/cover-2.webp`,
  ],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  gallery_photos: [
    `${DE}/cover.webp`,
    `${DE}/cover-1.webp`,
    `${DE}/cover-2.webp`,
    `${DE}/cover-3.webp`,
    `${DE}/cover-4.webp`,
    `${DE}/cover-5.webp`,
    `${DE}/cover-6.webp`,
  ],
  quote_text:
    "What greater thing is there for two human souls, than to feel that they are joined for life — to strengthen each other in all labour, to rest on each other in all sorrow.",
  quote_source: "George Eliot",
  sessions: [
    {
      name: "Holy Matrimony",
      date: "2027-06-26",
      time: "09.00 WIB",
      venue: "The Garden Chapel",
      address: "Jl. Kemang Raya No. 2, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Reception",
      date: "2027-06-26",
      time: "10.00 – 14.00 WIB",
      venue: "The Loft, Grand Kemang",
      address: "Jl. Kemang Raya No. 2, Bangka, Mampang Prapatan, Jakarta Selatan 12730",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "A First Hello",
      description:
        "It began with a borrowed umbrella and a conversation that ran long past the rain. Nothing dramatic — just the quiet feeling that we had met before.",
      image_url: `${DE}/cover-1.webp`,
    },
    {
      title: "The Ordinary Days",
      description:
        "Coffee, long walks, and the small rituals that slowly became ours. We learned each other's silences before we ever spoke about forever.",
      image_url: `${DE}/cover-2.webp`,
    },
    {
      title: "The Promise",
      description:
        "On a hillside at golden hour, one question and one answer. The rest, we are glad to say, is the day you are here to celebrate with us.",
      image_url: `${DE}/cover-4.webp`,
    },
  ],
  rundown: [
    { time: "08.30", description: "Guests arrive" },
    { time: "09.00", description: "Holy matrimony" },
    { time: "10.00", description: "Family photographs" },
    { time: "12.00", description: "Lunch and speeches" },
    { time: "14.00", description: "Farewell and thank you" },
  ],
  inviting_families: [
    "The family of Mr. & Mrs. Albarn",
    "The family of Mr. & Mrs. Reed",
    "The family of Mr. & Mrs. Wijaya",
  ],
  dresscode: {
    title: "Garden Formal",
    description:
      "We kindly request our favourite people to dress in our colour palette on our special day — soft sage, cream, blush and dusty blue.",
    colors: [
      { name: "Cream", hex: "#E9D9A8" },
      { name: "Forest", hex: "#2E5B2E" },
      { name: "Blush", hex: "#D9A7A7" },
      { name: "Dusty Blue", hex: "#8FAEC0" },
    ],
  },
  livestream: {
    title: "Live Streaming",
    description:
      "We invite those of you who cannot attend in person to join our special moment through a virtual live stream.",
    url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
  },
  gift_accounts: [
    { provider_name: "Bank BCA", account_number: "1234 5678 90", account_name: "Albarn Wijaya", type: "bank" },
    { provider_name: "Bank BNI", account_number: "9876 5432 10", account_name: "Faye Reed", type: "bank" },
  ],
  gift_address: "Blossom Residence No. 20, Jl. Angsana, Pademangan Timur, Jakarta Utara 14410",
  gift_address_name: "Albarn & Faye",
  template_content: {
    ...DEMO_PROPS_BY_CODE["sandhya"].template_content,
    cover_kicker: "The Wedding Of",
    cover_guest_label: "Dear,",
    open_button: "Open Invitation",
    countdown_title: "Save the Date",
    save_date_label: "Add to Calendar",
    mempelai_kicker: "Groom & Bride",
    profiles_intro: "The pleasure of your company is requested at the marriage of",
    parents_label: "The child of",
    love_story_title: "Our Love Story",
    events_title: "",
    events_kicker: "",
    events_note: "",
    maps_label: "View Location",
    rundown_title: "The Day",
    rundown_kicker: "Program",
    rundown_intro: "The order of our celebration, from the first arrival to the last dance.",
    inviting_title: "With Honour",
    inviting_intro: "Together with the families who extend this invitation alongside us.",
    dresscode_title: "Dresscode",
    gallery_title: "Our Moments",
    gallery_intro:
      "Happy marriages begin when we marry the ones we love, and they blossom when we love the ones we marry.",
    video_title: "Prewedding Video",
    video_intro: "",
    livestream_title: "Live Streaming",
    livestream_cta: "Live Streaming",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your presence is a present in itself. But if you do wish to give us something else, please use the details below.",
    wishes_title: "Best Wishes",
    wishes_intro:
      "Leave us your beautiful wishes and most sincere prayers here as we are so excited to embark on this new journey together:",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Your name",
    wishes_message_label: "Your Best Wishes",
    wishes_message_placeholder: "Write your wish…",
    wishes_submit: "Send Wishes",
    wishes_empty: "Be the first to leave a wish.",
    closing_message:
      "It would be our greatest joy to have you with us as we begin this new chapter, and to carry your blessing into the days ahead.",
  },
}

DEMO_PROPS_BY_CODE["british-garden"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  groom_name: "Arthur",
  bride_name: "Eleanor",
  groom_full_name: "Arthur William Ashford",
  bride_full_name: "Eleanor Rose Whitmore",
  couple_initials: "A&E",
  couple_illustration_url: undefined,
  display_name: "#ArthurAndEleanor",
  estimated_wedding_date: "2027-06-12",
  guest_name: "Tamu Undangan",
  cover_photos: [`${DE}/cover-2.webp`, `${DE}/cover-3.webp`],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  gallery_photos: [...DE_GALLERY],
  groom_parents: "Mr. Edward Ashford & Mrs. Margaret Ashford",
  bride_parents: "Mr. Henry Whitmore & Mrs. Louise Whitmore",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  opening_title: "A Few Words",
  opening_description:
    "With hearts full of gratitude, we invite you to share in the day our two lives become one — a quiet promise kept in a garden we will remember forever.",
  quote_text:
    "A successful marriage requires falling in love many times, always with the same person.",
  quote_source: "Mignon McLaughlin",
  sessions: [
    {
      name: "The Ceremony",
      date: "2027-06-12",
      time: "10:00 - 11:30",
      venue: "The Orangery, Ashcombe Hall",
      address: "Ashcombe Lane, Wiltshire SN8 2QE, United Kingdom",
      maps_url: "https://maps.google.com/?q=Ashcombe+Hall+Wiltshire",
    },
    {
      name: "The Reception",
      date: "2027-06-12",
      time: "13:00 - 17:00",
      venue: "The Walled Garden, Ashcombe Hall",
      address: "Ashcombe Lane, Wiltshire SN8 2QE, United Kingdom",
      maps_url: "https://maps.google.com/?q=Ashcombe+Hall+Wiltshire",
    },
  ],
  stories: [
    {
      title: "A Meeting at the Castle Museum",
      description:
        "Arthur did not plan anything special that day — just a quiet walk through a castle museum, surrounded by old stone walls and history. Then he saw Eleanor in front of a painting, lost in curiosity. A simple conversation turned into shared smiles and soft laughter.",
      image_url: `${DE}/cover-3.webp`,
    },
    {
      title: "From History to Forever",
      description:
        "The museum was filled with old stories, but we chose to write our own. From a brief meeting grew comfort, from simple talks came certainty. Today we walk hand in hand, carrying that first memory into our future.",
      image_url: `${DE}/cover-4.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "10:00 AM", description: "Guests arrive at the orangery" },
    { time: "10:30 AM", description: "The ceremony begins" },
    { time: "11:30 AM", description: "Confetti and garden portraits" },
    { time: "1:00 PM", description: "Lunch and speeches" },
    { time: "3:00 PM", description: "Cake, dancing and the last photograph" },
  ],
  dresscode: {
    title: "Formal",
    description: "Notes : Garden Party (get a cardigan/sweater ready in case it gets cold!)",
    colors: [
      { hex: "#F0D6C9", name: "Blush" },
      { hex: "#B1C1CE", name: "Dusty Blue" },
      { hex: "#B7CCD1", name: "Sage Blue" },
      { hex: "#D8E3E5", name: "Mist" },
      { hex: "#DABEA6", name: "Sand" },
    ],
  },
  video_url: "https://youtu.be/-ARVwU58l7A",
  track_url: ASSETS.defaultMusic,
  auto_play: false,
  gift_accounts: [
    { provider_name: "Bank Central Asia (BCA)", account_number: "7297648165", account_name: "Eleanor Rose Whitmore", type: "bank" },
    { provider_name: "Bank Mandiri", account_number: "1370012345678", account_name: "Arthur William Ashford", type: "bank" },
  ],
  gift_address: "Ashcombe Hall, Ashcombe Lane, Wiltshire SN8 2QE, United Kingdom",
  gift_address_name: "Arthur & Eleanor",
  inviting_families: [
    "The Family of Mr. Edward & Mrs. Margaret Ashford",
    "The Family of Mr. Henry & Mrs. Louise Whitmore",
    "The Extended Families of the Bride and Groom",
  ],
  feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  language: "en",
  template_content: {
    cover_kicker: "The Wedding of",
    cover_guest_label: "Dear",
    open_button: "Open Invitation",
    mempelai_title: "The Bride & Groom",
    mempelai_intro: "We cordially invite you to our wedding",
    agenda_title: "The Day Is!",
    events_intro: "",
    maps_label: "View Maps",
    countdown_title: "Save the Date",
    countdown_days: "Days",
    countdown_hours: "Hours",
    countdown_minutes: "Minutes",
    countdown_seconds: "Seconds",
    calendar_button: "Add to Calendar",
    love_story_title: "The First Chapter",
    rundown_title: "Rundown",
    gallery_title: "Portraits of Us",
    gallery_intro: "",
    video_title: "The Footage",
    video_caption: "Our Prewedding Film",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your blessing and your presence at our wedding are enough for us. However, if you wish to give a gift, we provide a digital envelope to make it easier for you.",
    gift_account_label: "Account Number",
    gift_name_label: "Account Name",
    gift_address_title: "Send a Gift",
    copy_address_button: "Copy Address",
    copy_account_button: "Copy",
    copy_account_toast: "Account number copied",
    copy_address_toast: "Address copied",
    dresscode_title: "Dresscode",
    dresscode_intro: "Notes : Garden Party (get a cardigan/sweater ready in case it gets cold!)",
    wishes_title: "Love Notes",
    wishes_intro: "Leave a note of love and a prayer for us to keep.",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Your name",
    wishes_message_label: "Your Love Note",
    wishes_message_placeholder: "Give us your wish…",
    wishes_submit: "Send",
    wishes_empty: "Be the first to leave a love note.",
    wishes_more: "Show More Comments",
    inviting_title: "With Honor",
    inviting_intro: "We also present the families who extend this invitation alongside us.",
    closing_title: "Thank You!",
    closing_message:
      "With hearts full of gratitude, we thank you for your presence, prayers, and kind wishes. May the love shared within these garden walls be returned to you a thousandfold.",
  },
}

// Adat Mandailing — Mandailing Memories (merah bulang & gading). Sample copy is
// Aksaraa's own English demo content, with the Aksaraa-provided Mandailing
// couple photos (8 attached review photos); no reference couple data.
const AMD_MEDIA = "/templates/adat-mandailing/photos"
DEMO_PROPS_BY_CODE["adat-mandailing"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  language: "en",
  groom_name: "Fikri",
  bride_name: "Diana",
  groom_full_name: "Fikri Ramadhan Lubis, S.T.",
  bride_full_name: "Diana Putri Nasution, S.Pd.",
  couple_initials: "FD",
  display_name: "#FikriDiana2027",
  estimated_wedding_date: "2027-06-19",
  guest_name: "Honored Guest",
  cover_photos: [
    `${AMD_MEDIA}/photo-portrait-01.webp`,
    `${AMD_MEDIA}/photo-landscape-01.webp`,
    `${AMD_MEDIA}/photo-portrait-04.webp`,
    `${AMD_MEDIA}/photo-portrait-02.webp`,
  ],
  groom_photo_url: [`${AMD_MEDIA}/photo-portrait-03.webp`],
  bride_photo_url: [`${AMD_MEDIA}/photo-portrait-06.webp`],
  groom_parents: "The son of Mr. Hendra Lubis & Mrs. Ratna Sari",
  bride_parents: "The daughter of Mr. Ahmad Nasution & Mrs. Dewi Lestari",
  groom_instagram: "@fikri.ramadhan",
  bride_instagram: "@diana.putri",
  opening_title: "Warmest Greetings",
  opening_description:
    "By the grace of God, we cordially invite you to celebrate and bless our wedding day.",
  quote_text:
    "And among His signs is this, that He created for you mates from among yourselves, that you may dwell in tranquillity with them, and He has put love and mercy between your hearts.",
  quote_source: "QS. Ar-Rum: 21",
  sessions: [
    {
      name: "Holy Matrimony",
      date: "2027-06-19",
      time: "09.00 - 10.30 WIB",
      venue: "The Gherkin Hall",
      address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Reception",
      date: "2027-06-19",
      time: "11.00 - 15.00 WIB",
      venue: "The Gherkin Hall",
      address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      year: "2024-02",
      title: "A First Hello",
      description:
        "It began with a borrowed umbrella and a conversation that ran long past the rain. Nothing dramatic — just the quiet feeling that we had met before.",
      image_url: `${AMD_MEDIA}/photo-portrait-03.webp`,
    },
    {
      year: "2025-09",
      title: "The Ordinary Days",
      description:
        "Coffee, long walks, and the small rituals that slowly became ours. We learned each other's silences before we ever spoke about forever.",
      image_url: `${AMD_MEDIA}/photo-portrait-05.webp`,
    },
    {
      year: "2026-08",
      title: "The Promise",
      description:
        "On a hillside at golden hour, one question and one answer. The rest, we are glad to say, is the day you are here to celebrate with us.",
      image_url: `${AMD_MEDIA}/photo-portrait-01.webp`,
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "08.30", description: "Guests arrive" },
    { time: "09.00", description: "Holy matrimony" },
    { time: "10.30", description: "Family photographs" },
    { time: "12.00", description: "Lunch and speeches" },
    { time: "14.00", description: "Farewell and thank you" },
  ],
  gallery_photos: [
    `${AMD_MEDIA}/photo-portrait-01.webp`,
    `${AMD_MEDIA}/photo-landscape-01.webp`,
    `${AMD_MEDIA}/photo-portrait-02.webp`,
    `${AMD_MEDIA}/photo-portrait-03.webp`,
    `${AMD_MEDIA}/photo-landscape-02.webp`,
    `${AMD_MEDIA}/photo-portrait-04.webp`,
    `${AMD_MEDIA}/photo-portrait-05.webp`,
    `${AMD_MEDIA}/photo-portrait-06.webp`,
  ],
  video_url: "https://youtu.be/-ARVwU58l7A",
  track_url: "/templates/adat-mandailing/music.m4a",
  dresscode: {
    title: "Dress Code",
    description: "We would be delighted if you dressed in shades of red, gold or ivory.",
    colors: [
      { hex: "#A3211C", name: "Red" },
      { hex: "#C8962F", name: "Gold" },
      { hex: "#F3E7D1", name: "Ivory" },
      { hex: "#231815", name: "Ink" },
    ],
  },
  gift_accounts: [
    { provider_name: "Bank Central Asia (BCA)", account_number: "7297648165", account_name: "Diana Putri Nasution", type: "bank" },
    { provider_name: "Bank Mandiri", account_number: "1370012345678", account_name: "Fikri Ramadhan Lubis", type: "bank" },
  ],
  gift_address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
  gift_address_name: "Fikri & Diana",
  inviting_families: [
    "The Lubis Family",
    "The Nasution Family",
    "The Extended Families of Both",
  ],
  feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  template_content: {
    cover_kicker: "The Wedding Of",
    cover_guest_label: "Dear,",
    open_button: "Open Invitation",
    mempelai_title: "Our Beloved Couple",
    countdown_kicker: "Save the Date",
    countdown_title: "Until the Big Day",
    countdown_days: "Days",
    countdown_hours: "Hours",
    countdown_minutes: "Minutes",
    countdown_seconds: "Seconds",
    save_date_label: "Add to Calendar",
    save_date_note: "It is an honour for us if you can be present on our special day.",
    events_title: "The Celebration",
    maps_label: "View Location",
    love_story_title: "Our Story",
    rundown_title: "Order of Events",
    gallery_title: "Gallery of Memories",
    gallery_intro: "little portraits of our days",
    video_title: "Our Footage",
    video_intro: "A little film from the days before our wedding.",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your prayers and presence are more than enough for us. Should you wish to send a token of love, here are the details.",
    gift_address_title: "Send a Gift",
    copy_account_button: "Copy",
    gift_note: "Please let us know after sending, so we can thank you.",
    dresscode_title: "Dress Code",
    dresscode_intro: "We would be delighted if you dressed in shades of red, gold or ivory.",
    wishes_title: "Wishes & Prayers",
    wishes_intro: "Leave a message for us. Every prayer you write will be read with gratitude.",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Your name",
    wishes_message_label: "Your Message",
    wishes_message_placeholder: "Write your wish...",
    wishes_submit: "Send Wishes",
    wishes_empty: "No wishes yet. Be the first.",
    wishes_prev: "Previous",
    wishes_next: "Next",
    wishes_loading: "Loading wishes…",
    inviting_title: "Our Family",
    closing_title: "Thank You",
    closing_message:
      "For the presence and blessing of family and friends, we thank you most sincerely.",
  },
}

// Moonlight Sapphire — navy starry night, gilded crescent moons and porcelain
// flowers. Sample copy is Aksaraa's own English demo content (Albarn & Faye,
// DE photos); no reference couple, parents, venues, stories or gallery photos.
DEMO_PROPS_BY_CODE["moonlight-sapphire"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  language: "en",
  groom_name: "Albarn",
  bride_name: "Faye",
  groom_full_name: "David Albarn",
  bride_full_name: "Faye Reed",
  couple_initials: "AF",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: "2027-06-19",
  guest_name: "Our Beloved Guest",
  cover_photos: [`${DE}/cover-1.webp`, `${DE}/cover-3.webp`],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  groom_parents: "The second son of Mr. Albarn & Mrs. Reed",
  bride_parents: "The first daughter of Mr. Reed & Mrs. Reed",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  opening_title: "With Blessing and Gratitude",
  opening_description:
    "It is our joy and honour to invite you to witness our promise and share in the happiness of our wedding day.",
  quote_text:
    "And of all things We created two mates; perhaps you will remember.",
  quote_source: "QS. Az-Zariyat 49",
  sessions: [
    {
      name: "Holy Matrimony",
      date: "2027-06-19",
      time: "09.00 - 11.00 WIB",
      venue: "The Gherkin Hall",
      address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Reception",
      date: "2027-06-19",
      time: "19.00 - 22.00 WIB",
      venue: "The Gherkin Hall",
      address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      year: "2022-03",
      title: "The First Hello",
      description:
        "Two tables across a quiet courtroom, and a case that had nothing to do with either of us.",
    },
    {
      year: "2022-10",
      title: "Growing Familiar",
      description:
        "Ordinary days in Jakarta that slowly became ours: the same route, the same hour, and someone always worth waiting for.",
    },
    {
      year: "2026-08",
      title: "Choosing Forever",
      description:
        "Two years of dinners that always began late because one of us was still at the office.",
    },
    {
      year: "2027-01",
      title: "The Proposal",
      description:
        "Our families met in Bandung, talked for hours, and chose a good day.",
    },
    {
      year: "2027-06",
      title: "Married",
      description:
        "In Jakarta, before our families and dearest friends, we make our promise.",
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "08.30", description: "Guests arrive" },
    { time: "09.00", description: "Holy matrimony" },
    { time: "10.30", description: "Family photographs" },
    { time: "12.00", description: "Lunch and speeches" },
    { time: "14.00", description: "Farewell and thank you" },
  ],
  gallery_photos: [...DE_GALLERY],
  video_url: "https://youtu.be/-ARVwU58l7A",
  dresscode: {
    title: "Dress Code",
    description:
      "We would be delighted if you dressed in shades of navy, porcelain blue, sand, or ivory.",
    colors: [
      { hex: "#101B3A", name: "Navy" },
      { hex: "#9DB3DA", name: "Porcelain Blue" },
      { hex: "#D6BE8E", name: "Sand" },
      { hex: "#F4EBD4", name: "Ivory" },
    ],
  },
  gift_accounts: [
    { provider_name: "Bank Central Asia (BCA)", account_number: "7297648165", account_name: "Faye Reed", type: "bank" },
    { provider_name: "Bank Mandiri", account_number: "1370012345678", account_name: "David Albarn", type: "bank" },
  ],
  gift_address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
  gift_address_name: "David Albarn & Faye Reed",
  inviting_families: [
    "The Family of Mr. Albarn & Mrs. Reed",
    "The Family of Mr. Reed & Mrs. Reed",
    "The Extended Families of the Bride and Groom",
  ],
  feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  template_content: {
    cover_kicker: "Toward Our Happy Day",
    cover_guest_label: "Dear,",
    open_button: "Open Invitation",
    opening_video_kicker: "Opening Film",
    opening_video_title: "A Glimpse of Us",
    welcome_invite: "Our Wedding",
    opening_kicker: "A Word of Welcome",
    mempelai_title: "Our Beloved Couple",
    mempelai_intro:
      "By the grace of God, we cordially invite you to celebrate and bless our wedding day.",
    events_kicker: "Where We Celebrate",
    events_title: "The Celebration",
    maps_label: "View Location",
    countdown_kicker: "Save the Date",
    countdown_title: "Counting Down",
    countdown_days: "Days",
    countdown_hours: "Hours",
    countdown_minutes: "Minutes",
    countdown_seconds: "Seconds",
    save_date_label: "Add to Calendar",
    save_date_note: "It is an honour for us if you can be present on our special day.",
    story_kicker: "From Two Tables Apart",
    love_story_title: "Our Journey",
    rundown_kicker: "The Day's Flow",
    rundown_title: "Order of Events",
    rundown_intro: "Here is the order of our celebration.",
    gallery_kicker: "A glimpse of our story",
    gallery_title: "Gallery of Memories",
    video_title: "Our Film",
    video_intro: "A glimpse of the days before our big day.",
    video_cta: "Watch the Film",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your prayers and presence are more than enough for us. Should you wish to send a token of love, here are the details.",
    gift_address_title: "Send a Gift",
    copy_account_button: "Copy Number",
    copy_address_button: "Copy Address",
    gift_note: "Please let us know after sending, so we can thank you.",
    dresscode_title: "Dress Code",
    dresscode_intro:
      "We would be delighted if you dressed in shades of navy, porcelain blue, sand, or ivory.",
    wishes_title: "RSVP & Wishes",
    wishes_intro:
      "Leave a message for us. Every prayer you write will be read with gratitude.",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Name",
    wishes_whatsapp_placeholder: "WhatsApp number (optional)",
    wishes_attending: "Attending",
    wishes_not_attending: "Not Attending",
    wishes_guest_count: "Number of guests",
    wishes_decrease_guests: "Decrease guest count",
    wishes_increase_guests: "Increase guest count",
    wishes_message_label: "Wishes & Prayers",
    wishes_message_placeholder: "Wishes & prayers",
    wishes_submit: "Send",
    wishes_empty: "No wishes yet. Be the first.",
    wishes_loading: "Loading wishes...",
    wishes_prev: "Previous",
    wishes_next: "Next",
    inviting_title: "Our Family",
    closing_kicker: "Thank You",
    closing_message:
      "For the presence and blessing of family and friends, we thank you most sincerely.",
  },
}

DEMO_PROPS_BY_CODE["pink-velvet"] = {
  ...DEMO_PROPS_BY_CODE["sandhya"],
  slug: "demo",
  language: "en",
  groom_name: "Albarn",
  bride_name: "Faye",
  groom_full_name: "David Albarn",
  bride_full_name: "Faye Reed",
  couple_initials: "AF",
  display_name: "#AlbarnFaye2027",
  estimated_wedding_date: "2027-06-19",
  guest_name: "Our Beloved Guest",
  cover_photos: [`${DE}/cover-1.webp`, `${DE}/cover-3.webp`],
  groom_photo_url: [`${DE}/groom.webp`],
  bride_photo_url: [`${DE}/bride.webp`],
  groom_parents: "Mr. & Mrs. Albarn",
  bride_parents: "Mr. & Mrs. Reed",
  groom_instagram: "@wedding.aksaraa",
  bride_instagram: "@wedding.aksaraa",
  opening_title: "With All Our Love",
  opening_description:
    "With great joy and gratitude, we invite you to share in the beginning of our forever. Your presence and blessings would mean the world to us.",
  quote_text:
    "And over all these virtues put on love, which binds them all together in perfect unity.",
  quote_source: "Colossians 3 : 14",
  sessions: [
    {
      name: "Holy Matrimony",
      date: "2027-06-19",
      time: "09.00 - 10.30 WIB",
      venue: "The Gherkin Hall",
      address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
      maps_url: "https://maps.app.goo.gl/9bRvrJZZ1xcZSoqa6",
    },
    {
      name: "Reception",
      date: "2027-06-19",
      time: "17.00 - 20.00 WIB",
      venue: "The Gherkin Hall",
      address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
      maps_url: "https://maps.app.goo.gl/UPxWi9HU1w4A9R1j6",
    },
  ],
  stories: [
    {
      title: "First Hello",
      description:
        "A quiet afternoon in Jakarta, a borrowed umbrella, and a conversation that somehow lasted until the rain stopped.",
    },
    {
      title: "The Proposal",
      description:
        "Our families met in Bandung, talked for hours, and chose a good day. Then one very ordinary dinner turned into a promise.",
    },
    {
      title: "Married",
      description:
        "Before our families and dearest friends, we begin a new chapter, grateful for every hand that helped write it.",
    },
  ],
  rundown_visible: true,
  rundown: [
    { time: "08.30", description: "Guests arrive" },
    { time: "09.00", description: "Holy matrimony" },
    { time: "10.30", description: "Family photographs" },
    { time: "12.00", description: "Lunch and speeches" },
    { time: "14.00", description: "Farewell and thank you" },
  ],
  gallery_photos: [...DE_GALLERY],
  video_url: "https://youtu.be/-ARVwU58l7A",
  dresscode: {
    title: "Blush & Ivory",
    description:
      "We would be delighted if you dressed in shades of blush, dusty rose, ivory, or soft sage.",
    colors: [
      { hex: "#EBA8B9", name: "Dusty Rose" },
      { hex: "#FFE3E2", name: "Blush" },
      { hex: "#F7EDEA", name: "Ivory" },
      { hex: "#A9B49A", name: "Sage" },
    ],
  },
  gift_accounts: [
    { provider_name: "Bank Central Asia (BCA)", account_number: "1234567890", account_name: "Faye Reed", type: "bank" },
    { provider_name: "Bank Mandiri", account_number: "9876543210", account_name: "David Albarn", type: "bank" },
  ],
  gift_address: "Jl. Gatot Subroto No. 59A, Kuningan Timur, Setiabudi, Jakarta Selatan 12950",
  gift_address_name: "David Albarn & Faye Reed",
  inviting_families: [
    "The Family of Mr. & Mrs. Albarn",
    "The Family of Mr. & Mrs. Reed",
    "The Extended Families of the Bride and Groom",
  ],
  feature_gates: { story: true, gift_address: true, inviting_families: true, video: true, qr_code_book: true },
  template_content: {
    cover_kicker: "The Wedding of",
    cover_guest_label: "Dear,",
    open_button: "Open Invitation",
    opening_video_kicker: "Opening Film",
    opening_video_title: "A Glimpse of Us",
    welcome_invite: "Our Wedding",
    welcome_message:
      "With hearts full of gratitude, we invite you to share in our happy day.",
    opening_kicker: "A Word of Welcome",
    mempelai_title: "We Are Getting Married!",
    mempelai_intro:
      "Peace be upon you. By the grace and mercy of God, we invite you to share in the blessing of our wedding:",
    events_intro:
      "By the grace and mercy of God, we invite you to attend the celebration of our wedding:",
    event_date_label: "God willing, it will be held on:",
    maps_label: "View Maps",
    countdown_title: "Save the Date",
    countdown_days: "Days",
    countdown_hours: "Hours",
    countdown_minutes: "Minutes",
    countdown_seconds: "Seconds",
    save_date_label: "Add to Calendar",
    prayer_title: "Prayer for the Couple",
    prayer_arabic: "بَارَكَ اللهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
    prayer_translation:
      "May Allah bless you, bless what is entrusted to you, and bring you both together in goodness.",
    prayer_source: "(HR. Abu Dawud no. 2130)",
    love_story_title: "Love Story",
    rundown_title: "Rundown",
    rundown_intro: "Here is the order of our celebration.",
    gallery_title: "Our Gallery",
    video_title: "Our Film",
    video_caption: "Moments we keep forever.",
    video_cta: "Watch the Film",
    gift_intro_title: "Wedding Gift",
    gift_intro_description:
      "Your blessing and presence are a gift to us. If giving is how you express your kindness, we will gladly receive it to complete our happiness.",
    gift_show_accounts: "View Accounts",
    gift_hide_accounts: "Close",
    gift_account_label: "Account Number",
    gift_holder_label: "a.n.",
    gift_address_title: "Send a Gift:",
    copy_account_button: "Copy Account Number",
    copy_address_button: "Copy Address",
    gift_thanks: "Thank You",
    dresscode_title: "Dress Code",
    dresscode_intro:
      "We would be delighted if you dressed in the following shades.",
    wishes_title: "Wishes",
    wishes_intro:
      "Share your congratulations and kindest wishes as we begin our new chapter.",
    wishes_name_label: "Name",
    wishes_name_placeholder: "Your name",
    wishes_message_label: "Wishes & Prayers",
    wishes_message_placeholder: "Write your kindest wishes",
    wishes_submit: "Send",
    wishes_empty: "No wishes yet. Be the first to leave one.",
    wishes_loading: "Loading wishes...",
    wishes_prev: "Previous",
    wishes_next: "Next",
    inviting_title: "With Honor",
    inviting_intro:
      "We also thank the families who extend this invitation alongside us.",
    closing_kicker: "With Joy,",
    closing_message:
      "It is our joy and honour to have you with us. Thank you for your presence, your prayers, and your blessings.",
  },
}
