/** Red mandatory marker. The server still validates; this is the visual cue. */
export default function RequiredMark() {
  return (
    <span className="ml-0.5 text-red-600" title="Wajib diisi" aria-label="wajib diisi">
      *
    </span>
  )
}
