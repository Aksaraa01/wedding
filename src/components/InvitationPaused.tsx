// Shown by the standby origin when a couple's invitation lives on the
// WordPress master (wp.aksaraa.com) and that origin is unreachable. The
// alternative is a 60 s HEAD probe followed by an empty in-house render, which
// reads to the guest as a broken link. Self-contained styles: the standby may
// serve this before any of the couple's media is reachable.

interface InvitationPausedProps {
  coupleName: string
  language: "id" | "en"
}

export default function InvitationPaused({ coupleName, language }: InvitationPausedProps) {
  const id = language === "id"
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        background: "#F7F3EC",
        color: "#2B2B2B",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      }}
    >
      <section style={{ maxWidth: 560, textAlign: "center" }}>
        <p
          style={{
            margin: 0,
            fontSize: 12,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#B34E3F",
          }}
        >
          {id ? "Undangan sedang dipulihkan" : "Invitation temporarily unavailable"}
        </p>

        <h1
          style={{
            margin: "18px 0 10px",
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "clamp(28px, 6vw, 40px)",
            fontWeight: 500,
            lineHeight: 1.15,
            color: "#2B2B2B",
          }}
        >
          {coupleName}
        </h1>

        <div
          aria-hidden
          style={{ width: 56, height: 1, margin: "0 auto 22px", background: "#C9B79C" }}
        />

        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: "#4A4A4A" }}>
          {id
            ? "Kami sedang memulihkan layanan undangan ini. Silakan coba lagi beberapa saat lagi, atau hubungi mempelai untuk informasi lebih lanjut."
            : "We are restoring this invitation. Please try again shortly, or contact the couple for more information."}
        </p>
      </section>
    </main>
  )
}
