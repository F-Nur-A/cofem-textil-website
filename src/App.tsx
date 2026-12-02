import { useState, useEffect, useMemo } from "react";
import type { Fabric } from "./types";
import { getFabrics, incrementViewCount, addMessage } from "./storage";
import { ImageGallery } from "./components/ImageGallery";
import AdminDashboard from "./AdminDashboard";
import { LanguageSelector } from "./components/LanguageSelector";
import { PrivacyModal } from "./components/PrivacyModal";
import { CookieBanner } from "./components/CookieBanner";
import { Camera, X, Sparkles, Loader2 } from "lucide-react";
import { AiShowcaseModal } from "./components/AiShowcaseModal";

// ─── Config ───────────────────────────────────────────
const QUOTE_EMAIL = "cofemtexworld@gmail.com";

type Page = "home" | "catalog" | "fabric" | "about" | "contact" | "admin";

// ─── Helpers ──────────────────────────────────────────
function GoldDivider() {
  return (
    <div className="flex items-center gap-3 my-6">
      <div className="flex-1 h-px" style={{ background: "linear-gradient(to right, transparent, #C4A24A)" }} />
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
        <path d="M8 0L9.5 6.5L16 8L9.5 9.5L8 16L6.5 9.5L0 8L6.5 6.5L8 0Z" fill="#C4A24A" />
      </svg>
      <div className="flex-1 h-px" style={{ background: "linear-gradient(to left, transparent, #C4A24A)" }} />
    </div>
  );
}

async function sendQuoteNotifications(fields: {
  firstName: string; lastName: string; company: string;
  email: string; phone: string; fabric: string; quantity: string; message: string;
  type: "single" | "bulk"; fabrics?: string[];
}) {
  await addMessage({
    firstName: fields.firstName, lastName: fields.lastName,
    company: fields.company, email: fields.email, phone: fields.phone,
    fabric: fields.fabric || "Toplu Teklif",
    quantity: fields.quantity, message: fields.message,
    type: fields.type, fabrics: fields.fabrics,
  });
}

// ─── Quote Modal ──────────────────────────────────────
interface QuoteForm {
  firstName: string; lastName: string; company: string;
  email: string; phone: string; fabric: string; quantity: string; message: string;
}

function QuoteModal({ fabric: initFabric, fabrics, onClose, onOpenPrivacy }: { fabric: string; fabrics: Fabric[]; onClose: () => void; onOpenPrivacy: () => void }) {
  const [form, setForm] = useState<QuoteForm>({
    firstName: "", lastName: "", company: "", email: "", phone: "",
    fabric: initFabric, quantity: "", message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  function change(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await sendQuoteNotifications({ ...form, type: "single" });
    setSubmitted(true);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(26,19,10,0.72)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto" style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
        <div className="h-2" style={{ background: "linear-gradient(to right, #7A9270, #C4A24A, #9E6E80, #7EB0C0)" }} />
        <div className="p-8">
          <button onClick={onClose} className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center text-[var(--muted-foreground)] hover:opacity-70 transition-opacity" aria-label="Kapat">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 3l12 12M15 3L3 15" /></svg>
          </button>
          {submitted ? (
            <div className="py-8 text-center">
              <svg className="mx-auto mb-4" width="48" height="48" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="24" fill="#C4A24A" fillOpacity="0.12" />
                <path d="M14 24l8 8 12-14" stroke="#C4A24A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h2 className="font-display text-2xl font-medium mb-2" style={{ color: "var(--foreground)" }}>Talebiniz Alındı</h2>
              <p className="text-sm mb-1" style={{ color: "var(--muted-foreground)" }}>Bildiriminiz yetkililere iletildi.</p>
              <p className="text-sm mb-6" style={{ color: "var(--muted-foreground)" }}>En kısa sürede sizinle iletişime geçeceğiz.</p>
              <button onClick={onClose} className="px-6 py-2.5 text-sm font-medium hover:opacity-90" style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderRadius: "var(--radius)" }}>Kapat</button>
            </div>
          ) : (
            <>
              <p className="text-xs tracking-widest uppercase mb-1" style={{ color: "var(--primary)" }}>COFEM Tex World</p>
              <h2 className="font-display text-3xl font-medium mb-1" style={{ color: "var(--foreground)" }}>Teklif Talep Formu</h2>
              <GoldDivider />
              <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {[["firstName", "Ad", "Adınız"], ["lastName", "Soyad", "Soyadınız"]].map(([n, l, p]) => (
                    <div key={n}>
                      <label className="block text-xs tracking-wide uppercase mb-1.5" style={{ color: "var(--muted-foreground)" }}>{l} <span style={{ color: "var(--accent)" }}>*</span></label>
                      <input name={n} value={(form as unknown as Record<string, string>)[n]} onChange={change} required placeholder={p} className="w-full px-3 py-2.5 text-sm outline-none" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }} />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-xs tracking-wide uppercase mb-1.5" style={{ color: "var(--muted-foreground)" }}>Firma Adı <span style={{ color: "var(--accent)" }}>*</span></label>
                  <input name="company" value={form.company} onChange={change} required className="w-full px-3 py-2.5 text-sm outline-none" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[["email", "E-posta", "email", "ornek@firma.com"], ["phone", "Telefon", "tel", "+90 5xx xxx xx xx"]].map(([n, l, t, p]) => (
                    <div key={n}>
                      <label className="block text-xs tracking-wide uppercase mb-1.5" style={{ color: "var(--muted-foreground)" }}>{l} <span style={{ color: "var(--accent)" }}>*</span></label>
                      <input name={n} type={t} value={(form as unknown as Record<string, string>)[n]} onChange={change} required placeholder={p} className="w-full px-3 py-2.5 text-sm outline-none" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }} />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-xs tracking-wide uppercase mb-1.5" style={{ color: "var(--muted-foreground)" }}>Kumaş <span style={{ color: "var(--accent)" }}>*</span></label>
                  <select name="fabric" value={form.fabric} onChange={change} required className="w-full px-3 py-2.5 text-sm outline-none cursor-pointer" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: form.fabric ? "var(--foreground)" : "var(--muted-foreground)" }}>
                    <option value="" disabled>Kumaş seçiniz</option>
                    {fabrics.map((f) => <option key={f.id} value={f.name}>{f.name} — {f.code}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs tracking-wide uppercase mb-1.5" style={{ color: "var(--muted-foreground)" }}>Talep Edilen Miktar (m)</label>
                  <input name="quantity" value={form.quantity} onChange={change} placeholder="Örn: 500 m" className="w-full px-3 py-2.5 text-sm outline-none" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }} />
                </div>
                <div>
                  <label className="block text-xs tracking-wide uppercase mb-1.5" style={{ color: "var(--muted-foreground)" }}>Mesaj</label>
                  <textarea name="message" value={form.message} onChange={change} rows={4} className="w-full px-3 py-2.5 text-sm outline-none resize-none" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }} placeholder="Özel renk, minimum sipariş miktarı veya diğer taleplerinizi belirtebilirsiniz..." />
                </div>

                <div className="flex items-start gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="kvkkConsent"
                    required
                    className="mt-1 h-4 w-4 rounded border-stone-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                  <label htmlFor="kvkkConsent" className="text-[11px] sm:text-xs text-stone-600">
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="text-amber-700 underline font-medium hover:text-amber-800"
                    >
                      KVKK &amp; Gizlilik Şartları
                    </button>
                    'nı okudum, iletişim bilgilerimin teklif sürecinde işlenmesini onaylıyorum.
                  </label>
                </div>
                <button type="submit" className="w-full py-3 font-medium tracking-wide text-sm hover:opacity-90 transition-opacity" style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderRadius: "var(--radius)" }}>
                  Teklif Talebini Gönder
                </button>
                <p className="text-xs text-center" style={{ color: "var(--muted-foreground)" }}>
                  <span style={{ color: "var(--accent)" }}>*</span> zorunlu alanlar
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Cart Drawer ──────────────────────────────────────
interface BulkForm { firstName: string; lastName: string; company: string; email: string; phone: string; message: string; }
const emptyBulk: BulkForm = { firstName: "", lastName: "", company: "", email: "", phone: "", message: "" };

function CartDrawer({ cartIds, fabrics, onRemove, onClear, onClose, onOpenPrivacy }: { cartIds: number[]; fabrics: Fabric[]; onRemove: (id: number) => void; onClear: () => void; onClose: () => void; onOpenPrivacy: () => void }) {
  const cartFabrics = fabrics.filter((f) => cartIds.includes(f.id));
  const [form, setForm] = useState<BulkForm>(emptyBulk);
  const [submitted, setSubmitted] = useState(false);

  function change(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await sendQuoteNotifications({
      ...form, fabric: "Toplu Teklif", quantity: "",
      type: "bulk", fabrics: cartFabrics.map((f) => f.name),
    });
    setSubmitted(true);
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 cursor-pointer" style={{ background: "rgba(26,19,10,0.55)", backdropFilter: "blur(3px)" }} onClick={onClose} />
      <div className="w-full max-w-md flex flex-col overflow-hidden" style={{ background: "var(--card)", borderLeft: "1px solid var(--border)", maxHeight: "100dvh" }}>
        <div className="h-1.5 shrink-0" style={{ background: "linear-gradient(to right, #7A9270, #C4A24A, #9E6E80)" }} />
        <div className="flex items-center justify-between px-6 py-4 shrink-0" style={{ borderBottom: "1px solid var(--border)" }}>
          <div>
            <div className="text-xs tracking-widest uppercase mb-0.5" style={{ color: "var(--primary)" }}>Hızlı Teklif</div>
            <div className="font-display text-lg font-medium" style={{ color: "var(--foreground)" }}>
              Numune Listesi
              <span className="ml-2 inline-flex items-center justify-center w-5 h-5 text-xs font-bold" style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderRadius: "50%" }}>{cartIds.length}</span>
            </div>
          </div>
          <button onClick={onClose} style={{ color: "var(--muted-foreground)" }} aria-label="Kapat">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 3l12 12M15 3L3 15" /></svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {submitted ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <svg className="mb-4" width="52" height="52" viewBox="0 0 52 52" fill="none">
                <circle cx="26" cy="26" r="26" fill="#C4A24A" fillOpacity="0.12" />
                <path d="M16 26l8 8 12-14" stroke="#C4A24A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h2 className="font-display text-xl font-medium mb-2" style={{ color: "var(--foreground)" }}>Talebiniz Alındı</h2>
              <p className="text-sm mb-6" style={{ color: "var(--muted-foreground)" }}>Talebiniz başarıyla kaydedildi.</p>
              <button onClick={() => { onClear(); onClose(); }} className="px-6 py-2.5 text-sm font-medium hover:opacity-80" style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderRadius: "var(--radius)" }}>Listeyi Temizle & Kapat</button>
            </div>
          ) : (
            <>
              <div>
                <div className="text-xs tracking-widest uppercase mb-3" style={{ color: "var(--muted-foreground)" }}>Seçilen Kumaşlar</div>
                {cartFabrics.length === 0 ? (
                  <p className="text-sm py-4 text-center" style={{ color: "var(--muted-foreground)" }}>Henüz kumaş eklenmedi.</p>
                ) : (
                  <div className="space-y-2">
                    {cartFabrics.map((f) => (
                      <div key={f.id} className="flex items-center gap-3 p-3" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                        <img src={f.images[0] || ""} alt={f.name} className="w-12 h-12 object-cover shrink-0" style={{ borderRadius: "2px" }} />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate" style={{ color: "var(--foreground)" }}>{f.name}</div>
                          <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>{f.code} · {f.type}</div>
                        </div>
                        <button onClick={() => onRemove(f.id)} className="shrink-0 p-1 hover:opacity-60" style={{ color: "var(--muted-foreground)" }} aria-label="Çıkar">
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 2l10 10M12 2L2 12" /></svg>
                        </button>
                      </div>
                    ))}
                    <button onClick={onClear} className="text-xs hover:opacity-70 pt-1 text-red-600 transition-opacity">Listeyi temizle</button>
                  </div>
                )}
              </div>
              {cartFabrics.length > 0 && (
                <>
                  <div className="h-px" style={{ background: "var(--border)" }} />
                  <form onSubmit={submit} className="space-y-3">
                    <div className="text-xs tracking-widest uppercase mb-1" style={{ color: "var(--muted-foreground)" }}>İletişim Bilgileri</div>
                    <div className="grid grid-cols-2 gap-3">
                      {[["firstName", "Ad", "Adınız"], ["lastName", "Soyad", "Soyadınız"]].map(([n, l, p]) => (
                        <div key={n}>
                          <label className="block text-xs tracking-wide uppercase mb-1" style={{ color: "var(--muted-foreground)" }}>{l} <span style={{ color: "var(--accent)" }}>*</span></label>
                          <input name={n} value={(form as unknown as Record<string, string>)[n]} onChange={change} required placeholder={p} className="w-full px-3 py-2 text-sm outline-none" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }} />
                        </div>
                      ))}
                    </div>
                    {[["company", "Firma Adı", "Firma adınız"], ["email", "E-posta", "ornek@firma.com"], ["phone", "Telefon", "+90 5xx xxx xx xx"]].map(([n, l, p]) => (
                      <div key={n}>
                        <label className="block text-xs tracking-wide uppercase mb-1" style={{ color: "var(--muted-foreground)" }}>{l} <span style={{ color: "var(--accent)" }}>*</span></label>
                        <input name={n} type={n === "email" ? "email" : n === "phone" ? "tel" : "text"} value={(form as unknown as Record<string, string>)[n]} onChange={change} required placeholder={p} className="w-full px-3 py-2 text-sm outline-none" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }} />
                      </div>
                    ))}
                    <div>
                      <label className="block text-xs tracking-wide uppercase mb-1" style={{ color: "var(--muted-foreground)" }}>Mesaj</label>
                      <textarea name="message" value={form.message} onChange={change} rows={3} className="w-full px-3 py-2 text-sm outline-none resize-none" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }} />
                    </div>
                    
                    <div className="flex items-start gap-2 pt-2">
                      <input
                        type="checkbox"
                        id="kvkkConsentBulk"
                        required
                        className="mt-1 h-4 w-4 rounded border-stone-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                      />
                      <label htmlFor="kvkkConsentBulk" className="text-[11px] sm:text-xs text-stone-600">
                        <button
                          type="button"
                          onClick={onOpenPrivacy}
                          className="text-amber-700 underline font-medium hover:text-amber-800"
                        >
                          KVKK &amp; Gizlilik Şartları
                        </button>
                        'nı okudum, iletişim bilgilerimin teklif sürecinde işlenmesini onaylıyorum.
                      </label>
                    </div>

                    <button type="submit" className="w-full py-3 text-sm font-medium hover:opacity-90 transition-opacity" style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderRadius: "var(--radius)" }}>
                      {cartFabrics.length} Kumaş için Toplu Teklif Gönder
                    </button>
                  </form>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Header ───────────────────────────────────────────
function Header({
  currentPage,
  onNavigate,
  fabrics,
  onSelectCategory,
  activeCategory,
}: {
  currentPage: Page;
  onNavigate: (p: Page) => void;
  fabrics: Fabric[];
  onSelectCategory: (type: string | null) => void;
  activeCategory: string | null;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSubMenu, setMobileSubMenu] = useState<string | null>(null);
  const [desktopDropdownOpen, setDesktopDropdownOpen] = useState(false);

  const dynamicCategories = useMemo(() => {
    const counts: Record<string, number> = {};
    fabrics.forEach((f) => {
      const t = f.type?.trim();
      if (t) counts[t] = (counts[t] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [fabrics]);

  const handleCategoryClick = (categoryName: string | null) => {
    onSelectCategory(categoryName);
    onNavigate("catalog");
    setMenuOpen(false);
    setMobileSubMenu(null);
    setDesktopDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[rgba(244,239,230,0.95)] backdrop-blur-md border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <button onClick={() => onNavigate("home")} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <img src="/logo.jpg" alt="COFEM Logo" className="h-10 w-auto object-contain shrink-0 mix-blend-multiply" />
          <div className="text-left">
            <div className="font-display font-semibold leading-none text-[25px] italic text-[var(--primary)]" style={{ letterSpacing: "0.04em" }}>
              COFEM
            </div>
            <div className="text-xs leading-none mt-0.5 text-[var(--muted-foreground)] tracking-widest">
              TEX WORLD · DIŞ TİCARET
            </div>
          </div>
        </button>

        {/* Masaüstü Navigasyon */}
        <div className="hidden md:flex items-center gap-8">
          <nav className="flex items-center gap-6">
            <button
              onClick={() => onNavigate("home")}
              className={`py-2 text-sm font-medium transition-colors relative ${currentPage === "home" ? "text-[var(--primary)]" : "text-[var(--foreground)]"}`}
            >
              ANA SAYFA
              {currentPage === "home" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary)]" />}
            </button>

            {/* AÇILIR KUMAŞ KATALOĞU (Dropdown) */}
            <div
              className="relative"
              onMouseEnter={() => setDesktopDropdownOpen(true)}
              onMouseLeave={() => setDesktopDropdownOpen(false)}
            >
              <button
                onClick={() => handleCategoryClick(null)}
                className={`py-2 text-sm font-medium flex items-center gap-1.5 transition-colors relative ${currentPage === "catalog" ? "text-[var(--primary)]" : "text-[var(--foreground)]"}`}
              >
                KUMAŞ KATALOĞU
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${desktopDropdownOpen ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
                {currentPage === "catalog" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary)]" />}
              </button>

              {/* Masaüstü Açılır Pencere */}
              {desktopDropdownOpen && (
                <div className="absolute top-full left-0 w-64 bg-white shadow-2xl border border-stone-200 rounded-b-lg py-2 z-50 animate-in fade-in duration-150">
                  <button
                    onClick={() => handleCategoryClick(null)}
                    className={`w-full text-left px-5 py-3 text-xs font-bold uppercase tracking-wider border-b border-stone-100 flex justify-between items-center transition-colors ${
                      activeCategory === null
                        ? "bg-[#FDF9F0] text-[#C4A24A]"
                        : "text-stone-800 hover:bg-stone-50"
                    }`}
                  >
                    <span>Tüm Kumaşlar</span>
                    <span className="text-[11px] font-normal text-stone-500">({fabrics.length})</span>
                  </button>

                  <div className="max-h-72 overflow-y-auto py-1">
                    {dynamicCategories.map((cat) => {
                      const isSelected = activeCategory?.toLowerCase() === cat.name.toLowerCase();
                      return (
                        <button
                          key={cat.name}
                          onClick={() => handleCategoryClick(cat.name)}
                          className={`w-full text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-wide transition-colors flex justify-between items-center ${
                            isSelected
                              ? "bg-[#F4ECE1] text-[#1A130A] border-l-4 border-[#C4A24A]"
                              : "text-stone-700 hover:bg-stone-50 hover:text-black"
                          }`}
                        >
                          <span>{cat.name}</span>
                          <span className="text-[11px] font-normal text-stone-500">({cat.count})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => onNavigate("about")}
              className={`py-2 text-sm font-medium transition-colors relative ${currentPage === "about" ? "text-[var(--primary)]" : "text-[var(--foreground)]"}`}
            >
              HAKKIMIZDA
              {currentPage === "about" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary)]" />}
            </button>

            <button
              onClick={() => onNavigate("contact")}
              className={`py-2 text-sm font-medium transition-colors relative ${currentPage === "contact" ? "text-[var(--primary)]" : "text-[var(--foreground)]"}`}
            >
              İLETİŞİM
              {currentPage === "contact" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary)]" />}
            </button>
          </nav>

          <div className="pl-4 border-l border-[var(--border)]">
            <LanguageSelector />
          </div>
        </div>

        {/* Mobil Butonlar */}
        <div className="flex items-center gap-2 md:hidden">
          <LanguageSelector />
          <button
            className="p-2 text-[var(--foreground)]"
            onClick={() => {
              setMenuOpen(!menuOpen);
              setMobileSubMenu(null);
            }}
            aria-label="Menü"
          >
            <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
              {menuOpen ? <path d="M3 3l14 14M17 3L3 17" /> : <path d="M3 5h14M3 10h14M3 15h14" />}
            </svg>
          </button>
        </div>
      </div>

      {/* MOBİL ÇEKMECE MENÜ */}
      {menuOpen && (
        <div 
          className="fixed left-0 right-0 bottom-0 top-16 z-[999] flex flex-col md:hidden overflow-y-auto"
          style={{ 
            backgroundColor: "#FFFFFF", 
            borderTop: "1px solid var(--border)",
            height: "calc(100dvh - 64px)"
          }}
        >
          {!mobileSubMenu ? (
            <div className="p-4 space-y-2.5">
              <button
                type="button"
                onClick={() => { onNavigate("home"); setMenuOpen(false); }}
                className="w-full text-left p-4 rounded-lg font-bold uppercase text-sm transition-colors flex items-center justify-between"
                style={{ backgroundColor: "#F7F5F0", color: "#1A130A" }}
              >
                <span>ANA SAYFA</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileSubMenu("katalog")}
                className="w-full text-left p-4 rounded-lg font-bold uppercase text-sm transition-colors flex items-center justify-between"
                style={{ backgroundColor: "#F7F5F0", color: "#1A130A" }}
              >
                <span>KUMAŞ KATALOĞU</span>
                <span className="text-xl font-bold leading-none text-[#C4A24A]">›</span>
              </button>

              <button
                type="button"
                onClick={() => { onNavigate("about"); setMenuOpen(false); }}
                className="w-full text-left p-4 rounded-lg font-bold uppercase text-sm transition-colors flex items-center justify-between"
                style={{ backgroundColor: "#F7F5F0", color: "#1A130A" }}
              >
                <span>HAKKIMIZDA</span>
              </button>

              <button
                type="button"
                onClick={() => { onNavigate("contact"); setMenuOpen(false); }}
                className="w-full text-left p-4 rounded-lg font-bold uppercase text-sm transition-colors flex items-center justify-between"
                style={{ backgroundColor: "#F7F5F0", color: "#1A130A" }}
              >
                <span>İLETİŞİM</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col h-full" style={{ backgroundColor: "#FFFFFF" }}>
              <div 
                className="flex items-center justify-between p-4 border-b"
                style={{ borderColor: "var(--border)", backgroundColor: "#FFFFFF" }}
              >
                <button
                  type="button"
                  onClick={() => setMobileSubMenu(null)}
                  className="flex items-center gap-2 text-sm font-bold uppercase"
                  style={{ color: "#1A130A" }}
                >
                  <span className="text-xl font-bold text-[#C4A24A]">‹</span> 
                  <span>KUMAŞ TÜRLERİ</span>
                </button>
                <button 
                  type="button"
                  onClick={() => { setMenuOpen(false); setMobileSubMenu(null); }} 
                  className="p-2 text-base font-bold"
                  style={{ color: "#1A130A" }}
                  aria-label="Kapat"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 space-y-1.5 overflow-y-auto flex-1">
                <button
                  type="button"
                  onClick={() => handleCategoryClick(null)}
                  className="w-full text-left py-3.5 px-3 border-b text-sm font-bold uppercase flex justify-between items-center transition-colors"
                  style={{ 
                    borderColor: "#F0EBE1", 
                    color: activeCategory === null ? "#C4A24A" : "#1A130A",
                    backgroundColor: activeCategory === null ? "#FDF9F0" : "transparent"
                  }}
                >
                  <span>TÜM KUMAŞLAR</span>
                  <span className="text-xs font-normal opacity-60">({fabrics.length})</span>
                </button>

                {dynamicCategories.map((cat) => {
                  const isSelected = activeCategory?.toLowerCase() === cat.name.toLowerCase();
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => handleCategoryClick(cat.name)}
                      className="w-full text-left py-3.5 px-3 border-b text-sm font-semibold uppercase flex justify-between items-center transition-colors"
                      style={{ 
                        borderColor: "#F0EBE1", 
                        color: isSelected ? "#C4A24A" : "#1A130A",
                        backgroundColor: isSelected ? "#FDF9F0" : "transparent"
                      }}
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs font-normal opacity-60">({cat.count})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

// ─── Footer ───────────────────────────────────────────
function Footer({ onNavigate, onQuote }: { onNavigate: (p: Page) => void; onQuote: () => void }) {
  return (
    <footer style={{ background: "#1A130A", color: "#EAE3D6" }}>
      <div className="h-1.5" style={{ background: "linear-gradient(to right, #7A9270, #C4A24A, #9E6E80, #7EB0C0)" }} />
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <div className="font-display text-2xl font-semibold mb-1" style={{ color: "#C4A24A" }}>COFEM</div>
          <div className="text-xs tracking-widest uppercase mb-4" style={{ color: "#7A6E62" }}>Tex World · Dış Ticaret</div>
          <p className="text-sm leading-relaxed mb-6" style={{ color: "#9A8E82" }}>
            Tekstil sektöründe kalite ve güvenilirliğin simgesi. Türkiye'nin önde gelen kumaş ihracatçılarından biri olarak, dünyaya yüksek kaliteli tekstil ürünleri sunmaktayız.
          </p>
          
          <button
            onClick={() => onNavigate("admin")}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 transition-colors"
            style={{
              color: "rgba(244,239,230,0.4)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "var(--radius)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#C4A24A";
              e.currentTarget.style.borderColor = "#C4A24A";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "rgba(244,239,230,0.4)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
            }}
          >
            <span>⚙</span> Yönetim Girişi
          </button>
        </div>

        <div>
          <div className="text-xs tracking-widest uppercase mb-4" style={{ color: "#C4A24A" }}>HIZLI ERİŞİM</div>
          {(["home", "catalog", "about", "contact"] as Page[]).map((p, i) => (
            <button key={p} onClick={() => onNavigate(p)} className="block text-sm mb-2 hover:opacity-80 transition-opacity text-left" style={{ color: "#9A8E82" }}>
              {["Ana Sayfa", "Kumaş Kataloğu", "Hakkımızda", "İletişim"][i]}
            </button>
          ))}
          <button onClick={onQuote} className="block text-sm mt-3 font-medium hover:opacity-80" style={{ color: "#C4A24A" }}>Teklif İste →</button>
        </div>

        <div>
          <div className="text-xs tracking-widest uppercase mb-4" style={{ color: "#C4A24A" }}>İLETİŞİM</div>
          <div className="space-y-2.5 text-sm" style={{ color: "#9A8E82" }}>
            {[
              { icon: <path d="M7 1C4.8 1 3 2.8 3 5c0 3 4 8 4 8s4-5 4-8c0-2.2-1.8-4-4-4z" />, text: "Telsiz mahallesi Dursun Kılıç caddesi No:65, Zeytinburnu, İstanbul, Türkiye" },
              { icon: <><path d="M2 3h10v9H2z" /><path d="M2 3l5 5 5-5" /></>, text: QUOTE_EMAIL },
              { icon: <path d="M2.5 2.5c0 0 1 .5 1.5 2s-.5 2.5-.5 2.5 1.5 3 4.5 4.5c0 0 1-1 2.5-.5s2 1.5 2 1.5-1 2-3 1.5C4 13 1 7.5 1 4.5 1 2.5 2.5 2.5 2.5 2.5z" />, text: "+90 (501) 676 32 02" },
              { icon: <><rect x="1" y="1" width="12" height="12" rx="3" /><circle cx="7" cy="7" r="3" /><circle cx="10.3" cy="3.7" r="0.6" fill="#C4A24A" stroke="none" /></>, text: <a href="https://www.instagram.com/cofemtex/?hl=tr" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">@cofemtex</a> },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <svg className="mt-0.5 shrink-0" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#C4A24A" strokeWidth="1.3">{item.icon}</svg>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", color: "#5A4E42" }}>
        <span>© 2024 COFEM Tex World Dış Ticaret. Tüm hakları saklıdır.</span>
        <span style={{ color: "#7A6E62" }}>İhracat · İthalat · Tekstil</span>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-4 flex justify-center sm:justify-end text-xs" style={{ color: "#5A4E42" }}>
        <a
          href="mailto:fatmanuramucka15@gmail.com"
          className="hover:opacity-80 transition-opacity"
          style={{ color: "#7A6E62" }}
        >
          Web Sitesi Tasarım &amp; Geliştirme: Fatmanur Alihoca — fatmanuramucka15@gmail.com
        </a>
      </div>
    </footer>
  );
}

// ─── Fabric Card ──────────────────────────────────────
function FabricCard({ fabric, onClick, inCart, onToggleCart }: { fabric: Fabric; onClick: () => void; inCart: boolean; onToggleCart: (id: number) => void }) {
  return (
    <div
      className="group cursor-pointer flex flex-col"
      style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden", transition: "box-shadow 0.25s, transform 0.25s" }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 32px rgba(26,19,10,0.12)"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = ""; (e.currentTarget as HTMLDivElement).style.transform = ""; }}
    >
      <div className="relative overflow-hidden" style={{ height: "220px", background: "var(--muted)" }}>
        {fabric.images && fabric.images.length > 0 ? (
          <img src={fabric.images[0]} alt={fabric.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs" style={{ color: "var(--muted-foreground)" }}>Görsel Yok</div>
        )}
        <div className="absolute top-3 left-3 px-2 py-0.5 text-xs font-medium" style={{ background: "rgba(26,19,10,0.72)", color: "#C4A24A", borderRadius: "var(--radius)", letterSpacing: "0.08em" }}>{fabric.code}</div>
        {inCart && (
          <div className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center" style={{ background: "var(--primary)", borderRadius: "50%" }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="#1A130A" strokeWidth="1.8"><path d="M2 5l2 2 4-4" /></svg>
          </div>
        )}
        {fabric.images && fabric.images.length > 1 && (
          <div className="absolute bottom-2 right-2 px-1.5 py-0.5 text-xs" style={{ background: "rgba(26,19,10,0.55)", color: "rgba(244,239,230,0.8)", borderRadius: "2px" }}>+{fabric.images.length - 1}</div>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="text-xs tracking-widest uppercase mb-1" style={{ color: "var(--primary)" }}>{fabric.type}</div>
        <h3 className="font-display text-xl font-medium mb-2 leading-snug" style={{ color: "var(--foreground)" }} onClick={onClick}>{fabric.name}</h3>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mb-4 text-xs" style={{ color: "var(--muted-foreground)" }}>
          <span><span className="font-medium" style={{ color: "var(--foreground)" }}>Ağırlık:</span> {fabric.weight || "—"}</span>
          <span><span className="font-medium" style={{ color: "var(--foreground)" }}>Genişlik:</span> {fabric.width || "—"}</span>
          <span><span className="font-medium" style={{ color: "var(--foreground)" }}>Renk:</span> {fabric.color || "—"}</span>
        </div>
        <div className="mt-auto flex gap-2">
          <button onClick={onClick} className="flex-1 py-2 text-xs font-medium tracking-wide transition-colors" style={{ border: "1px solid var(--border)", color: "var(--foreground)", borderRadius: "var(--radius)" }}>
            Detaylar
          </button>
          <button onClick={() => onToggleCart(fabric.id)} className="flex-1 py-2 text-xs font-medium tracking-wide transition-opacity hover:opacity-85 flex items-center justify-center gap-1" style={{ background: inCart ? "var(--secondary)" : "var(--primary)", color: inCart ? "var(--secondary-foreground)" : "var(--primary-foreground)", borderRadius: "var(--radius)" }}>
            {inCart ? <><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 5l2 2 4-4" /></svg>Listede</> : "Listeye Ekle"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Fabric Detail Page ───────────────────────────────
function FabricDetailPage({
  fabric,
  onQuote,
  inCart,
  onToggleCart,
}: {
  fabric: Fabric;
  onBack: () => void;
  onQuote: (name: string) => void;
  inCart: boolean;
  onToggleCart: (id: number) => void;
}) {
  // Yapay zeka penceresinin açık/kapalı durumu
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <div style={{ background: "var(--foreground)" }}>
        <div className="max-w-5xl mx-auto px-0">
          <ImageGallery images={fabric.images || []} video={fabric.video} fabricName={fabric.name} />
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 pt-8 pb-2">
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-2 text-sm font-medium mb-4 hover:opacity-70 transition-opacity"
          style={{ color: "var(--muted-foreground)" }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 3L5 8l5 5" /></svg>
          Geri Dön
        </button>
        <p className="text-xs tracking-widest uppercase mb-1" style={{ color: "var(--primary)" }}>{fabric.type} · {fabric.code}</p>
        <h1 className="font-display text-4xl font-semibold" style={{ color: "var(--foreground)" }}>{fabric.name}</h1>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8">
        <h2 className="font-display text-xl font-medium mb-4" style={{ color: "var(--foreground)" }}>Teknik Özellikler</h2>
        <div className="divide-y" style={{ borderColor: "var(--border)" }}>
          {([
            ["Kumaş Adı", fabric.name],
            ["Kumaş Kodu", fabric.code],
            ["Kumaş Tipi", fabric.type],
            ["Ağırlık", fabric.weight || "—"],
            ["Genişlik", fabric.width || "—"],
            ["Renk", fabric.color || "—"],
          ] as [string, string][]).map(([label, value]) => (
            <div key={label} className="flex gap-4 py-3.5">
              <span className="text-xs font-medium tracking-wide min-w-[160px] pt-0.5" style={{ color: "var(--muted-foreground)" }}>{label}</span>
              <span className="text-sm" style={{ color: "var(--foreground)" }}>{value}</span>
            </div>
          ))}
        </div>

        {/* ─── 3 Butonlu İşlem Alanı ─── */}
        <div className="mt-8 pt-6 flex flex-col sm:flex-row gap-3" style={{ borderTop: "1px solid var(--border)" }}>
          {/* 1. Teklif İste */}
          <button
            onClick={() => onQuote(fabric.name)}
            className="flex-1 py-3.5 font-medium tracking-wide hover:opacity-90 flex items-center justify-center gap-2 text-sm transition-opacity"
            style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderRadius: "var(--radius)" }}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H2v10l3-3h9V2z" /></svg>
            Teklif İste
          </button>

          {/* 2. Listeye Ekle */}
          <button
            onClick={() => onToggleCart(fabric.id)}
            className="flex-1 py-3.5 font-medium tracking-wide hover:opacity-90 flex items-center justify-center gap-2 text-sm transition-opacity"
            style={{
              background: inCart ? "var(--secondary)" : "transparent",
              color: inCart ? "var(--secondary-foreground)" : "var(--foreground)",
              border: `1px solid ${inCart ? "var(--secondary)" : "var(--border)"}`,
              borderRadius: "var(--radius)",
            }}
          >
            {inCart ? <><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 7l3 3 7-6" /></svg>Listede</> : <><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M7 2v10M2 7h10" /></svg>Listeye Ekle</>}
          </button>

          {/* 3. Yapay Zeka ile Canlandır Butonu */}
          <button
            type="button"
            onClick={() => setIsAiModalOpen(true)}
            className="flex-1 py-3.5 font-semibold tracking-wide hover:opacity-90 flex items-center justify-center gap-2 text-sm transition-all shadow-sm"
            style={{
              background: "#F3E8D0",
              color: "#1A130A",
              border: "1.5px solid #C4A24A",
              borderRadius: "var(--radius)",
            }}
          >
            <Sparkles className="w-4 h-4 text-[#C4A24A]" />
            <span>Yapay Zeka ile Görsel Üret</span>
          </button>
        </div>
      </div>

      {/* Teklif Formu Gibi Açılan Yapay Zeka Penceresi */}
      <AiShowcaseModal
        fabric={fabric}
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
      />
    </div>
  );
}

// ─── Home Page ────────────────────────────────────────
function HomePage({
  fabrics,
  onNavigate,
  onFabric,
  onQuote,
  cartIds,
  onToggleCart,
  onSelectCategory,
}: {
  fabrics: Fabric[];
  onNavigate: (p: Page) => void;
  onFabric: (id: number) => void;
  onQuote: (name: string) => void;
  cartIds: number[];
  onToggleCart: (id: number) => void;
  onSelectCategory: (category: string | null) => void;
}) {
  // viewCount değerine göre en çok görüntülenen 6 popüler kumaşı seçiyoruz
  const popularFabrics = useMemo(() => {
    return [...fabrics]
      .sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
      .slice(0, 6);
  }, [fabrics]);

  return (
    <div>
      {/* 1. Hero Bölümü */}
      <section className="relative flex items-end" style={{ minHeight: "85vh", background: "#1A130A" }}>
        <img src="/hero-bg.jpg" alt="COFEM kumaş koleksiyonu" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.5 }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(26,19,10,0.1) 0%, rgba(26,19,10,0.7) 70%, rgba(26,19,10,0.92) 100%)" }} />
        <div className="absolute top-0 left-0 right-0 h-2" style={{ background: "linear-gradient(to right, #7A9270, #C4A24A, #9E6E80, #7EB0C0, #7A9270)" }} />
        <div className="relative max-w-7xl mx-auto px-6 pb-16 md:pb-24 w-full">
          <h1 className="font-display font-medium leading-tight mb-6" style={{ color: "#F4EFE6", fontSize: "clamp(2.5rem, 6vw, 5rem)" }}>
            İplikten Dokumaya<br /><em style={{ fontStyle: "italic", color: "#D4B468" }}>Özenle Şekillenen Kalite</em>
          </h1>
          <p className="max-w-xl text-base leading-relaxed mb-8" style={{ color: "rgba(244,239,230,0.72)" }}>
            Yüksek kaliteli kumaş koleksiyonumuzla moda, dekorasyon ve endüstriyel tekstil alanlarında ihtiyacınızı karşılıyor; güvenilir tedarik ve ihracat hizmetiyle yanınızda oluyoruz.
          </p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => onNavigate("catalog")} className="px-6 py-3 text-sm font-medium tracking-wide hover:opacity-90" style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderRadius: "var(--radius)" }}>Kumaş Kataloğunu Keşfet</button>
            <button onClick={() => onQuote("")} className="px-6 py-3 text-sm font-medium tracking-wide transition-colors" style={{ border: "1px solid rgba(244,239,230,0.4)", color: "rgba(244,239,230,0.9)", borderRadius: "var(--radius)" }}>
              Teklif İste
            </button>
          </div>
        </div>
      </section>

      {/* 2. Rakamlarla COFEM Bölümü */}
      <section style={{ background: "var(--foreground)" }}>
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[["500+", "Kumaş Çeşidi"], ["40+", "Ülkeye İhracat"], ["15+", "Yıllık Deneyim"], ["1.200+", "Memnun Müşteri"]].map(([v, l]) => (
            <div key={l}><div className="font-display text-2xl font-semibold" style={{ color: "var(--primary)" }}>{v}</div><div className="text-xs tracking-wide mt-0.5" style={{ color: "rgba(244,239,230,0.55)" }}>{l}</div></div>
          ))}
        </div>
      </section>

      {/* ─── Ara Bölücü Renkli Gradyan Şerit ─── */}
      <div className="w-full my-6">
        <div 
          className="w-full h-1.5" 
          style={{ background: "linear-gradient(to right, #7A9270, #C4A24A, #9E6E80, #7EB0C0)" }} 
        />
        <div className="max-w-7xl mx-auto px-6 pt-10">
          <GoldDivider />
        </div>
      </div>

      {/* 3. Koleksiyonlar / Üç Doku Tek Zarafet Vitrini */}
      <section className="max-w-7xl mx-auto px-6 pt-24 pb-16">
        <div className="text-center mb-16">
          <p
            className="text-xs uppercase font-medium tracking-[0.25em] mb-3"
            style={{ color: "#C4A24A" }}
          >
            KOLEKSİYONLAR
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight"
            style={{ color: "var(--foreground)" }}
          >
            Üç Doku, Tek Zarafet
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {[
            {
              title: "Jakar",
              categoryFilter: "Jakar Dokuma",
              description:
                "Karmaşık desenlerin tek bir dokuma içinde hayat bulduğu, ışıkla oynayan yüzeyler.",
              placeholderText: "[JAKAR GÖRSELİ]",
              fabricMatch: fabrics.find((f) =>
                f.type?.toLowerCase().includes("jakar")
              ),
            },
            {
              title: "Brokar",
              categoryFilter: "Brokar",
              description:
                "Metalik ipliklerle zenginleştirilmiş, saray dokumalarından ilham alan desenler. Giyimden döşemeye geniş bir kullanım alanı.",
              placeholderText: "[BROKAR GÖRSELİ]",
              fabricMatch: fabrics.find((f) =>
                f.type?.toLowerCase().includes("brokar")
              ),
            },
            {
              title: "Kapitone",
              categoryFilter: "Kapitone",
              description:
                "Katmanlı dolgusu ve geometrik dikişiyle hacim ve konfor sunan, modern ve şık tasarımların vazgeçilmezi.",
              placeholderText: "[KAPİTONE GÖRSELİ]",
              fabricMatch: fabrics.find((f) =>
                f.type?.toLowerCase().includes("kapitone")
              ),
            },
          ].map((col) => {
            const sampleImg = col.fabricMatch?.images?.[0];

            return (
              <div key={col.title} className="flex flex-col group">
                <div
                  onClick={() => {
                    onSelectCategory(col.categoryFilter);
                    onNavigate("catalog");
                  }}
                  className="relative aspect-square w-full mb-6 overflow-hidden cursor-pointer rounded-sm border transition-transform duration-500 group-hover:shadow-md"
                  style={{
                    borderColor: "rgba(196,162,74,0.25)",
                    background: sampleImg ? "#000" : "#FAF8F5",
                  }}
                >
                  {sampleImg ? (
                    <img
                      src={sampleImg}
                      alt={col.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center p-6 text-center"
                      style={{
                        backgroundImage: `repeating-linear-gradient(45deg, rgba(196,162,74,0.06) 0, rgba(196,162,74,0.06) 1px, transparent 0, transparent 16px)`,
                      }}
                    >
                      <span
                        className="text-xs tracking-widest uppercase font-medium"
                        style={{ color: "rgba(196,162,74,0.6)" }}
                      >
                        {col.placeholderText}
                      </span>
                    </div>
                  )}
                </div>

                <h3
                  className="font-display text-2xl font-normal mb-3"
                  style={{ color: "var(--foreground)" }}
                >
                  {col.title}
                </h3>
                <p
                  className="text-xs sm:text-sm leading-relaxed mb-6 flex-1 font-light"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  {col.description}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory(col.categoryFilter);
                    onNavigate("catalog");
                  }}
                  className="text-xs uppercase tracking-widest font-medium text-left flex items-center gap-1.5 transition-all group-hover:translate-x-1"
                  style={{ color: "#C4A24A" }}
                >
                  <span>KOLEKSİYONU GÖR</span>
                  <span className="text-sm">→</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── Ara Bölücü Renkli Gradyan Şerit ─── */}
      <div className="w-full my-6">
        <div 
          className="w-full h-1.5" 
          style={{ background: "linear-gradient(to right, #7A9270, #C4A24A, #9E6E80, #7EB0C0)" }} 
        />
        <div className="max-w-7xl mx-auto px-6 pt-10">
          <GoldDivider />
        </div>
      </div>

      {/* 4. viewCount'a Göre Öne Çıkan Popüler Kumaşlar */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="flex items-end justify-between mb-8 border-b pb-4" style={{ borderColor: "var(--border)" }}>
          <div>
            <p className="text-xs tracking-widest uppercase mb-1" style={{ color: "var(--primary)" }}>
              POPÜLER SEÇİMLER
            </p>
            <h2 className="font-display text-3xl font-medium" style={{ color: "var(--foreground)" }}>
              Öne Çıkan Ürünler
            </h2>
          </div>
          <button
            onClick={() => onNavigate("catalog")}
            className="text-xs font-semibold tracking-wider uppercase hover:opacity-75 transition-opacity flex items-center gap-1"
            style={{ color: "var(--primary)" }}
          >
            <span>Tüm Koleksiyon</span>
            <span>→</span>
          </button>
        </div>

        {popularFabrics.length === 0 ? (
          <div className="py-12 text-center" style={{ color: "var(--muted-foreground)" }}>
            <p className="font-display text-lg mb-1">Henüz ürün bulunmamaktadır</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
            {popularFabrics.map((f) => (
              <FabricCard
                key={f.id}
                fabric={f}
                onClick={() => onFabric(f.id)}
                inCart={cartIds.includes(f.id)}
                onToggleCart={onToggleCart}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// ─── Catalog Page ─────────────────────────────────────
function CatalogPage({
  fabrics,
  onFabric,
  cartIds,
  onToggleCart,
  selectedCategory,
  setSelectedCategory,
}: {
  fabrics: Fabric[];
  onFabric: (id: number) => void;
  cartIds: number[];
  onToggleCart: (id: number) => void;
  selectedCategory: string | null;
  setSelectedCategory: (c: string | null) => void;
}) {
  const types = ["Tümü", ...Array.from(new Set(fabrics.map((f) => f.type).filter(Boolean)))];
  const [search, setSearch] = useState("");

  const [visualMatches, setVisualMatches] = useState<Fabric[] | null>(null);
  const [isVisualSearching, setIsVisualSearching] = useState(false);
  const [visualSearchPreview, setVisualSearchPreview] = useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64String = reader.result as string;
      setVisualSearchPreview(base64String);
      setIsVisualSearching(true);

      try {
        const response = await fetch("/api/fabrics/search-by-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64String }),
        });
        const data = await response.json();
        if (data.success && data.matches) {
          setVisualMatches(data.matches);
        }
      } catch (err) {
        console.error("Görsel arama başarısız:", err);
      } finally {
        setIsVisualSearching(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const clearVisualSearch = () => {
    setVisualSearchPreview(null);
    setVisualMatches(null);
  };

  const baseList = visualMatches ? visualMatches : fabrics;

  const displayedFabrics = baseList.filter((f) => {
    const q = search.trim().toLowerCase();
    const matchesQuery = !q || f.name.toLowerCase().includes(q) || f.code.toLowerCase().includes(q);
    const matchesCategory =
      !selectedCategory ||
      selectedCategory === "Tümü" ||
      f.type?.trim().toLowerCase() === selectedCategory.trim().toLowerCase();

    return matchesQuery && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <p className="text-xs tracking-widest uppercase mb-1" style={{ color: "var(--primary)" }}>Koleksiyon</p>
      <h1 className="font-display text-4xl font-medium mb-2" style={{ color: "var(--foreground)" }}>Kumaş Kataloğu</h1>
      <p className="text-sm mb-8" style={{ color: "var(--muted-foreground)" }}>{fabrics.length} ürün · Filtrele ve keşfet</p>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        {/* Arama Kutusu ve Kamera Butonu */}
        <div className="relative flex-1 max-w-md flex items-center">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" style={{ color: "var(--muted-foreground)" }}>
            <circle cx="6" cy="6" r="4" /><path d="M10 10l3 3" />
          </svg>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Kumaş adı veya kodu ile ara..."
            className="w-full pl-9 pr-36 py-2.5 text-sm outline-none shadow-sm"
            style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }}
          />

          <input
            type="file"
            id="fabric-camera-input"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleImageUpload}
          />

          <label
            htmlFor="fabric-camera-input"
            title="Kamerayla veya Fotoğrafla Kumaş Ara"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 cursor-pointer flex items-center gap-1.5 text-xs font-semibold rounded transition-opacity hover:opacity-90 select-none shadow-sm"
            style={{ background: "#C4A24A", color: "#1A130A" }}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Görsel ile Ara</span>
          </label>
        </div>

        {/* Kumaş Tipleri / Dinamik Filtre Butonları */}
        <div className="flex flex-wrap gap-2 items-center">
          {types.map((t) => {
            const isSelected =
              (!selectedCategory && t === "Tümü") ||
              selectedCategory?.trim().toLowerCase() === t.trim().toLowerCase();

            return (
              <button
                key={t}
                onClick={() => {
                  if (t === "Tümü" || isSelected) {
                    setSelectedCategory(null);
                  } else {
                    setSelectedCategory(t);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold tracking-wide transition-all ${
                  isSelected ? "shadow-sm scale-[1.02]" : "hover:bg-black/5"
                }`}
                style={{
                  background: isSelected ? "#F3E8D0" : "var(--card)",
                  color: isSelected ? "#1A130A" : "var(--foreground)",
                  border: isSelected ? "1.5px solid #C4A24A" : "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                }}
              >
                <span>{t}</span>
                {isSelected && t !== "Tümü" && (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCategory(null);
                    }}
                    className="ml-1 p-0.5 rounded-full hover:bg-black/15 transition-colors cursor-pointer"
                    title="Filtreyi kaldır"
                  >
                    <X className="w-3 h-3 text-[#1A130A]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Görsel Yüklendiğinde Gösterilen Önizleme ve Durum Çubuğu */}
      {visualSearchPreview && (
        <div className="flex items-center gap-3 p-3 mb-8 rounded-lg max-w-md border shadow-sm" style={{ background: "var(--card)", borderColor: "var(--border)" }}>
          <img src={visualSearchPreview} alt="Aranan Desen" className="w-12 h-12 object-cover rounded" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              {isVisualSearching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C4A24A]" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#C4A24A]" />
              )}
              <p className="text-xs font-semibold truncate" style={{ color: "var(--foreground)" }}>
                {isVisualSearching ? "Kumaş dokusu taranıyor..." : "Görsel benzerliğine göre eşleşti"}
              </p>
            </div>
            <p className="text-[11px] truncate mt-0.5" style={{ color: "var(--muted-foreground)" }}>
              {isVisualSearching ? "CLIP modeli deseni analiz ediyor..." : "En yakın desenler listeleniyor"}
            </p>
          </div>
          <button
            onClick={clearVisualSearch}
            className="p-1 rounded-md hover:bg-black/5 transition-colors"
            title="Görsel filtreyi kaldır"
            style={{ color: "var(--muted-foreground)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Kumaş Listesi */}
      {displayedFabrics.length === 0 ? (
        <div className="py-24 text-center" style={{ color: "var(--muted-foreground)" }}>
          <p className="font-display text-xl mb-2">Ürün bulunamadı</p>
          <p className="text-sm">Farklı bir kumaş adı, kodu veya fotoğraf deneyin</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayedFabrics.map((f) => (
            <FabricCard
              key={f.id}
              fabric={f}
              onClick={() => onFabric(f.id)}
              inCart={cartIds.includes(f.id)}
              onToggleCart={onToggleCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── About Page ───────────────────────────────────────
function AboutPage({ onQuote }: { onQuote: () => void }) {
  return (
    <div>
      <div className="relative flex items-end" style={{ height: "320px", background: "#1A130A" }}>
        <img src="/about-bg.jpg" alt="COFEM" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.4 }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent, rgba(26,19,10,0.85))" }} />
        <div className="relative max-w-7xl mx-auto px-6 pb-12 w-full">
          <p className="text-xs tracking-widest uppercase mb-2" style={{ color: "var(--primary)" }}>Kurumsal</p>
          <h1 className="font-display text-5xl font-medium" style={{ color: "#F4EFE6" }}>HAKKIMIZDA</h1>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div>
          <h2 className="font-display text-2xl font-medium mb-4" style={{ color: "var(--foreground)" }}>COFEM Tex World Dış Ticaret</h2>
          <GoldDivider />
          <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--muted-foreground)" }}>COFEM Tex World, İstanbul'da kurulmuş uluslararası tekstil dış ticaret firmasıdır. 15 yılı aşkın sektör deneyimiyle Türkiye'nin önde gelen kumaş ihracatçıları arasında yer alan şirketimiz, dünya genelinde 40'tan fazla ülkeye yüksek kaliteli tekstil ürünleri tedarik etmektedir.</p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>Müşteri odaklı yaklaşımımız, hızlı teslimat kapasitemiz ve uzman ekibimizin sağladığı teknik danışmanlık hizmetiyle sektörde güvenilir ve tercih edilen bir iş ortağı olmaya devam ediyoruz.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[["500+", "Kumaş Çeşidi"], ["40+", "Ülkeye İhracat"], ["15+", "Yıllık Deneyim"], ["1.200+", "Memnun Müşteri"]].map(([n, l]) => (
            <div key={l} className="p-6 flex flex-col justify-center" style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
              <div className="font-display text-4xl font-semibold mb-1" style={{ color: "var(--primary)" }}>{n}</div>
              <div className="text-xs tracking-wide" style={{ color: "var(--muted-foreground)" }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-6 py-12 text-center">
        <p className="font-display text-2xl font-medium mb-4" style={{ color: "var(--foreground)" }}>İş Birliği Yapmak İster misiniz?</p>
        <button onClick={onQuote} className="px-8 py-3.5 font-medium text-sm tracking-wide hover:opacity-90 transition-opacity" style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderRadius: "var(--radius)" }}>Teklif İste</button>
      </div>
    </div>
  );
}

// ─── Contact Page ─────────────────────────────────────
function ContactPage({ onQuote }: { onQuote: () => void }) {
  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <p className="text-xs tracking-widest uppercase mb-1" style={{ color: "var(--primary)" }}>İletişim</p>
      <h1 className="font-display text-4xl font-medium mb-8" style={{ color: "var(--foreground)" }}>Bize Ulaşın</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <GoldDivider />
          <div className="space-y-6 mb-10">
            {[
              { label: "Adres", value: "Telsiz mahallesi Dursun Kılıç caddesi No:65 Zeytinburnu, İstanbul, Türkiye" },
              { label: "E-posta", value: QUOTE_EMAIL },
              { label: "Telefon", value: "+90 (501) 676 32 02" },
              { label: "Çalışma Saatleri", value: <>Pazartesi–Cuma: 09:00–18:30<br />Cumartesi: 09:00–15:00</> },
              { label: "Instagram", value: <a href="https://www.instagram.com/cofemtex/?hl=tr" target="_blank" rel="noopener noreferrer" style={{ color: "var(--foreground)" }}>@cofemtex</a> },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-4">
                <div className="w-9 h-9 flex items-center justify-center shrink-0 mt-0.5" style={{ background: "rgba(196,162,74,0.1)", border: "1px solid rgba(196,162,74,0.25)", borderRadius: "var(--radius)" }}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#C4A24A" strokeWidth="1.3"><circle cx="7" cy="5" r="2" /><path d="M7 1C4.8 1 3 2.8 3 5c0 3 4 8 4 8s4-5 4-8c0-2.2-1.8-4-4-4z" /></svg>
                </div>
                <div>
                  <div className="text-xs tracking-wide uppercase mb-0.5" style={{ color: "var(--muted-foreground)" }}>{item.label}</div>
                  <div className="text-sm font-medium" style={{ color: "var(--foreground)" }}>{item.value}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="p-6" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
            <div className="text-xs tracking-widest uppercase mb-2" style={{ color: "var(--primary)" }}>Hızlı Teklif</div>
            <p className="text-sm mb-4" style={{ color: "var(--muted-foreground)" }}>Kumaş teklifi için formu doldurabilirsiniz.</p>
            <button onClick={onQuote} className="w-full py-2.5 text-sm font-medium hover:opacity-90 transition-opacity" style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderRadius: "var(--radius)" }}>Teklif Formunu Aç</button>
          </div>
        </div>
        <div className="p-8" style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
          <h2 className="font-display text-xl font-medium mb-6" style={{ color: "var(--foreground)" }}>Mesaj Gönderin</h2>
          <form onSubmit={(e) => { e.preventDefault(); alert("Mesajınız alındı."); }} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {["Ad", "Soyad"].map((l) => (
                <div key={l}>
                  <label className="block text-xs tracking-wide uppercase mb-1.5" style={{ color: "var(--muted-foreground)" }}>{l}</label>
                  <input required className="w-full px-3 py-2.5 text-sm outline-none" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }} />
                </div>
              ))}
            </div>
            <div>
              <label className="block text-xs tracking-wide uppercase mb-1.5" style={{ color: "var(--muted-foreground)" }}>E-posta</label>
              <input type="email" required className="w-full px-3 py-2.5 text-sm outline-none" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }} />
            </div>
            <div>
              <label className="block text-xs tracking-wide uppercase mb-1.5" style={{ color: "var(--muted-foreground)" }}>Mesaj</label>
              <textarea required rows={5} className="w-full px-3 py-2.5 text-sm outline-none resize-none" style={{ background: "var(--muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--foreground)" }} />
            </div>
            <button type="submit" className="w-full py-3 text-sm font-medium hover:opacity-90 transition-opacity" style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderRadius: "var(--radius)" }}>Gönder</button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─── Cart hook ────────────────────────────────────────
function useCart() {
  const [cartIds, setCartIds] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem("cofem-cart") ?? "[]") as number[]; } catch { return []; }
  });
  function toggleCart(id: number) {
    setCartIds((prev) => { const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]; localStorage.setItem("cofem-cart", JSON.stringify(next)); return next; });
  }
  function removeFromCart(id: number) {
    setCartIds((prev) => { const next = prev.filter((x) => x !== id); localStorage.setItem("cofem-cart", JSON.stringify(next)); return next; });
  }
  function clearCart() { setCartIds([]); localStorage.removeItem("cofem-cart"); }
  return { cartIds, toggleCart, removeFromCart, clearCart };
}

// ─── App ──────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedFabricId, setSelectedFabricId] = useState<number | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteFabric, setQuoteFabric] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const { cartIds, toggleCart, removeFromCart, clearCart } = useCart();
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  async function loadFabrics() {
    const data = await getFabrics();
    setFabrics(data);
  }

  useEffect(() => {
    loadFabrics();
  }, [page]);

  // Tarayıcının Geri / İleri tuşlarına basıldığında sayfaları senkronize eden dinleyici
  useEffect(() => {
    if (!window.history.state) {
      window.history.replaceState({ page: "home", fabricId: null }, "", "#home");
    }

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state;
      if (state && state.page) {
        setPage(state.page);
        setSelectedFabricId(state.fabricId || null);
      } else {
        setPage("home");
        setSelectedFabricId(null);
      }
      window.scrollTo({ top: 0 });
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function openQuote(fabricName: string) { setQuoteFabric(fabricName); setQuoteOpen(true); }

  // Kumaş detayına girerken geçmişe ekleme
  function openFabric(id: number, addToHistory = true) {
    if (addToHistory) {
      window.history.pushState({ page: "fabric", fabricId: id }, "", `#fabric-${id}`);
    }
    setSelectedFabricId(id);
    setPage("fabric");
    incrementViewCount(id);
    window.scrollTo({ top: 0 });
  }

  // Sayfalar arası geçişte geçmişe ekleme
  function navigate(p: Page, addToHistory = true) {
    if (addToHistory) {
      window.history.pushState({ page: p, fabricId: null }, "", `#${p}`);
    }
    setPage(p);
    setSelectedFabricId(null);
    window.scrollTo({ top: 0 });
  }

  const selectedFabric = fabrics.find((f) => f.id === selectedFabricId);

  if (page === "admin") {
    return <AdminDashboard onExit={() => { navigate("home"); loadFabrics(); }} />;
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--background)" }}>
      <Header
        currentPage={page}
        onNavigate={navigate}
        fabrics={fabrics}
        onSelectCategory={setSelectedCategory}
        activeCategory={selectedCategory}
      />
      <main className="flex-1">
        {page === "home" && (
          <HomePage
            fabrics={fabrics}
            onNavigate={navigate}
            onFabric={openFabric}
            onQuote={openQuote}
            cartIds={cartIds}
            onToggleCart={toggleCart}
            onSelectCategory={setSelectedCategory}
          />
        )}
        {page === "catalog" && (
          <CatalogPage
            fabrics={fabrics}
            onFabric={openFabric}
            cartIds={cartIds}
            onToggleCart={toggleCart}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
          />
        )}
        {page === "fabric" && selectedFabric && (
          <FabricDetailPage
            fabric={selectedFabric}
            onBack={() => window.history.back()}
            onQuote={openQuote}
            inCart={cartIds.includes(selectedFabric.id)}
            onToggleCart={toggleCart}
          />
        )}
        {page === "about" && <AboutPage onQuote={() => openQuote("")} />}
        {page === "contact" && <ContactPage onQuote={() => openQuote("")} />}
      </main>
      <Footer onNavigate={navigate} onQuote={() => openQuote("")} />

      {/* Floating Cart */}
      <button
        onClick={() => setCartOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-3 shadow-lg hover:opacity-90 transition-opacity"
        style={{ background: "var(--foreground)", color: "#F4EFE6", borderRadius: "40px", border: "1px solid rgba(196,162,74,0.3)" }}
        aria-label="Numune listesini aç"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M1 1h2l2 8h8l1-5H4" /><circle cx="7" cy="13" r="1" fill="currentColor" stroke="none" /><circle cx="11" cy="13" r="1" fill="currentColor" stroke="none" /></svg>
        <span className="text-xs font-medium tracking-wide">Numune Listesi</span>
        {cartIds.length > 0 && (
          <span className="flex items-center justify-center w-5 h-5 text-xs font-bold" style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderRadius: "50%" }}>{cartIds.length}</span>
        )}
      </button>
      
      {quoteOpen && (
        <QuoteModal
          fabric={quoteFabric}
          fabrics={fabrics}
          onClose={() => setQuoteOpen(false)}
          onOpenPrivacy={() => setIsPrivacyOpen(true)}
        />
      )}

      {cartOpen && (
        <CartDrawer
          cartIds={cartIds}
          fabrics={fabrics}
          onRemove={removeFromCart}
          onClear={clearCart}
          onClose={() => setCartOpen(false)}
          onOpenPrivacy={() => setIsPrivacyOpen(true)}
        />
      )}

      <CookieBanner onOpenPrivacyModal={() => setIsPrivacyOpen(true)} />

      {/* Merkezi KVKK Penceresi */}
      <PrivacyModal 
        isOpen={isPrivacyOpen} 
        onClose={() => setIsPrivacyOpen(false)} 
      />
    </div>
  );
}
