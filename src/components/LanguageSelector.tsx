import React, { useState, useEffect } from "react";

interface Language {
  code: string;
  name: string;
  label: string;
  flag: string;
}

const LANGUAGES: Language[] = [
  { code: "tr", name: "Türkçe", label: "TR", flag: "🇹🇷" },
  { code: "en", name: "English", label: "EN", flag: "🇬🇧" },
  { code: "ru", name: "Русский", label: "RU", flag: "🇷🇺" },
  { code: "ar", name: "العربية", label: "AR", flag: "🇸🇦" },
  { code: "fr", name: "Français", label: "FR", flag: "🇫🇷" },
  { code: "es", name: "Español", label: "ES", flag: "🇪🇸" },
];

export const LanguageSelector: React.FC = () => {
  const [currentLang, setCurrentLang] = useState<string>("tr");
  const [isOpen, setIsOpen] = useState(false);

  // Aktif Google Translate dilini çerezden okuyan yardımcı fonksiyon
  const getActiveLangFromCookie = () => {
    const cookies = document.cookie.split(";");
    for (const c of cookies) {
      const [key, val] = c.trim().split("=");
      if (key === "googtrans" && val) {
        const parts = decodeURIComponent(val).split("/");
        const lang = parts[parts.length - 1];
        if (lang && LANGUAGES.some((l) => l.code === lang)) {
          return lang;
        }
      }
    }
    return "tr";
  };

  useEffect(() => {
    // Sayfa açıldığında veya yenilendiğinde aktif dili çerezden alıp butona yansıt
    setCurrentLang(getActiveLangFromCookie());
  }, []);

  const changeLanguage = (langCode: string) => {
    setCurrentLang(langCode);
    setIsOpen(false);

    if (langCode === "tr") {
      // Türkçe'ye dönüldüğünde çerezleri temizle
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=.${window.location.hostname}; path=/;`;
    } else {
      // Seçilen dile göre çerezleri yaz
      const cookieVal = `/tr/${langCode}`;
      document.cookie = `googtrans=${cookieVal}; path=/;`;
      document.cookie = `googtrans=${cookieVal}; domain=.${window.location.hostname}; path=/;`;
    }

    // Google Translate'in yeni dili uygulaması için sayfayı yenile
    window.location.reload();
  };

  const selected = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  return (
    <div className="relative inline-block text-left notranslate" translate="no">
      {/* Buton: Aktif dilin bayrağını ve kısaltmasını gösterir */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold tracking-wider transition-all duration-150 border border-neutral-700/60 bg-neutral-800 text-neutral-100 hover:border-amber-500/70"
      >
        <span>{selected.flag}</span>
        <span>{selected.label}</span>
        <svg
          className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Açılır Menü */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-36 rounded shadow-2xl bg-neutral-900 border border-neutral-700 py-1 z-50">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => changeLanguage(lang.code)}
              className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors ${
                currentLang === lang.code
                  ? "bg-amber-500/20 text-amber-400 font-bold"
                  : "text-neutral-300 hover:bg-neutral-800 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2">
                <span>{lang.flag}</span>
                <span>{lang.name}</span>
              </span>
              <span className="text-[10px] text-neutral-500">{lang.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Google Translate element kapsayıcısı */}
      <div id="google_translate_element" style={{ display: "none" }} />
    </div>
  );
};