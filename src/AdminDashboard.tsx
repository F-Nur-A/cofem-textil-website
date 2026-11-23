import { useState, useEffect } from "react";
import type { Fabric, StockItem, QuoteMessage } from "./types";
import {
  getFabrics, addFabric, updateFabric, deleteFabric,
  getStock, updateStock,
  getMessages, markMessageRead, deleteMessage,
  checkAdminPassword,
} from "./storage";

type AdminTab = "overview" | "products" | "stock" | "messages";

const GOLD = "#C4A24A";
const DARK = "#1A130A";
const CARD_BG = "var(--card)";
const BORDER = "var(--border)";
const MUTED_FG = "var(--muted-foreground)";
const FG = "var(--foreground)";
const MUTED = "var(--muted)";

// ─── Login ────────────────────────────────────────────
function AdminLogin({ onLogin, onExit }: { onLogin: () => void; onExit: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pw.trim() || loading) return;

    setLoading(true);
    setError(false);

    try {
      const isValid = await checkAdminPassword(pw);
      if (isValid) {
        onLogin();
      } else {
        setError(true);
        setPw("");
      }
    } catch {
      setError(true);
      setPw("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative" style={{ background: DARK }}>
      {/* Siteye Geri Dön Butonu */}
      <button
        onClick={onExit}
        className="absolute top-8 left-8 flex items-center gap-2 text-xs tracking-wider uppercase transition-opacity hover:opacity-75"
        style={{ color: "rgba(244,239,230,0.6)" }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M9 2.5L4.5 7L9 11.5" />
        </svg>
        SİTEYE DÖN
      </button>

      <div className="w-full max-w-sm">
        <div className="h-1 mb-8" style={{ background: `linear-gradient(to right, #7A9270, ${GOLD}, #9E6E80)` }} />
        <div className="text-center mb-8">
          <div className="font-display text-3xl font-semibold mb-1" style={{ color: GOLD, fontFamily: "Fraunces, Georgia, serif" }}>
            COFEM
          </div>
          <div className="text-xs tracking-widest uppercase" style={{ color: "rgba(244,239,230,0.4)" }}>
            YÖNETİM PANELİ
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs tracking-wide uppercase mb-1.5" style={{ color: "rgba(244,239,230,0.5)" }}>
              ŞİFRE
            </label>
            <input
              type="password"
              value={pw}
              onChange={(e) => { setPw(e.target.value); setError(false); }}
              placeholder="••••••••"
              autoFocus
              className="w-full px-4 py-3 text-sm outline-none"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: `1px solid ${error ? "#E05555" : "rgba(255,255,255,0.12)"}`,
                borderRadius: "3px",
                color: "#F4EFE6",
              }}
            />
            {error && <p className="mt-1 text-xs" style={{ color: "#E05555" }}>Hatalı şifre.</p>}
          </div>
          <button
            type="submit"
            className="w-full py-3 text-sm font-medium tracking-wide hover:opacity-90 transition-opacity"
            style={{ background: GOLD, color: DARK, borderRadius: "3px" }}
          >
            Giriş Yap
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────
function Sidebar({
  tab, onTab, unread, onExit, open, onClose,
}: {
  tab: AdminTab;
  onTab: (t: AdminTab) => void;
  unread: number;
  onExit: () => void;
  open: boolean;
  onClose: () => void;
}) {
  const items: { tab: AdminTab; label: string; icon: React.ReactNode }[] = [
    {
      tab: "overview", label: "Genel Bakış",
      icon: <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="1" y="1" width="5" height="5" /><rect x="9" y="1" width="5" height="5" /><rect x="1" y="9" width="5" height="5" /><rect x="9" y="9" width="5" height="5" /></svg>,
    },
    {
      tab: "products", label: "Ürünler",
      icon: <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M1 3h13M1 7h13M1 11h8" /></svg>,
    },
    {
      tab: "stock", label: "Stok Paneli",
      icon: <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M7.5 1L13 4v7l-5.5 3L2 11V4z" /><path d="M7.5 8v5M2 4l5.5 4 5.5-4" /></svg>,
    },
    {
      tab: "messages", label: "Mesajlar",
      icon: <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M1 2h13v10l-3-2H1z" /></svg>,
    },
  ];

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 md:hidden"
          style={{ background: "rgba(0,0,0,0.5)" }}
        />
      )}
      <aside
        className={`w-64 md:w-56 shrink-0 flex flex-col fixed md:static inset-y-0 left-0 z-50 h-full transition-transform duration-200 ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
        style={{ background: DARK, borderRight: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="px-5 py-5 border-b flex items-center justify-between" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
          <div>
            <div className="font-display text-xl font-semibold" style={{ color: GOLD, fontFamily: "Fraunces, Georgia, serif" }}>COFEM</div>
            <div className="text-xs tracking-widest" style={{ color: "rgba(244,239,230,0.3)" }}>Yönetim Paneli</div>
          </div>
          <button onClick={onClose} className="md:hidden p-1" style={{ color: "rgba(244,239,230,0.5)" }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 4l10 10M14 4L4 14" /></svg>
          </button>
        </div>
        <nav className="flex-1 py-4 overflow-y-auto">
          {items.map((it) => (
            <button
              key={it.tab}
              onClick={() => { onTab(it.tab); onClose(); }}
              className="w-full flex items-center gap-3 px-5 py-3 text-sm font-medium text-left transition-colors relative"
              style={{
                color: tab === it.tab ? GOLD : "rgba(244,239,230,0.55)",
                background: tab === it.tab ? "rgba(196,162,74,0.08)" : "transparent",
                borderLeft: tab === it.tab ? `2px solid ${GOLD}` : "2px solid transparent",
              }}
            >
              {it.icon}
              {it.label}
              {it.tab === "messages" && unread > 0 && (
                <span
                  className="ml-auto flex items-center justify-center w-5 h-5 text-xs font-bold"
                  style={{ background: "#E05555", color: "#fff", borderRadius: "50%" }}
                >
                  {unread}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="px-5 py-4 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
          <button
            onClick={onExit}
            className="w-full flex items-center gap-2 text-xs hover:opacity-70 transition-opacity"
            style={{ color: "rgba(244,239,230,0.35)" }}
          >
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.3">
              <path d="M4 6.5h8M9 4l3 2.5L9 9" /><path d="M6 1H1v11h5" />
            </svg>
            Çıkış
          </button>
        </div>
      </aside>
    </>
  );
}

// ─── Overview ─────────────────────────────────────────
function OverviewTab({ onTab }: { onTab: (t: AdminTab) => void }) {
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [msgs, setMsgs] = useState<QuoteMessage[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);

  useEffect(() => {
    getFabrics().then(setFabrics);
    getMessages().then(setMsgs);
    getStock().then(setStock);
  }, []);

  const unread = msgs.filter((m) => !m.read).length;
  const totalViews = fabrics.reduce((s, f) => s + (f.viewCount || 0), 0);
  const topFabrics = [...fabrics].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0)).slice(0, 5);
  const lowStock = stock.filter((s) => s.stock < s.minOrder * 2);

  return (
    <div className="p-8 space-y-8">
      <h1 className="font-display text-2xl font-medium" style={{ color: FG, fontFamily: "Fraunces, Georgia, serif" }}>
        Genel Bakış
      </h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Toplam Ürün", value: fabrics.length, icon: "🧵" },
          { label: "Toplam Görüntülenme", value: totalViews, icon: "👁" },
          { label: "Gelen Mesaj", value: msgs.length, icon: "✉️", badge: unread },
          { label: "Düşük Stok", value: lowStock.length, icon: "⚠️" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="p-5"
            style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: "3px" }}
          >
            <div className="text-2xl mb-2">{stat.icon}</div>
            <div className="font-display text-3xl font-semibold" style={{ color: GOLD, fontFamily: "Fraunces, Georgia, serif" }}>
              {stat.value}
              {stat.badge ? <span className="ml-2 text-sm font-medium" style={{ color: "#E05555" }}>({stat.badge} okunmadı)</span> : null}
            </div>
            <div className="text-xs mt-1" style={{ color: MUTED_FG }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: "3px" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: BORDER }}>
            <div className="text-xs tracking-widest uppercase" style={{ color: GOLD }}>En Çok Görüntülenen</div>
          </div>
          <div className="divide-y" style={{ borderColor: BORDER }}>
            {topFabrics.length === 0 ? (
              <div className="px-5 py-6 text-center text-xs" style={{ color: MUTED_FG }}>Henüz ürün yok.</div>
            ) : (
              topFabrics.map((f, i) => (
                <div key={f.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="text-xs font-bold w-4" style={{ color: i < 3 ? GOLD : MUTED_FG }}>#{i + 1}</span>
                  <img src={f.images[0] || ""} alt={f.name} className="w-9 h-9 object-cover shrink-0" style={{ borderRadius: "2px" }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: FG }}>{f.name}</div>
                    <div className="text-xs" style={{ color: MUTED_FG }}>{f.code}</div>
                  </div>
                  <div className="text-sm font-medium" style={{ color: FG }}>{f.viewCount || 0}</div>
                </div>
              ))
            )}
          </div>
        </div>

        <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: "3px" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: BORDER }}>
            <div className="text-xs tracking-widest uppercase" style={{ color: GOLD }}>Son Mesajlar</div>
          </div>
          {msgs.slice(0, 4).length === 0 ? (
            <div className="px-5 py-8 text-center text-sm" style={{ color: MUTED_FG }}>Henüz mesaj yok.</div>
          ) : (
            <div className="divide-y" style={{ borderColor: BORDER }}>
              {msgs.slice(0, 4).map((m) => (
                <div key={m.id} className="flex items-start gap-3 px-5 py-3">
                  {!m.read && <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: GOLD }} />}
                  {m.read && <span className="w-2 h-2 shrink-0 mt-1.5" />}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: FG }}>{m.firstName} {m.lastName}</div>
                    <div className="text-xs truncate" style={{ color: MUTED_FG }}>{m.fabric}</div>
                  </div>
                  <div className="text-xs shrink-0" style={{ color: MUTED_FG }}>
                    {new Date(m.timestamp).toLocaleDateString("tr-TR")}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="px-5 py-3 border-t" style={{ borderColor: BORDER }}>
            <button onClick={() => onTab("messages")} className="text-xs hover:opacity-70" style={{ color: GOLD }}>
              Tüm mesajları gör →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


// ─── Products ─────────────────────────────────────────
function ProductForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Fabric;
  onSave: (data: Omit<Fabric, "id" | "viewCount" | "createdAt" | "updatedAt">) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    code: initial?.code ?? "",
    type: initial?.type ?? "",
    weight: initial?.weight ?? "",
    width: initial?.width ?? "",
    color: initial?.color ?? "",
    description: initial?.description ?? "",
    video: (initial as any)?.video_url || initial?.video || "",
    images: initial?.images?.join("\n") ?? "",
  });

  const [compressing, setCompressing] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  // Fotoğrafları optimize eden fonksiyon
  function compressImage(file: File, maxWidth = 1600, quality = 0.82): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(img.src);
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const optimizedDataUrl = canvas.toDataURL("image/jpeg", quality);
          resolve(optimizedDataUrl);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  }

  // Bilgisayardan çoklu fotoğraf seçimi
  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setCompressing(true);
    try {
      const compressedImages = await Promise.all(
        files.map((file) => compressImage(file))
      );

      const newImagesString = compressedImages.join("\n");
      setForm((p) => ({
        ...p,
        images: p.images ? `${p.images}\n${newImagesString}` : newImagesString,
      }));
    } catch (err) {
      console.error("Görsel işleme hatası:", err);
      alert("Görseller işlenirken bir sorun oluştu.");
    } finally {
      setCompressing(false);
      e.target.value = "";
    }
  }

  // Bilgisayardan doğrudan video dosyasını okuyan fonksiyon
  function handleVideoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // 25 MB üstü videolar için uyarı (tarayıcı performansını korumak için)
    if (file.size > 25 * 1024 * 1024) {
      alert("Video boyutu 25 MB'dan küçük olmalıdır.");
      e.target.value = "";
      return;
    }

    setVideoLoading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setForm((p) => ({ ...p, video: reader.result as string }));
      setVideoLoading(false);
    };
    reader.onerror = () => {
      alert("Video yüklenirken bir hata oluştu.");
      setVideoLoading(false);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (compressing) return alert("Görseller optimize ediliyor, lütfen bekleyiniz...");
    if (videoLoading) return alert("Video işleniyor, lütfen bekleyiniz...");

    const images = form.images.split("\n").map((s) => s.trim()).filter(Boolean);
    if (images.length === 0) return alert("En az bir görsel URL veya dosya ekleyiniz.");

    onSave({
      name: form.name,
      code: form.code,
      type: form.type,
      weight: form.weight,
      width: form.width,
      color: form.color,
      description: form.description,
      images,
      video: form.video || undefined,
    });
  }

  const inputStyle = {
    background: MUTED,
    border: `1px solid ${BORDER}`,
    borderRadius: "3px",
    color: FG,
  };

  const Label = ({ children }: { children: string }) => (
    <label className="block text-xs tracking-wide uppercase mb-1" style={{ color: MUTED_FG }}>
      {children}
    </label>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>KUMAŞ ADI *</Label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 text-sm outline-none"
            style={inputStyle}
          />
        </div>
        <div>
          <Label>KUMAŞ KODU *</Label>
          <input
            name="code"
            value={form.code}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 text-sm outline-none"
            style={inputStyle}
          />
        </div>
        <div>
          <Label>KUMAŞ TİPİ *</Label>
          <input
            name="type"
            value={form.type}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 text-sm outline-none"
            style={inputStyle}
          />
        </div>
        <div>
          <Label>Renk</Label>
          <input
            name="color"
            value={form.color}
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm outline-none"
            style={inputStyle}
          />
        </div>
        <div>
          <Label>AĞIRLIK (g/m²)</Label>
          <input
            name="weight"
            value={form.weight}
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm outline-none"
            style={inputStyle}
          />
        </div>
        <div>
          <Label>GENİŞLİK (cm)</Label>
          <input
            name="width"
            value={form.width}
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm outline-none"
            style={inputStyle}
          />
        </div>
      </div>

      <div>
        <Label>Görseller (BİLGİSAYARDAN SEÇ VEYA URL GİR) *</Label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          disabled={compressing}
          className="w-full px-3 py-2 text-xs mb-2 cursor-pointer disabled:opacity-50"
          style={inputStyle}
        />
        {compressing && (
          <p className="text-xs mb-2 text-amber-500 font-medium animate-pulse">
            Görseller optimize ediliyor, lütfen bekleyin...
          </p>
        )}
        <textarea
          name="images"
          value={form.images}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 text-sm outline-none resize-none font-mono"
          style={{ ...inputStyle, fontSize: "11px" }}
          placeholder="https://... veya dosya yükleyin"
        />
        <p className="text-xs mt-1" style={{ color: MUTED_FG }}>
          İlk görsel kapak fotoğrafı olarak kullanılır.
        </p>
      </div>

      {/* YENİ VİDEO YÜKLEME ALANI */}
      <div>
        <Label>KUMAŞ TANITIM VİDEOSU (BİLGİSAYARDAN DOSYA SEÇ VEYA URL GİR)</Label>
        <input
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          onChange={handleVideoFileChange}
          disabled={videoLoading}
          className="w-full px-3 py-2 text-xs mb-2 cursor-pointer disabled:opacity-50"
          style={inputStyle}
        />
        {videoLoading && (
          <p className="text-xs mb-2 text-amber-500 font-medium animate-pulse">
            Video işleniyor, lütfen bekleyin...
          </p>
        )}
        <input
          name="video"
          value={form.video.startsWith("data:") ? "Bilgisayardan video dosyası yüklendi ✓" : form.video}
          onChange={handleChange}
          readOnly={form.video.startsWith("data:")}
          className="w-full px-3 py-2 text-sm outline-none"
          style={inputStyle}
          placeholder="https://www.youtube.com/embed/... veya dosya seçin"
        />
        {form.video && (
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, video: "" }))}
              className="text-xs text-red-400 hover:underline"
            >
              Videoyu Kaldır
            </button>
            {form.video.startsWith("data:") && (
              <span className="text-[11px]" style={{ color: MUTED_FG }}>
                (Seçilen video kaydedilmeye hazır)
              </span>
            )}
          </div>
        )}
      </div>

      <div>
        <Label>Açıklama</Label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 text-sm outline-none resize-none"
          style={inputStyle}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={compressing || videoLoading}
          className="px-5 py-2.5 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
          style={{ background: GOLD, color: DARK, borderRadius: "3px" }}
        >
          {compressing || videoLoading ? "İşleniyor..." : initial ? "Güncelle" : "Kaydet"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 text-sm font-medium hover:opacity-70 transition-opacity"
          style={{ border: `1px solid ${BORDER}`, color: FG, borderRadius: "3px" }}
        >
          İptal
        </button>
      </div>
    </form>
  );
}

function ProductsTab() {
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [editing, setEditing] = useState<Fabric | null | "new">(null);
  const [search, setSearch] = useState("");

  async function reload() {
    const data = await getFabrics();
    setFabrics(data);
  }

  useEffect(() => { reload(); }, []);

  const filtered = fabrics.filter((f) => {
    const q = search.toLowerCase();
    return !q || f.name.toLowerCase().includes(q) || f.code.toLowerCase().includes(q) || f.type.toLowerCase().includes(q);
  });

  async function handleSave(data: Omit<Fabric, "id" | "viewCount" | "createdAt" | "updatedAt">) {
    if (editing === "new") {
      await addFabric(data);
    } else if (editing) {
      await updateFabric(editing.id, data);
    }
    await reload();
    setEditing(null);
  }

  async function handleDelete(id: number) {
    if (!confirm("Bu ürünü silmek istediğinizden emin misiniz?")) return;
    await deleteFabric(id);
    await reload();
  }

  if (editing) {
    return (
      <div className="p-8">
        <button onClick={() => setEditing(null)} className="flex items-center gap-1 text-sm mb-6 hover:opacity-70" style={{ color: MUTED_FG }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M9 3L4 7l5 4" /></svg>
          Geri
        </button>
        <h2 className="font-display text-xl font-medium mb-6" style={{ color: FG, fontFamily: "Fraunces, Georgia, serif" }}>
          {editing === "new" ? "Yeni Ürün Ekle" : "Ürünü Düzenle"}
        </h2>
        <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: "3px", padding: "24px" }}>
          <ProductForm initial={editing === "new" ? undefined : editing} onSave={handleSave} onCancel={() => setEditing(null)} />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-medium" style={{ color: FG, fontFamily: "Fraunces, Georgia, serif" }}>Ürünler</h1>
        <button
          onClick={() => setEditing("new")}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium hover:opacity-90"
          style={{ background: GOLD, color: DARK, borderRadius: "3px" }}
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6.5 2v9M2 6.5h9" /></svg>
          Yeni Ürün
        </button>
      </div>
      <div className="mb-4 relative max-w-xs">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="13" height="13" viewBox="0 0 13 13" fill="none" stroke={MUTED_FG} strokeWidth="1.3">
          <circle cx="5.5" cy="5.5" r="4" /><path d="M9 9l3 3" />
        </svg>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Kumaş ara..." className="w-full pl-8 pr-3 py-2 text-sm outline-none" style={{ background: MUTED, border: `1px solid ${BORDER}`, borderRadius: "3px", color: FG }} />
      </div>
      <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: "3px", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: `1px solid ${BORDER}`, background: MUTED }}>
              {["Görsel", "Ürün", "Kod", "TİP", "Görüntülenme", "İşlem"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium tracking-wide uppercase whitespace-nowrap" style={{ color: MUTED_FG }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((f, i) => (
              <tr key={f.id} style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${BORDER}` : "none" }}>
                <td className="px-4 py-3">
                  <img src={f.images[0] || ""} alt={f.name} className="w-12 h-10 object-cover" style={{ borderRadius: "2px" }} />
                </td>
                <td className="px-4 py-3 font-medium" style={{ color: FG }}>{f.name}</td>
                <td className="px-4 py-3" style={{ color: MUTED_FG }}>{f.code}</td>
                <td className="px-4 py-3" style={{ color: MUTED_FG }}>{f.type}</td>
                <td className="px-4 py-3" style={{ color: FG }}>{f.viewCount || 0}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => setEditing(f)} className="text-xs px-2.5 py-1 hover:opacity-70" style={{ border: `1px solid ${BORDER}`, color: FG, borderRadius: "3px" }}>Düzenle</button>
                    <button onClick={() => handleDelete(f.id)} className="text-xs px-2.5 py-1 hover:opacity-70" style={{ border: "1px solid #E0555533", color: "#E05555", borderRadius: "3px" }}>Sil</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
                </table>
        </div>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm" style={{ color: MUTED_FG }}>Kayıtlı ürün bulunamadı.</div>
        )}
      </div>
    </div>
  );
}

// ─── Stock ────────────────────────────────────────────
function StockTab() {
  const [stock, setStock] = useState<StockItem[]>([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<{
    costPrice: string;
    wholesalePrice: string;
    retailPrice: string;
    currency: string;
    stock: string;
    stockRolls: string;
    minOrder: string;
  }>({ costPrice: "", wholesalePrice: "", retailPrice: "", currency: "USD", stock: "", stockRolls: "", minOrder: "" });

  async function reload() {
    const data = await getStock();
    setStock(data);
  }

  useEffect(() => { reload(); }, []);

  const filtered = stock.filter((s) => {
    const q = search.toLowerCase();
    return !q || s.fabricCode.toLowerCase().includes(q) || s.fabricName.toLowerCase().includes(q);
  });

  function startEdit(s: StockItem) {
    setEditingId(s.fabricId);
    setEditForm({
      costPrice: String(s.costPrice ?? 0),
      wholesalePrice: String(s.wholesalePrice ?? 0),
      retailPrice: String(s.retailPrice ?? 0),
      currency: s.currency,
      stock: String(s.stock),
      stockRolls: String(s.stockRolls ?? 0),
      minOrder: String(s.minOrder),
    });
  }

  async function saveEdit(fabricId: number) {
    await updateStock(fabricId, {
      costPrice: parseFloat(editForm.costPrice) || 0,
      wholesalePrice: parseFloat(editForm.wholesalePrice) || 0,
      retailPrice: parseFloat(editForm.retailPrice) || 0,
      currency: editForm.currency,
      stock: parseInt(editForm.stock) || 0,
      stockRolls: parseInt(editForm.stockRolls) || 0,
      minOrder: parseInt(editForm.minOrder) || 1,
    });
    await reload();
    setEditingId(null);
  }

  const iStyle = {
    background: MUTED,
    border: `1px solid ${BORDER}`,
    borderRadius: "3px",
    color: FG,
    width: "80px",
    padding: "4px 8px",
    fontSize: "13px",
    outline: "none",
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-medium" style={{ color: FG, fontFamily: "Fraunces, Georgia, serif" }}>Stok Paneli</h1>
      </div>
      <div className="mb-4 relative max-w-xs">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="13" height="13" viewBox="0 0 13 13" fill="none" stroke={MUTED_FG} strokeWidth="1.3">
          <circle cx="5.5" cy="5.5" r="4" /><path d="M9 9l3 3" />
        </svg>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Kumaş kodu veya adı..." className="w-full pl-8 pr-3 py-2 text-sm outline-none" style={{ background: MUTED, border: `1px solid ${BORDER}`, borderRadius: "3px", color: FG }} />
      </div>
      <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: "3px", overflow: "auto" }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: `1px solid ${BORDER}`, background: MUTED }}>
              {["Kumaş Kodu", "Kumaş Adı", "GELİŞ FİYATI", "TOPTAN FİYATI", "PERAKENDE FİYATI", "PARA BİRİMİ", "Stok (metre)", "Stok (top)", "MİN. SİPARİŞ", "GÜNCELLEME", "İŞLEM"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium tracking-wide uppercase whitespace-nowrap" style={{ color: MUTED_FG }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => {
              const isEditing = editingId === s.fabricId;
              const lowStock = s.stock < s.minOrder * 2;
              return (
                <tr key={s.fabricId} style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${BORDER}` : "none" }}>
                  <td className="px-4 py-3 font-medium" style={{ color: GOLD }}>{s.fabricCode}</td>
                  <td className="px-4 py-3" style={{ color: FG }}>{s.fabricName}</td>
                  <td className="px-4 py-3">
                    {isEditing ? <input value={editForm.costPrice} onChange={(e) => setEditForm((p) => ({ ...p, costPrice: e.target.value }))} style={iStyle} /> : <span style={{ color: FG }}>{(s.costPrice ?? 0).toFixed(2)}</span>}
                  </td>
                  <td className="px-4 py-3">
                    {isEditing ? <input value={editForm.wholesalePrice} onChange={(e) => setEditForm((p) => ({ ...p, wholesalePrice: e.target.value }))} style={iStyle} /> : <span style={{ color: FG }}>{(s.wholesalePrice ?? 0).toFixed(2)}</span>}
                  </td>
                  <td className="px-4 py-3">
                    {isEditing ? <input value={editForm.retailPrice} onChange={(e) => setEditForm((p) => ({ ...p, retailPrice: e.target.value }))} style={iStyle} /> : <span style={{ color: FG }}>{(s.retailPrice ?? 0).toFixed(2)}</span>}
                  </td>
                  <td className="px-4 py-3">
                    {isEditing ? (
                      <select value={editForm.currency} onChange={(e) => setEditForm((p) => ({ ...p, currency: e.target.value }))} style={{ ...iStyle, width: "70px" }}>
                        {["USD", "EUR", "TRY"].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    ) : <span style={{ color: MUTED_FG }}>{s.currency}</span>}
                  </td>
                  <td className="px-4 py-3">
                    {isEditing ? <input value={editForm.stock} onChange={(e) => setEditForm((p) => ({ ...p, stock: e.target.value }))} style={iStyle} /> : (
                      <span style={{ color: lowStock ? "#E05555" : FG, fontWeight: lowStock ? 600 : 400 }}>
                        {s.stock} m {lowStock && "⚠️"}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {isEditing ? <input value={editForm.stockRolls} onChange={(e) => setEditForm((p) => ({ ...p, stockRolls: e.target.value }))} style={iStyle} /> : <span style={{ color: FG }}>{s.stockRolls ?? 0} top</span>}
                  </td>
                  <td className="px-4 py-3">
                    {isEditing ? <input value={editForm.minOrder} onChange={(e) => setEditForm((p) => ({ ...p, minOrder: e.target.value }))} style={iStyle} /> : <span style={{ color: MUTED_FG }}>{s.minOrder} m</span>}
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: MUTED_FG }}>
                    {new Date(s.updatedAt).toLocaleDateString("tr-TR")}
                  </td>
                  <td className="px-4 py-3">
                    {isEditing ? (
                      <div className="flex gap-1">
                        <button onClick={() => saveEdit(s.fabricId)} className="text-xs px-2.5 py-1 hover:opacity-80" style={{ background: GOLD, color: DARK, borderRadius: "3px" }}>Kaydet</button>
                        <button onClick={() => setEditingId(null)} className="text-xs px-2.5 py-1 hover:opacity-70" style={{ border: `1px solid ${BORDER}`, color: FG, borderRadius: "3px" }}>İptal</button>
                      </div>
                    ) : (
                      <button onClick={() => startEdit(s)} className="text-xs px-2.5 py-1 hover:opacity-70" style={{ border: `1px solid ${BORDER}`, color: FG, borderRadius: "3px" }}>Düzenle</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Messages ─────────────────────────────────────────
function MessagesTab() {
  const [msgs, setMsgs] = useState<QuoteMessage[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  async function reload() {
    const data = await getMessages();
    setMsgs(data);
  }

  useEffect(() => { reload(); }, []);

  const filtered = filter === "unread" ? msgs.filter((m) => !m.read) : msgs;

  async function handleRead(id: string) {
    await markMessageRead(id);
    await reload();
  }

  async function handleDelete(id: string) {
    if (!confirm("Bu mesajı silmek istiyor musunuz?")) return;
    await deleteMessage(id);
    await reload();
  }

  return (
    <div className="p-8">
      <div className="flex items-center gap-4 mb-6">
        <h1 className="font-display text-2xl font-medium" style={{ color: FG, fontFamily: "Fraunces, Georgia, serif" }}>Mesajlar</h1>
        <span className="text-sm px-2 py-0.5" style={{ background: MUTED, color: MUTED_FG, borderRadius: "3px" }}>
          {msgs.filter((m) => !m.read).length} okunmadı
        </span>
      </div>
      <div className="flex gap-2 mb-4">
        {(["all", "unread"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-3 py-1.5 text-xs font-medium"
            style={{
              background: filter === f ? GOLD : "transparent",
              color: filter === f ? DARK : MUTED_FG,
              border: `1px solid ${filter === f ? GOLD : BORDER}`,
              borderRadius: "3px",
            }}
          >
            {f === "all" ? "Tümü" : "Okunmayanlar"}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="py-16 text-center text-sm" style={{ color: MUTED_FG }}>Mesaj bulunamadı.</div>
        )}
        {filtered.map((m) => (
          <div
            key={m.id}
            style={{
              background: CARD_BG,
              border: `1px solid ${m.read ? BORDER : GOLD + "55"}`,
              borderRadius: "3px",
              overflow: "hidden",
            }}
          >
            <div className="flex items-center gap-3 px-5 py-3">
              {!m.read && <span className="w-2 h-2 rounded-full shrink-0" style={{ background: GOLD }} />}
              {m.read && <span className="w-2 h-2 shrink-0" />}
              <div className="flex-1 min-w-0 grid grid-cols-4 gap-4">
                <div>
                  <div className="text-xs" style={{ color: MUTED_FG }}>İsim</div>
                  <div className="text-sm font-medium truncate" style={{ color: FG }}>{m.firstName} {m.lastName}</div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: MUTED_FG }}>Firma</div>
                  <div className="text-sm truncate" style={{ color: FG }}>{m.company}</div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: MUTED_FG }}>Kumaş</div>
                  <div className="text-sm truncate" style={{ color: FG }}>{m.fabric}</div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: MUTED_FG }}>Tarih</div>
                  <div className="text-sm" style={{ color: FG }}>{new Date(m.timestamp).toLocaleDateString("tr-TR")}</div>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => setExpanded(expanded === m.id ? null : m.id)} className="text-xs px-2.5 py-1 hover:opacity-70" style={{ border: `1px solid ${BORDER}`, color: FG, borderRadius: "3px" }}>
                  {expanded === m.id ? "Kapat" : "Detay"}
                </button>
                {!m.read && (
                  <button onClick={() => handleRead(m.id)} className="text-xs px-2.5 py-1 hover:opacity-70" style={{ border: `1px solid ${BORDER}`, color: GOLD, borderRadius: "3px" }}>Okundu</button>
                )}
                <button onClick={() => handleDelete(m.id)} className="text-xs px-2.5 py-1 hover:opacity-70" style={{ border: "1px solid #E0555533", color: "#E05555", borderRadius: "3px" }}>Sil</button>
              </div>
            </div>
            {expanded === m.id && (
              <div className="px-5 pb-4 pt-0 border-t space-y-2" style={{ borderColor: BORDER }}>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                  {[["E-posta", m.email], ["Telefon", m.phone], ["Miktar", m.quantity || "—"], ["Tür", m.type === "bulk" ? "Toplu" : "Tekil"]].map(([l, v]) => (
                    <div key={l}>
                      <div className="text-xs mb-0.5" style={{ color: MUTED_FG }}>{l}</div>
                      <div className="text-sm" style={{ color: FG }}>{v}</div>
                    </div>
                  ))}
                </div>
                {m.fabrics && m.fabrics.length > 0 && (
                  <div>
                    <div className="text-xs mb-1" style={{ color: MUTED_FG }}>Seçilen Kumaşlar</div>
                    <div className="flex flex-wrap gap-1">
                      {m.fabrics.map((f) => <span key={f} className="text-xs px-2 py-0.5" style={{ background: MUTED, color: FG, borderRadius: "3px" }}>{f}</span>)}
                    </div>
                  </div>
                )}
                {m.message && (
                  <div>
                    <div className="text-xs mb-1" style={{ color: MUTED_FG }}>Mesaj</div>
                    <p className="text-sm leading-relaxed" style={{ color: FG }}>{m.message}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Dashboard Root ───────────────────────────────────
export default function AdminDashboard({ onExit }: { onExit: () => void }) {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem("cofem-admin-auth") === "1");
  const [tab, setTab] = useState<AdminTab>("overview");
  const [unreadCount, setUnreadCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  async function checkUnread() {
    const msgs = await getMessages();
    setUnreadCount(msgs.filter((m) => !m.read).length);
  }

  useEffect(() => {
    checkUnread();
    const interval = setInterval(checkUnread, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!authed) {
    return (
      <AdminLogin
        onLogin={() => {
          sessionStorage.setItem("cofem-admin-auth", "1");
          setAuthed(true);
        }}
        onExit={onExit}
      />
    );
  }

  function logout() {
    sessionStorage.removeItem("cofem-admin-auth");
    sessionStorage.removeItem("cofem-admin-token");
    setAuthed(false);
    onExit();
  }

  return (
    <div className="flex min-h-screen" style={{ background: "var(--background)" }}>
      <Sidebar
        tab={tab}
        onTab={setTab}
        unread={unreadCount}
        onExit={logout}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex-1 overflow-auto min-w-0">
        <div
          className="md:hidden flex items-center gap-3 px-4 py-3 sticky top-0 z-30"
          style={{ background: DARK, borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <button onClick={() => setSidebarOpen(true)} style={{ color: GOLD }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 6h16M3 11h16M3 16h16" /></svg>
          </button>
          <span className="font-display text-base font-semibold" style={{ color: GOLD, fontFamily: "Fraunces, Georgia, serif" }}>COFEM</span>
        </div>
        {tab === "overview" && <OverviewTab onTab={setTab} />}
        {tab === "products" && <ProductsTab />}
        {tab === "stock" && <StockTab />}
        {tab === "messages" && <MessagesTab />}
      </div>
    </div>
  );
}
