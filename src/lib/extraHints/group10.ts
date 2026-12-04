export type HintMap = Record<string, Record<string, { id?: string; en?: string }>>

// Ayyara — bilingual editor hints for the reference's own section names.
// Every key the component reads is listed so the ID editor never falls back to
// an English hint and the EN editor never shows Indonesian copy.
export const HINTS: HintMap = {
  ayyara: {
    cover_kicker: { id: "Undangan Pernikahan", en: "Wedding Invitation" },
    cover_guest_label: { id: "Kepada Bapak/Ibu/Saudara/i", en: "To Mr./Mrs./Family" },
    open_button: { id: "Buka Undangan", en: "Open Invitation" },
    welcome_note: {
      id: "Merupakan kehormatan bagi kami apabila Anda berkenan hadir di awal babak baru kami.",
      en: "It would be our honour to have you with us as we begin this new chapter.",
    },
    mempelai_title: { id: "Pernikahan", en: "The Wedding of" },
    mempelai_intro: {
      id: "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:",
      en: "Two families, one celebration — with love, we introduce ourselves.",
    },
    agenda_title: { id: "Rangkaian Acara", en: "The Celebration" },
    events_intro: {
      id: "Dengan restu keluarga, kami mengundang Anda untuk merayakan awal perjalanan hidup kami bersama.",
      en: "We would be delighted to have you join us on the day we say our vows.",
    },
    maps_label: { id: "Lihat Lokasi", en: "View Maps" },
    countdown_title: { id: "Simpan Tanggal", en: "Save the Date" },
    countdown_days: { id: "Hari", en: "Days" },
    countdown_hours: { id: "Jam", en: "Hours" },
    countdown_minutes: { id: "Menit", en: "Minutes" },
    countdown_seconds: { id: "Detik", en: "Seconds" },
    calendar_button: { id: "Simpan ke Kalender", en: "Add to Calendar" },
    love_story_title: { id: "Perjalanan Cinta", en: "Our Love Story" },
    rundown_title: { id: "Susunan Acara", en: "Order of Events" },
    gallery_title: { id: "Momen Kami", en: "Our Moments" },
    gallery_intro: { id: "Sekilas momen kebersamaan kami.", en: "A glimpse of our moments together." },
    video_title: { id: "Film Kami", en: "Our Film" },
    video_caption: {
      id: "Cuplikan hari-hari menjelang pernikahan kami.",
      en: "A short film from the days before the wedding.",
    },
    gift_section_title: { id: "Tanda Kasih", en: "Wedding Gift" },
    gift_intro_title: { id: "Tanda Kasih", en: "Wedding Gift" },
    gift_intro_description: {
      id: "Kehadiran dan doa Anda adalah hadiah terindah. Jika Anda ingin mengirimkan tanda kasih, amplop digital kami tersedia di bawah ini.",
      en: "Your presence and prayers are the greatest gift. If you wish to send a token of love, our digital envelope is below.",
    },
    copy_account_button: { id: "Salin Nomor", en: "Copy Number" },
    gift_address_title: { id: "Kirim Hadiah", en: "Send a Gift" },
    copy_address_button: { id: "Salin Alamat", en: "Copy Address" },
    copy_account_toast: { id: "Nomor rekening tersalin", en: "Account number copied" },
    copy_address_toast: { id: "Alamat tersalin", en: "Address copied" },
    dresscode_title: { id: "Tema Busana", en: "Dress Code" },
    dresscode_intro: {
      id: "Formal dalam warna gelap — mohon sisakan warna putih untuk kedua mempelai.",
      en: "Formal in deep tones — please leave white for the couple.",
    },
    wishes_title: { id: "Ucapan & Doa", en: "Wishes & Prayers" },
    wishes_intro: {
      id: "Tinggalkan ucapan atau doa untuk kami simpan.",
      en: "Leave a wish or a prayer for us to keep.",
    },
    wishes_name_label: { id: "Nama", en: "Name" },
    wishes_name_placeholder: { id: "Nama Anda", en: "Your name" },
    wishes_message_label: { id: "Pesan", en: "Message" },
    wishes_message_placeholder: { id: "Tulis ucapan Anda...", en: "Write your wish..." },
    wishes_submit: { id: "Kirim Ucapan", en: "Send" },
    wishes_empty: { id: "Belum ada ucapan. Jadilah yang pertama.", en: "Be the first to leave a wish." },
    wishes_more: { id: "Tampilkan Ucapan Lainnya", en: "Show More Comments" },
    wishes_loading: { id: "Memuat...", en: "Loading" },
    inviting_title: { id: "Turut Mengundang", en: "With the Blessing of" },
    inviting_intro: {
      id: "Kami turut menghadirkan keluarga yang menyertai undangan ini.",
      en: "We also present the families who extend this invitation alongside us.",
    },
    closing_brand: { id: "Undangan Pernikahan Digital", en: "Digital Wedding Invitation" },
  },
}
