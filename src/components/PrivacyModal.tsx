import React from 'react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-stone-200">
        <div className="p-4 border-b border-stone-200 flex justify-between items-center bg-stone-50 rounded-t-lg">
          <h3 className="text-lg font-bold text-stone-800">
            KVKK &amp; Privacy Policy / Aydınlatma Metni
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 text-2xl leading-none font-bold"
          >
            &times;
          </button>
        </div>

        <div className="p-6 overflow-y-auto text-xs sm:text-sm text-stone-600 space-y-4 leading-relaxed">
          <h4 className="font-semibold text-stone-800 text-base">
            1. Veri Sorumlusu ve Amaç
          </h4>
          <p>
            6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve AB Genel Veri Koruma Tüzüğü (GDPR) kapsamında,
            COFEM Tekstil olarak ilettiğiniz iletişim ve teklif talebi verilerini (ad, soyad, firma, telefon, e-posta)
            yalnızca taleplerinizi değerlendirmek, teklif hazırlamak ve sizinle iletişime geçmek amacıyla işlemekteyiz.
          </p>

          <h4 className="font-semibold text-stone-800 text-base">
            2. Verilerin İşlenmesi ve Aktarılması
          </h4>
          <p>
            Toplanan kişisel verileriniz üçüncü şahıslarla pazarlama amacıyla paylaşılmaz; yalnızca teknik iletişim
            altyapımız (kurumsal e-posta ve anlık bildirim kanalları) dahilinde güvenli biçimde saklanır.
          </p>

          <h4 className="font-semibold text-stone-800 text-base">
            3. Haklarınız
          </h4>
          <p>
            Dilediğiniz zaman tarafımıza başvurarak verilerinizin silinmesini, güncellenmesini veya işlenme durumunu
            öğrenme hakkına sahipsiniz. Başvurularınız için: <strong>cofemtexworld@gmail.com</strong>
          </p>
        </div>

        <div className="p-4 border-t border-stone-200 flex justify-end bg-stone-50 rounded-b-lg">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-stone-800 hover:bg-stone-900 text-white rounded text-xs font-semibold"
          >
            Kapat / Close
          </button>
        </div>
      </div>
    </div>
  );
};