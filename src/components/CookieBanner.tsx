import React, { useState, useEffect } from 'react';

interface CookieBannerProps {
  onOpenPrivacyModal?: () => void;
}

export const CookieBanner: React.FC<CookieBannerProps> = ({ onOpenPrivacyModal }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cofem_cookie_consent');
    if (!consent) {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cofem_cookie_consent', 'accepted');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Çerez Politikası Bildirimi"
      className="fixed bottom-0 inset-x-0 z-50 bg-stone-900/95 text-stone-200 border-t border-stone-800 p-4 shadow-2xl backdrop-blur-sm"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs sm:text-sm text-stone-300 text-center sm:text-left leading-relaxed">
          Web sitemizde en iyi deneyimi sunabilmek ve yasal mevzuata uygun analizler yapabilmek için çerezler (cookies) kullanmaktayız.{' '}
          <button
            type="button"
            onClick={onOpenPrivacyModal}
            className="text-amber-400 hover:text-amber-300 underline underline-offset-2 ml-1"
          >
            KVKK &amp; Gizlilik Politikası
          </button>
          {' '}hakkında detaylı bilgi edinebilirsiniz.
        </p>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleAccept}
            className="px-5 py-2 text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white rounded transition-colors shadow-sm"
          >
            Kabul Et / Accept
          </button>
        </div>
      </div>
    </aside>
  );
};