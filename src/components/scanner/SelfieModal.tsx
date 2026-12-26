"use client"

import { useEffect, useRef, useState } from "react"
import { drawSelfieFrame } from "@/lib/selfieOverlay"
import { compressImage } from "@/lib/imageCompress"

interface SelfieModalProps {
  open: boolean
  guestName: string
  coupleName: string
  endDate: string
  guestId?: string | null
  weddingProfileId?: string | null
  onDone: (uploaded: boolean, error?: string) => void
}

export default function SelfieModal({
  open,
  guestName,
  coupleName,
  endDate,
  guestId,
  weddingProfileId,
  onDone,
}: SelfieModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const uploadAbortRef = useRef<AbortController | null>(null)
  const UPLOAD_TIMEOUT_MS = 15000

  const [facing, setFacing] = useState<"user" | "environment">("user")
  const [countdown, setCountdown] = useState<number | null>(null)
  const [capturedSrc, setCapturedSrc] = useState<string | null>(null)
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState("")
  const [camError, setCamError] = useState<string | null>(null)
  const [camLoading, setCamLoading] = useState(false)
  const [hasCamera, setHasCamera] = useState(true)

  const restartRef = useRef<((mode?: "user" | "environment") => void) | null>(null)

  // Start the selfie camera whenever the modal opens.
  useEffect(() => {
    if (!open) return
    uploadAbortRef.current?.abort()
    uploadAbortRef.current = null
    setUploading(false)
    setCountdown(null)
    setCapturedSrc(null)
    setCapturedBlob(null)
    setUploadError("")
    setCamError(null)
    setHasCamera(true)

    const start = async (mode: "user" | "environment") => {
      setCamLoading(true)
      setCamError(null)
      try {
        if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
          setCamError("Kamera tidak didukung di browser ini.")
          setHasCamera(false)
          return
        }
        if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop())
        const stream = await navigator.mediaDevices.getUserMedia({
          // HD ideals (see PhotoboothCamera): no constraint = 640x480 feed
          // that the 1080x1440 canvas would merely upscale without detail.
          video: { facingMode: mode, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        })
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => {})
        }
        setHasCamera(true)
      } catch (err: any) {
        const name = err?.name || ""
        if (name === "NotAllowedError") {
          setCamError("Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser, lalu tap Coba Lagi.")
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setCamError("Kamera tidak ditemukan di perangkat ini.")
          setHasCamera(false)
        } else if (name === "NotReadableError") {
          setCamError("Kamera sedang dipakai aplikasi lain. Tutup aplikasi lain lalu Coba Lagi.")
        } else if (name === "OverconstrainedError") {
          setCamError("Kamera tidak mendukung mode ini. Coba Lagi.")
        } else if (name === "SecurityError") {
          setCamError("Kamera butuh HTTPS. Buka via https://")
        } else {
          setCamError(err?.message || "Gagal mengakses kamera. Coba lagi.")
        }
        console.error("Selfie camera error:", err)
      } finally {
        setCamLoading(false)
      }
    }

    restartRef.current = (mode) => { void start(mode ?? facing) }
    void start(facing)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      uploadAbortRef.current?.abort()
      uploadAbortRef.current = null
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      restartRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, facing])

  // Reopen race: if getUserMedia resolved before the re-render that mounts the
  // <video> (common when permission is already granted), attach the stream once
  // the video element is available.
  useEffect(() => {
    if (!open || capturedSrc || camError) return
    const video = videoRef.current
    const stream = streamRef.current
    if (video && stream && video.srcObject !== stream) {
      video.srcObject = stream
      void video.play().catch(() => {})
    }
  }, [open, capturedSrc, camError, camLoading])

  const capture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    const vw = video.videoWidth || 720
    const vh = video.videoHeight || 960
    // Match the live preview: the <video> renders full-bleed with
    // object-cover, so only its center crop is visible. Capturing the raw
    // sensor rect instead would include ~60% more width on tall phones
    // (the "zoomed out" result). Derive the visible rect from the
    // element size, then cover-fit it into the 3:4 output.
    const Ew = video.clientWidth || window.innerWidth || vw
    const Eh = video.clientHeight || window.innerHeight || vh
    const scale = Math.max(Ew / vw, Eh / vh)
    const visW = Ew / scale
    const visH = Eh / scale
    let sx = (vw - visW) / 2
    let sy = (vh - visH) / 2
    let sw = visW
    let sh = visH
    // Portrait keeps the 3:4 photobook frame (1080x1440). Landscape captures
    // match the live preview's aspect ratio (1440px on the long edge) so the
    // photo never gets cropped to portrait and loses its left/right sides
    // after it is taken.
    if (Ew > Eh) {
      canvas.width = 1440
      canvas.height = Math.max(1, Math.round(1440 * Eh / Ew))
    } else {
      canvas.width = 1080
      canvas.height = 1440
    }
    const targetAspect = canvas.width / canvas.height
    if (Math.abs(sw / sh - targetAspect) > 0.002) {
      if (sw / sh > targetAspect) {
        const sw2 = sh * targetAspect
        sx += (sw - sw2) / 2
        sw = sw2
      } else {
        const sh2 = sw / targetAspect
        sy += (sh - sh2) / 2
        sh = sh2
      }
    }
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
    drawSelfieFrame(ctx, canvas.width, canvas.height, coupleName, endDate)
    canvas.toBlob(async (b) => {
      if (!b) return
      // 1080x1440 is already within the dimension cap; re-encode at q0.95
      // and fall back to the raw capture if compression cannot improve it.
      const raw = new File([b], `selfie-${Date.now()}.jpg`, { type: "image/jpeg" })
      const compressed = await compressImage(raw, {
        maxDimension: 3000,
        maxBytes: 1.75 * 1024 * 1024,
        initialQuality: 0.95,
      })
      setCapturedBlob(compressed)
      setCapturedSrc(URL.createObjectURL(compressed))
    }, "image/jpeg", 0.9)
  }

  const beginCountdown = () => {
    if (countdown !== null) return
    let n = 3
    setCountdown(n)
    const tick = () => {
      n -= 1
      if (n > 0) {
        setCountdown(n)
        timerRef.current = setTimeout(tick, 1000)
      } else {
        setCountdown(null)
        capture()
      }
    }
    timerRef.current = setTimeout(tick, 1000)
  }

  const retake = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setCountdown(null)
    setCapturedSrc(null)
    setCapturedBlob(null)
    setUploadError("")
  }

  const submit = async () => {
    if (!capturedBlob) return
    if (!guestId || !weddingProfileId) {
      onDone(false)
      return
    }
    setUploading(true)
    setUploadError("")
    uploadAbortRef.current?.abort()
    const controller = new AbortController()
    uploadAbortRef.current = controller
    const timeout = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS)
    try {
      const file = new File([capturedBlob], `selfie-${Date.now()}.jpg`, { type: "image/jpeg" })
      const form = new FormData()
      form.append("file", file)
      form.append("guest_id", guestId)
      form.append("wedding_profile_id", weddingProfileId)
      form.append("source", "selfie")
      const res = await fetch("/api/guest-photos/upload", { method: "POST", body: form, signal: controller.signal })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah foto")
      setUploading(false)
      onDone(true)
    } catch (err: any) {
      const aborted = err?.name === "AbortError"
      setUploadError(
        aborted
          ? "Unggah terlalu lama. Periksa koneksi lalu coba lagi, atau lewati foto."
          : err?.message || "Gagal mengunggah foto. Coba lagi atau lewati."
      )
      setUploading(false)
    } finally {
      clearTimeout(timeout)
      if (uploadAbortRef.current === controller) uploadAbortRef.current = null
    }
  }

  const skipCaptured = () => {
    uploadAbortRef.current?.abort()
    uploadAbortRef.current = null
    setUploading(false)
    onDone(false)
  }

  const renderCoupleName = () => {
    const display = coupleName || "Aksaraa"
    const parts = display.split(" & ")
    if (parts.length < 2) return display
    return (
      <>
        {parts[0]} <span style={{ color: "#B34E3F" }}>&amp;</span> {parts.slice(1).join(" & ")}
      </>
    )
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[90] w-full h-[100dvh] overflow-hidden bg-black flex flex-col" style={{ color: "#F8F5F0" }}>

      {/* Full-bleed camera */}
      <div className="absolute inset-0 w-full h-full">
        {!capturedSrc ? (
          <>
            <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover" />
            <canvas ref={canvasRef} className="hidden" />
          </>
        ) : (
          <img src={capturedSrc} alt="Foto check-in" className="absolute inset-0 w-full h-full object-contain" />
        )}
        {/* Viewfinder frame corners */}
        {!camError && !camLoading && (
          <div className="absolute inset-0 pointer-events-none z-10">
            <div className="absolute top-[max(16px,env(safe-area-inset-top))] left-4 w-10 h-10 border-t-2 border-l-2 border-white/60 rounded-tl-lg" />
            <div className="absolute top-[max(16px,env(safe-area-inset-top))] right-4 w-10 h-10 border-t-2 border-r-2 border-white/60 rounded-tr-lg" />
            <div className="absolute bottom-[max(120px,calc(env(safe-area-inset-bottom)+96px))] left-4 w-10 h-10 border-b-2 border-l-2 border-white/60 rounded-bl-lg" />
            <div className="absolute bottom-[max(120px,calc(env(safe-area-inset-bottom)+96px))] right-4 w-10 h-10 border-b-2 border-r-2 border-white/60 rounded-br-lg" />
          </div>
        )}
        {/* Countdown overlay */}
        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55 z-20">
            <span className="text-8xl font-serif text-white font-bold animate-pulse">{countdown}</span>
          </div>
        )}
        {!capturedSrc && !camError && !camLoading && countdown === null && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <span className="material-symbols-outlined text-6xl text-white/50 animate-pulse">face</span>
          </div>
        )}
        {camLoading && !capturedSrc && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm gap-3 z-20">
            <span className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-white/80">Meminta izin kamera...</span>
          </div>
        )}
        {camError && !capturedSrc && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm p-6 text-center gap-3 z-20">
            <span className="material-symbols-outlined text-white text-4xl">videocam_off</span>
            <p className="text-sm text-white font-medium leading-relaxed max-w-sm">{camError}</p>
            {hasCamera && (
              <button
                onClick={() => restartRef.current?.(facing)}
                className="mt-1 px-6 py-2.5 bg-white text-black rounded-full text-xs font-bold uppercase tracking-widest hover:bg-white/90"
              >
                Coba Lagi
              </button>
            )}
            <p className="text-[11px] text-white/60 mt-1 max-w-sm">
              Jika izin kamera ditolak, buka pengaturan browser untuk situs ini lalu izinkan kamera.
            </p>
          </div>
        )}
        {/* Couple name/date plate (preview) */}
        {!camError && !capturedSrc && (
          <div
            className="absolute bottom-[max(96px,calc(env(safe-area-inset-bottom)+72px))] left-0 right-0 flex flex-col items-center z-10"
            style={{ backgroundColor: "rgba(252,248,241,.97)", borderTop: "1px solid rgba(184,149,105,.85)", boxShadow: "0 -14px 34px rgba(20,10,8,.25)", padding: "2vmin 6vw", gap: "1.2vmin" }}
          >
            <div className="flex items-center" style={{ gap: "1.1vmin" }}>
              <span style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 700, fontSize: "1.5vmin", lineHeight: 1.25, letterSpacing: "0.22em", color: "#B34E3F" }}>
                THE WEDDING OF
              </span>
              {endDate && (
                <>
                  <span style={{ width: "0.4vmin", height: "0.4vmin", minWidth: 3, minHeight: 3, backgroundColor: "#b89569", transform: "rotate(45deg)", flex: "none" }} />
                  <span style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif", fontWeight: 600, fontSize: "1.8vmin", lineHeight: 1.25, letterSpacing: "0.1em", color: "#6b2b2d" }}>
                    {endDate}
                  </span>
                </>
              )}
            </div>
            <span className="w-full text-center whitespace-nowrap overflow-hidden text-ellipsis" style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 600, lineHeight: 1.25, color: "#4f1519", fontSize: "3vmin" }}>
              {renderCoupleName()}
            </span>
          </div>
        )}
      </div>

      {/* Header overlay */}
      <header className="absolute top-0 inset-x-0 z-30 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/70 via-black/30 to-transparent" style={{ paddingTop: "max(12px, env(safe-area-inset-top))" }}>
        <button
          onClick={() => onDone(false)}
          className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition-colors"
          aria-label="Tutup"
        >
          <span className="material-symbols-outlined text-lg">close</span>
        </button>
        <div className="text-center flex-1 px-3">
          <p className="text-[10px] uppercase tracking-[0.35em] text-white/70 font-bold">
            Foto Check-in
          </p>
          <h3 className="text-3xl font-semibold text-white tracking-wide truncate mt-1" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            {guestName || "Tamu"}
          </h3>
        </div>
        <button
          onClick={() => setFacing((f) => (f === "user" ? "environment" : "user"))}
          className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition-colors disabled:opacity-40"
          aria-label="Ganti kamera"
          disabled={!!camError || camLoading}
        >
          <span className="material-symbols-outlined text-lg">cameraswitch</span>
        </button>
      </header>

      {/* Footer overlay */}
      <footer className="absolute bottom-0 inset-x-0 z-30 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 bg-gradient-to-t from-black/70 via-black/30 to-transparent flex flex-col gap-2">
        {uploadError && <p className="text-red-400 text-xs text-center font-medium bg-black/50 rounded-full px-3 py-1 mx-auto">{uploadError}</p>}
        {!capturedSrc ? (
          camError ? (
            <button
              onClick={() => onDone(false)}
              className="w-full max-w-md mx-auto bg-white/15 backdrop-blur-md text-white border border-white/20 py-3 rounded-full font-sans text-[11px] uppercase tracking-widest font-bold hover:bg-white/25 transition-colors"
            >
              Lewati Langkah Ini
            </button>
          ) : (
            <>
              <button
                onClick={beginCountdown}
                disabled={countdown !== null || camLoading}
                className="w-full max-w-md mx-auto bg-white text-black py-4 rounded-full font-sans text-[11px] uppercase tracking-widest font-bold flex justify-center items-center gap-2 disabled:opacity-50 shadow-xl"
              >
                <span className="material-symbols-outlined text-sm">photo_camera</span> Ambil Foto
              </button>
              <button
                onClick={() => onDone(false)}
                className="w-full max-w-md mx-auto bg-white/15 backdrop-blur-md text-white border border-white/20 py-3 rounded-full font-sans text-[11px] uppercase tracking-widest font-bold hover:bg-white/25 transition-colors"
              >
                Lewati Langkah Ini
              </button>
            </>
          )
        ) : (
          <>
            <button
              onClick={submit}
              disabled={uploading}
              className="w-full max-w-md mx-auto bg-white text-black py-4 rounded-full font-sans text-[11px] uppercase tracking-widest font-bold flex justify-center items-center gap-2 disabled:opacity-50 shadow-xl"
            >
              {uploading ? (
                <>
                  <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  Menyimpan Foto...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">check</span> Simpan Foto
                </>
              )}
            </button>
            <button
              onClick={retake}
              disabled={uploading}
              className="w-full max-w-md mx-auto bg-white/15 backdrop-blur-md text-white border border-white/20 py-3 rounded-full font-sans text-[11px] uppercase tracking-widest font-bold hover:bg-white/25 transition-colors disabled:opacity-50"
            >
              Ulangi
            </button>
            <button
              onClick={skipCaptured}
              className="w-full max-w-md mx-auto text-white/75 hover:text-white py-2 text-[10px] uppercase tracking-widest font-bold transition-colors"
            >
              Lewati Foto &amp; Lanjutkan
            </button>
          </>
        )}
      </footer>
    </div>
  )
}