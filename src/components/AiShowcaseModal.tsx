import { useState, useEffect } from "react";
import { X, Sparkles, Loader2 } from "lucide-react";
import type { Fabric } from "../types";

const API_URL = "http://localhost:5000/api";
const MAX_ATTEMPTS = 4;
const DEVICE_ID_KEY = "cofem-device-id";

// Kullanım alanı seçenekleri: ekranda görünen Türkçe etiket + Gemini'ye
// gönderilecek İngilizce ürün ifadesi (daha tutarlı/kaliteli üretim için).
const USE_CASES: { label: string; prompt: string }[] = [
  { label: "Döşemelik mobilya", prompt: "upholstered armchair and sofa" },
  { label: "Perde ve ev tekstili", prompt: "floor-length curtain drapery" },
  { label: "Pantolon", prompt: "tailored trousers" },
  { label: "Ceket", prompt: "tailored blazer jacket" },
  { label: "Gömlek", prompt: "button-up shirt" },
  { label: "Genel (Giyim)", prompt: "garment" },
  { label: "Çanta", prompt: "structured handbag" },
  { label: "Abiye", prompt: "elegant evening gown" },
  { label: "Kravat", prompt: "classic necktie" },
];

// Her tarayıcı için kalıcı, anonim bir kimlik üretir/okur.
// Hak sayımı backend'de bu kimliğe göre tutulur.
function getDeviceId(): string {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

// Bir görsel URL'ini (http URL ya da zaten data: URI) base64 data URI'ye çevirir.
function imageUrlToBase64(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (url.startsWith("data:")) {
      resolve(url);
      return;
    }
    fetch(url)
      .then((res) => res.blob())
      .then(
        (blob) =>
          new Promise<string>((res, rej) => {
            const reader = new FileReader();
            reader.onload = () => res(reader.result as string);
            reader.onerror = rej;
            reader.readAsDataURL(blob);
          })
      )
      .then(resolve)
      .catch(reject);
  });
}

export function AiShowcaseModal({
  fabric,
  isOpen,
  onClose,
}: {
  fabric: Fabric;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [useCaseIndex, setUseCaseIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingUsage, setLoadingUsage] = useState(true);
  const [used, setUsed] = useState(0);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const remaining = Math.max(0, MAX_ATTEMPTS - used);
  const limitReached = remaining <= 0;
  const hasImage = Boolean(fabric.images && fabric.images.length > 0);

  // Modal her açıldığında kalan hakkı backend'den tazele
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoadingUsage(true);
    setError(null);
    setResultUrl(null);

    fetch(`${API_URL}/fabrics/${fabric.id}/visual-usage`, {
      headers: { "X-Device-Id": getDeviceId() },
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setUsed(data.used ?? 0);
      })
      .catch(() => {
        if (!cancelled) setError("Kullanım hakkı bilgisi alınamadı.");
      })
      .finally(() => {
        if (!cancelled) setLoadingUsage(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, fabric.id]);

  async function handleGenerate() {
    if (limitReached || loading || !hasImage) return;
    setLoading(true);
    setError(null);

    try {
      const fabricImageBase64 = await imageUrlToBase64(fabric.images[0]);
      const selected = USE_CASES[useCaseIndex];

      const res = await fetch(`${API_URL}/generate-fabric-showcase`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Device-Id": getDeviceId(),
        },
        body: JSON.stringify({
          fabricImageBase64,
          categoryLabel: selected.prompt,
          fabricName: fabric.name,
          fabricId: fabric.id,
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.status === 429) {
        setError(data?.error || "Bu kumaş için deneme hakkınız doldu (4/4 kullanıldı). Bu kumaş için tekrar görsel oluşturma hakkınız bulunmuyor.");
        setUsed(MAX_ATTEMPTS);
        return;
      }
      if (!res.ok || !data?.success) {
        setError(data?.error || "Görsel oluşturulamadı. Lütfen tekrar deneyin.");
        return;
      }

      setResultUrl(data.imageUrl);
      setUsed(MAX_ATTEMPTS - (data.remaining ?? 0));
    } catch (err) {
      setError("Görsel oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  const displayedImage = resultUrl || fabric.images?.[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(26,19,10,0.55)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] overflow-y-auto"
        style={{ background: "var(--card)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}
      >
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: "#C4A24A" }} />
            <h3 className="font-display text-lg font-medium" style={{ color: "var(--foreground)" }}>
              Yapay Zeka ile Görsel Üret
            </h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center hover:opacity-70" style={{ color: "var(--muted-foreground)" }}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {!hasImage ? (
          <div className="px-6 py-5">
            <div className="px-3 py-2.5 text-sm" style={{ background: "rgba(158,110,128,0.1)", color: "var(--accent)", borderRadius: "var(--radius)" }}>
              Bu kumaşın görseli bulunmuyor, görselleştirme yapılamıyor.
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
            {/* ─── Sol: Görsel Önizleme ─── */}
            <div
              className="relative flex items-center justify-center p-6 sm:p-8"
              style={{ background: "var(--muted)", borderRight: "1px solid var(--border)", minHeight: "320px" }}
            >
              {displayedImage && (
                <img
                  src={displayedImage}
                  alt={resultUrl ? `${fabric.name} - ${USE_CASES[useCaseIndex].label}` : fabric.name}
                  className="max-w-full object-contain"
                  style={{ maxHeight: "460px", borderRadius: "var(--radius)", border: "1px solid var(--border)", background: "var(--card)" }}
                />
              )}
              <span
                className="absolute top-3 left-3 px-2 py-0.5 text-xs font-medium tracking-wide uppercase"
                style={{ background: "rgba(26,19,10,0.72)", color: resultUrl ? "#C4A24A" : "#D8CFC0", borderRadius: "var(--radius)" }}
              >
                {resultUrl ? "AI Önizleme" : "Orijinal Kumaş"}
              </span>
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center" style={{ background: "rgba(244,239,230,0.75)" }}>
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--primary)" }} />
                    <span className="text-xs font-medium" style={{ color: "var(--foreground)" }}>Görsel oluşturuluyor…</span>
                  </div>
                </div>
              )}
            </div>

            {/* ─── Sağ: Kontroller ─── */}
            <div className="flex flex-col px-6 py-5 sm:py-6">
              <p className="text-sm mb-5" style={{ color: "var(--muted-foreground)" }}>
                <span className="font-medium" style={{ color: "var(--foreground)" }}>{fabric.name}</span> kumaşını seçtiğin kullanım alanında yapay zeka ile görselleştir.
              </p>

              <label className="block text-xs font-medium tracking-wide uppercase mb-2" style={{ color: "var(--muted-foreground)" }}>
                Kullanım Alanı
              </label>
              <select
                value={useCaseIndex}
                onChange={(e) => setUseCaseIndex(Number(e.target.value))}
                disabled={limitReached || loading}
                className="w-full px-3 py-2.5 text-sm mb-5"
                style={{ background: "var(--background)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }}
              >
                {USE_CASES.map((c, i) => (
                  <option key={c.label} value={i}>{c.label}</option>
                ))}
              </select>

              {error && (
                <div className="mb-5 px-3 py-2.5 text-sm" style={{ background: "rgba(158,110,128,0.1)", color: "var(--accent)", borderRadius: "var(--radius)" }}>
                  {error}
                </div>
              )}

              <div className="mt-auto">
                {!loadingUsage && (
                  <p className="text-xs mb-3" style={{ color: limitReached ? "var(--accent)" : "var(--muted-foreground)" }}>
                    {limitReached
                      ? "Bu kumaş için deneme hakkınız doldu. Bu kumaş için tekrar görsel oluşturma hakkınız bulunmuyor."
                      : `Bu kumaş için kalan deneme hakkınız: ${remaining} / ${MAX_ATTEMPTS}`}
                  </p>
                )}

                <button
                  onClick={handleGenerate}
                  disabled={limitReached || loading || loadingUsage}
                  className="w-full py-3 font-medium tracking-wide flex items-center justify-center gap-2 transition-opacity"
                  style={{
                    background: limitReached ? "var(--muted)" : "var(--primary)",
                    color: limitReached ? "var(--muted-foreground)" : "var(--primary-foreground)",
                    borderRadius: "var(--radius)",
                    cursor: limitReached ? "not-allowed" : "pointer",
                    opacity: loading ? 0.7 : 1,
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Görsel oluşturuluyor…
                    </>
                  ) : limitReached ? (
                    "Deneme Hakkınız Doldu"
                  ) : resultUrl ? (
                    "Tekrar Dene"
                  ) : (
                    "Görsel Oluştur"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}