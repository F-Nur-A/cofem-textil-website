import { useState, useEffect, useCallback } from "react";

interface Props {
  images: string[];
  video?: string;
  fabricName: string;
}

function ZoomIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="7" cy="7" r="5" />
      <path d="M11 11l3 3" />
      <path d="M7 5v4M5 7h4" />
    </svg>
  );
}

export function ImageGallery({ images = [], video, fabricName }: Props) {
  // Eğer fotoğrafların arasına Base64 video verisi karıştıysa onu temizle (kırık görsel kutusunu önler)
  const cleanImages = images.filter((img) => !img?.startsWith("data:video"));
  const hasVideo = Boolean(video && video.trim() !== "");

  const tabs = hasVideo ? ["Fotoğraflar", "Video"] : null;
  const [activeTab, setActiveTab] = useState<"Fotoğraflar" | "Video">("Fotoğraflar");
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  const openLightbox = useCallback((idx: number) => {
    setLightboxIdx(idx);
    setZoom(1);
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    setZoom(1);
  }, []);

  const prevImage = useCallback(() => {
    setLightboxIdx((i) => (i - 1 + cleanImages.length) % cleanImages.length);
    setZoom(1);
  }, [cleanImages.length]);

  const nextImage = useCallback(() => {
    setLightboxIdx((i) => (i + 1) % cleanImages.length);
    setZoom(1);
  }, [cleanImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prevImage();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(z + 0.5, 4));
      if (e.key === "-") setZoom((z) => Math.max(z - 0.5, 1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, closeLightbox, prevImage, nextImage]);

  const activeImage = cleanImages[activeIdx] ?? cleanImages[0];

  return (
    <>
      {/* Tab bar (Sadece video varsa görünür) */}
      {tabs && (
        <div className="flex gap-0 mb-0" style={{ borderBottom: "1px solid var(--border)" }}>
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t as "Fotoğraflar" | "Video")}
              className="px-5 py-2.5 text-sm font-medium relative transition-colors"
              style={{
                color: activeTab === t ? "var(--primary)" : "var(--muted-foreground)",
                borderBottom: activeTab === t ? "2px solid var(--primary)" : "2px solid transparent",
                marginBottom: "-1px",
                background: "transparent",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {/* Video Sekmesi: Base64 ve yerel MP4 videolarını oynatan gerçek video player */}
      {activeTab === "Video" && hasVideo ? (
        <div className="relative w-full flex items-center justify-center bg-black" style={{ minHeight: "420px" }}>
          <video
            key={video}
            controls
            autoPlay
            playsInline
            className="w-full max-h-[500px] object-contain"
          >
            <source src={video} type="video/mp4" />
            <source src={video} />
            Tarayıcınız bu videoyu oynatamıyor.
          </video>
        </div>
      ) : (
        <>
          {/* Ana Fotoğraf Alanı */}
          <div
            className="relative overflow-hidden group cursor-zoom-in"
            style={{ background: "var(--muted)", height: "420px" }}
            onClick={() => cleanImages.length > 0 && openLightbox(activeIdx)}
          >
            {activeImage ? (
              <img
                src={activeImage}
                alt={`${fabricName} — görsel ${activeIdx + 1}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm" style={{ color: "var(--muted-foreground)" }}>
                Görsel bulunamadı
              </div>
            )}

            <div
              className="absolute bottom-3 right-3 px-2.5 py-1.5 flex items-center gap-1.5 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity"
              style={{
                background: "rgba(26,19,10,0.72)",
                color: "#F4EFE6",
                borderRadius: "var(--radius)",
              }}
            >
              <ZoomIcon size={13} />
              Yakınlaştır
            </div>

            {cleanImages.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIdx((i) => (i - 1 + cleanImages.length) % cleanImages.length);
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: "rgba(26,19,10,0.6)", color: "#F4EFE6", borderRadius: "50%" }}
                  aria-label="Önceki"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M10 3L5 8l5 5" />
                  </svg>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIdx((i) => (i + 1) % cleanImages.length);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: "rgba(26,19,10,0.6)", color: "#F4EFE6", borderRadius: "50%" }}
                  aria-label="Sonraki"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M6 3l5 5-5 5" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {/* Küçük Önizleme Kutuları (Thumbnails) */}
          {cleanImages.length > 1 && (
            <div className="flex gap-2 mt-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
              {cleanImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIdx(i)}
                  className="shrink-0 overflow-hidden transition-all"
                  style={{
                    width: "72px",
                    height: "54px",
                    borderRadius: "var(--radius)",
                    border: i === activeIdx ? "2px solid var(--primary)" : "2px solid var(--border)",
                    opacity: i === activeIdx ? 1 : 0.7,
                  }}
                  aria-label={`Görsel ${i + 1}`}
                >
                  <img
                    src={img}
                    alt={`${fabricName} küçük resim ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && cleanImages.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex flex-col"
          style={{ background: "rgba(10,7,3,0.94)", backdropFilter: "blur(6px)" }}
          onClick={closeLightbox}
        >
          <div
            className="flex items-center justify-between px-6 py-3 shrink-0"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-sm" style={{ color: "rgba(244,239,230,0.6)" }}>
              {lightboxIdx + 1} / {cleanImages.length} — {fabricName}
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setZoom((z) => Math.max(z - 0.5, 1))}
                disabled={zoom <= 1}
                className="w-8 h-8 flex items-center justify-center text-sm font-bold disabled:opacity-30 transition-opacity hover:opacity-70"
                style={{ color: "#F4EFE6", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "var(--radius)" }}
              >
                −
              </button>
              <span className="text-xs w-10 text-center" style={{ color: "rgba(244,239,230,0.6)" }}>
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(z + 0.5, 4))}
                disabled={zoom >= 4}
                className="w-8 h-8 flex items-center justify-center text-sm font-bold disabled:opacity-30 transition-opacity hover:opacity-70"
                style={{ color: "#F4EFE6", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "var(--radius)" }}
              >
                +
              </button>
              <button
                onClick={closeLightbox}
                className="w-8 h-8 flex items-center justify-center ml-2 hover:opacity-70 transition-opacity"
                style={{ color: "#F4EFE6" }}
                aria-label="Kapat"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M2 2l12 12M14 2L2 14" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center overflow-hidden relative" onClick={closeLightbox}>
            <img
              src={cleanImages[lightboxIdx]}
              alt={`${fabricName} — büyük görsel ${lightboxIdx + 1}`}
              className="max-w-none transition-transform duration-200"
              style={{
                maxHeight: "calc(100vh - 100px)",
                maxWidth: zoom === 1 ? "90vw" : "none",
                transform: `scale(${zoom})`,
                transformOrigin: "center center",
                cursor: zoom > 1 ? "move" : "default",
              }}
              onClick={(e) => e.stopPropagation()}
            />

            {cleanImages.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    prevImage();
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center hover:opacity-70 transition-opacity"
                  style={{
                    background: "rgba(244,239,230,0.1)",
                    color: "#F4EFE6",
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.15)",
                  }}
                  aria-label="Önceki"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M11 4L6 9l5 5" />
                  </svg>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    nextImage();
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center hover:opacity-70 transition-opacity"
                  style={{
                    background: "rgba(244,239,230,0.1)",
                    color: "#F4EFE6",
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.15)",
                  }}
                  aria-label="Sonraki"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M7 4l5 5-5 5" />
                  </svg>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}