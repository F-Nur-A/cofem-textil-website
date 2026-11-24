import 'dotenv/config';
import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import nodemailer from 'nodemailer'; 
import crypto from 'crypto';
import { generateImageEmbedding, cosineSimilarity } from './embeddingService.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.set('trust proxy', true);

app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// İsteği yapan istemcinin IP adresini döner.
function getClientIp(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

// XAMPP MySQL Bağlantısı
const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'cofem_textile',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

// ── Meta WhatsApp Cloud API Bilgileri ──
const META_WA_TOKEN = process.env.META_WA_TOKEN;
const META_PHONE_ID = process.env.META_PHONE_ID;
const TO_NUMBER = process.env.TO_NUMBER;

// ── E-posta Bildirimi (Resend API — Railway SMTP portlarını engellediği için HTTPS üzerinden gönderiliyor) ──
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const NOTIFY_EMAIL = 'cofemtexworld@gmail.com';

// ── Admin Giriş Kontrolü ──
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;


const ADMIN_TOKEN_SECRET = process.env.ADMIN_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.ADMIN_TOKEN_SECRET) {
  console.warn('⚠️  ADMIN_TOKEN_SECRET .env dosyasında tanımlı değil, geçici bir anahtar üretildi. Production için .env içine sabit bir değer ekleyin.');
}
const ADMIN_TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // Oturum süresi: 12 saat

// Zamanlama (timing) saldırılarına karşı sabit-zamanlı string karşılaştırma.
function timingSafeStringEqual(a, b) {
  const bufA = crypto.createHash('sha256').update(String(a)).digest();
  const bufB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

// Süresi dolan, imzalı bir admin token'ı üretir. Payload + imza base64url ile kodlanır.
function createAdminToken() {
  const expiresAt = Date.now() + ADMIN_TOKEN_TTL_MS;
  const payload = String(expiresAt);
  const signature = crypto.createHmac('sha256', ADMIN_TOKEN_SECRET).update(payload).digest('hex');
  return Buffer.from(`${payload}.${signature}`).toString('base64url');
}

// Bir token'ın imzasının geçerli VE süresinin dolmamış olduğunu doğrular.
function verifyAdminToken(token) {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [payload, signature] = decoded.split('.');
    if (!payload || !signature) return false;

    const expectedSig = crypto.createHmac('sha256', ADMIN_TOKEN_SECRET).update(payload).digest('hex');
    const sigBuf = Buffer.from(signature, 'hex');
    const expectedBuf = Buffer.from(expectedSig, 'hex');
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return false;
    }

    const expiresAt = Number(payload);
    if (!expiresAt || Date.now() > expiresAt) return false;
    return true;
  } catch {
    return false;
  }
}


function requireAdmin(req, res, next) {
  const authHeader = req.header('Authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token || !verifyAdminToken(token)) {
    return res.status(401).json({ error: 'Yetkisiz erişim. Lütfen tekrar giriş yapın.' });
  }
  next();
}

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (!ADMIN_PASSWORD) {
    console.error('ADMIN_PASSWORD .env dosyasında tanımlı değil.');
    return res.status(500).json({ success: false, message: 'Sunucu yapılandırma hatası.' });
  }
  if (typeof password === 'string' && timingSafeStringEqual(password, ADMIN_PASSWORD)) {
    return res.json({ success: true, token: createAdminToken() });
  }
  return res.status(401).json({ success: false, message: 'Hatalı şifre' });
});

// ── Kumaşları Çekme ──
app.get('/api/fabrics', async (req, res) => {
  try {
    const [fabrics] = await pool.query('SELECT * FROM fabrics ORDER BY id DESC');
    const [images] = await pool.query('SELECT * FROM fabric_images ORDER BY sort_order ASC');

    const result = fabrics.map((f) => ({
      id: f.id,
      name: f.name,
      code: f.code,
      type: f.type,
      weight: f.weight,
      width: f.width,
      color: f.color,
      description: f.description,
      video: f.video_url || undefined,
      viewCount: f.view_count,
      createdAt: f.created_at,
      updatedAt: f.updated_at,
      images: images.filter((img) => img.fabric_id === f.id).map((img) => img.url),
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ── Yeni Kumaş Ekleme ──
app.post('/api/fabrics', requireAdmin, async (req, res) => {
  const { name, code, type, weight, width, color, description, images = [], video } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [fabricRes] = await conn.query(
      `INSERT INTO fabrics (name, code, type, weight, width, color, description, video_url) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, code, type, weight, width, color, description, video || null]
    );
    const fabricId = fabricRes.insertId;

    for (let i = 0; i < images.length; i++) {
      await conn.query(
        'INSERT INTO fabric_images (fabric_id, url, sort_order) VALUES (?, ?, ?)',
        [fabricId, images[i], i]
      );
    }

    await conn.query(
      'INSERT INTO stock (fabric_id, price, cost_price, wholesale_price, retail_price, currency, stock_qty, stock_rolls, min_order) VALUES (?, 0, 0, 0, 0, "USD", 0, 0, 1)',
      [fabricId]
    );

    await conn.commit();
    res.status(201).json({ id: fabricId, message: 'Kumaş başarıyla eklendi' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ── Kumaş Düzenleme ──
app.put('/api/fabrics/:id', requireAdmin, async (req, res) => {
  const { name, code, type, weight, width, color, description, images = [], video } = req.body;
  const fabricId = req.params.id;
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    await conn.query(
      `UPDATE fabrics SET name=?, code=?, type=?, weight=?, width=?, color=?, description=?, video_url=? WHERE id=?`,
      [name, code, type, weight, width, color, description, video || null, fabricId]
    );

    if (images.length > 0) {
      await conn.query('DELETE FROM fabric_images WHERE fabric_id = ?', [fabricId]);
      for (let i = 0; i < images.length; i++) {
        await conn.query(
          'INSERT INTO fabric_images (fabric_id, url, sort_order) VALUES (?, ?, ?)',
          [fabricId, images[i], i]
        );
      }

      // Yeni görseller yüklendiğinde CLIP vektörlerini de otomatik yeniden üret:
      try {
        const embeddings = [];
        for (let i = 0; i < images.length; i++) {
          const vec = await generateImageEmbedding(images[i]);
          if (vec) embeddings.push({ sort_order: i, vector: vec });
        }
        if (embeddings.length > 0) {
          await conn.query('UPDATE fabrics SET embeddings=? WHERE id=?', [
            JSON.stringify(embeddings),
            fabricId
          ]);
        }
      } catch (embErr) {
        console.error("Embedding güncellenirken hata (düzenleme devam etti):", embErr);
      }
    }

    await conn.commit();
    res.json({ success: true });
  } catch (err) {
    await conn.rollback();
    console.error("Kumaş güncelleme hatası:", err);
    res.status(500).json({ error: "Kumaş güncellenemedi." });
  } finally {
    conn.release();
  }
});

// ── Kumaş Silme ──
app.delete('/api/fabrics/:id', requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM fabrics WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Görüntülenme Sayısını Artırma ──
app.post('/api/fabrics/:id/view', async (req, res) => {
  try {
    await pool.query('UPDATE fabrics SET view_count = view_count + 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Stokları Çekme ──
app.get('/api/stock', requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.*, f.name as fabricName, f.code as fabricCode 
      FROM stock s 
      JOIN fabrics f ON s.fabric_id = f.id
    `);
    const result = rows.map((s) => ({
      fabricId: s.fabric_id,
      fabricCode: s.fabricCode,
      fabricName: s.fabricName,
      costPrice: Number(s.cost_price),
      wholesalePrice: Number(s.wholesale_price),
      retailPrice: Number(s.retail_price),
      currency: s.currency,
      stock: s.stock_qty,
      stockRolls: s.stock_rolls,
      minOrder: s.min_order,
      updatedAt: s.updated_at,
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Stok Güncelleme ──
app.put('/api/stock/:fabricId', requireAdmin, async (req, res) => {
  const { costPrice, wholesalePrice, retailPrice, currency, stock, stockRolls, minOrder } = req.body;
  try {
    await pool.query(
      `UPDATE stock SET cost_price=?, wholesale_price=?, retail_price=?, currency=?, stock_qty=?, stock_rolls=?, min_order=? WHERE fabric_id=?`,
      [costPrice, wholesalePrice, retailPrice, currency, stock, stockRolls, minOrder, req.params.fabricId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Teklif Talebi Gönderme Endpoint'i ──
app.post('/api/quotes', async (req, res) => {
  const { id, firstName, lastName, company, email, phone, fabric, quantity, message, type, fabrics } = req.body;

  try {
    // 1. MySQL'e Kaydet
    await pool.query(
      `INSERT INTO quote_messages (id, first_name, last_name, company, email, phone, fabric, quantity, message, type, fabrics_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id || String(Date.now()), firstName, lastName, company, email, phone, fabric, quantity, message, type, JSON.stringify(fabrics || [])]
    );

    // 2. E-posta Bildirimi (Resend API)
    fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Cofem Web Teklif <onboarding@resend.dev>',
        to: [NOTIFY_EMAIL],
        reply_to: email,
        subject: `🧵 Yeni Teklif Talebi: ${firstName} ${lastName} (${fabric || 'Genel'})`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 24px; color: #222; background-color: #faf9f6; border-radius: 8px;">
            <h2 style="color: #b89047; border-bottom: 2px solid #b89047; padding-bottom: 8px; margin-top: 0;">
              Yeni Teklif / İletişim Talebi
            </h2>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-top: 12px;">
              <tr><td style="padding: 6px 0; font-weight: bold; width: 140px;">Talep Türü:</td><td>${type || 'Teklif Talebi'}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Müşteri:</td><td>${firstName} ${lastName}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Firma:</td><td>${company || '-'}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">E-posta:</td><td><a href="mailto:${email}">${email}</a></td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Telefon:</td><td>${phone || '-'}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">İlgilenilen Kumaş:</td><td>${fabric || '-'}</td></tr>
              <tr><td style="padding: 6px 0; font-weight: bold;">Miktar:</td><td>${quantity || '-'}</td></tr>
            </table>
            ${fabrics && fabrics.length > 0 ? `
            <div style="margin-top: 16px; padding: 12px; background: #fff; border: 1px solid #e8dfc8; border-radius: 4px;">
              <strong>Talep Edilen Kumaşlar (${fabrics.length} adet):</strong>
              <ul style="margin: 8px 0 0 20px; padding: 0;">
                ${fabrics.map((f) => `<li>${f}</li>`).join('')}
              </ul>
            </div>
            ` : ''}
            <div style="margin-top: 16px; padding: 12px; background: #fff; border-left: 4px solid #b89047; border-radius: 4px;">
              <strong>Müşteri Notu:</strong><br />
              ${message ? message.replace(/\n/g, '<br />') : 'Not bırakılmadı.'}
            </div>
          </div>
        `,
      }),
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          console.error('❌ Resend E-posta Hatası:', data);
        } else {
          console.log('✅ Resend E-posta Gönderildi:', data.id);
        }
      })
      .catch((err) => console.error('Resend İstek Hatası:', err));
    // 3. Meta Cloud API WhatsApp Bildirimi
    // Uluslararası telefon numarasını WhatsApp formatına uyarla
    let cleanPhone = (phone || '').replace(/\D/g, ''); // Rakam dışındaki tüm karakterleri temizle

    if (cleanPhone.startsWith('00')) {
      cleanPhone = cleanPhone.substring(2); // 0049... -> 49...
    } else if (cleanPhone.startsWith('0') && cleanPhone.length === 11) {
      cleanPhone = '9' + cleanPhone; // Türkiye içi 05xx -> 905xx
    } else if (cleanPhone.length === 10 && cleanPhone.startsWith('5')) {
      cleanPhone = '90' + cleanPhone; // Türkiye içi 5xx -> 905xx
    }

    // Müşteriye tek tıkla yazabilmek için hazır selamlama bağlantısı
    const replyText = encodeURIComponent(
      `Hello ${firstName || ''}, thank you for reaching out to COFEM Tex World regarding ${fabric || 'fabrics'}.\n` +
      `Merhaba ${firstName || ''}, teklif talebiniz için iletişime geçiyoruz.`
    );

    const directChatUrl = cleanPhone 
      ? `https://wa.me/${cleanPhone}?text=${replyText}` 
      : 'Numara belirtilmedi';

    const waText = 
      `*🧵 YENİ TEKLİF TALEBİ / NEW INQUIRY*\n\n` +
      `*Müşteri / Name:* ${firstName || ''} ${lastName || ''}\n` +
      `*Firma / Company:* ${company || '-'}\n` +
      `*Telefon / Phone:* ${phone || '-'}\n` +
      `*E-posta / Email:* ${email || '-'}\n` +
      `*Kumaş / Fabric:* ${fabric || '-'}\n` +
      `*Miktar / Quantity:* ${quantity || '-'}\n` +
      `*Not / Note:* ${message || '-'}\n\n` +
      `📲 *Müşteriyle Doğrudan WhatsApp Sohbeti Başlat:*\n` +
      `${directChatUrl}`;

    fetch(`https://graph.facebook.com/v25.0/${META_PHONE_ID}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${META_WA_TOKEN}`,
        'Content-Type': 'application/json',
      },
            body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: TO_NUMBER,
        type: 'template',
        template: {
          name: 'yeni_teklif_bildirimi',
          language: { code: 'tr' },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: `${firstName || ''} ${lastName || ''}`.trim() || '-' },
                { type: 'text', text: company || '-' },
                { type: 'text', text: phone || '-' },
                { type: 'text', text: email || '-' },
                { type: 'text', text: fabric || '-' },
                { type: 'text', text: String(quantity || '-') },
                { type: 'text', text: message || '-' },
                { type: 'text', text: directChatUrl },
              ],
            },
          ],
        },
      }),
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          console.error('❌ Meta WhatsApp API Hatası:', data);
        } else {
          console.log('✅ Meta WhatsApp Mesajı Gönderildi:', data.messages?.[0]?.id);
        }
      })
      .catch((err) => console.error('Meta İstek Hatası:', err));

    // Müşteriye hemen onay dön (WhatsApp/Mail penceresi açılmaz)
    res.status(201).json({ success: true, message: 'Talebiniz başarıyla alındı.' });
  } catch (err) {
    console.error('Teklif Hatası:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── Teklifleri Listeleme (Admin İçin) ──
app.get('/api/quotes', requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM quote_messages ORDER BY created_at DESC');
    const result = rows.map((m) => ({
      id: m.id,
      timestamp: m.created_at,
      firstName: m.first_name,
      lastName: m.last_name,
      company: m.company,
      email: m.email,
      phone: m.phone,
      fabric: m.fabric,
      quantity: m.quantity,
      message: m.message,
      read: Boolean(m.is_read),
      type: m.type,
      fabrics: typeof m.fabrics_json === 'string' ? JSON.parse(m.fabrics_json) : m.fabrics_json,
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Teklifi Okundu İşaretleme ──
app.put('/api/quotes/:id/read', requireAdmin, async (req, res) => {
  try {
    await pool.query('UPDATE quote_messages SET is_read = TRUE WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Teklif Silme ──
app.delete('/api/quotes/:id', requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM quote_messages WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Backend API sunucusu http://localhost:${PORT} adresinde çalışıyor`);
});

app.post('/api/fabrics/search-by-image', async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "Görsel verisi gönderilmedi." });
    }

    // 1. Aranan fotoğrafın CLIP vektörünü üret
    const targetEmbedding = await generateImageEmbedding(imageBase64);
    if (!targetEmbedding) {
      return res.status(500).json({ error: "Görsel analiz edilemedi." });
    }

    // 2. Kumaşları ve embeddings verisini çek
    const [fabrics] = await pool.query(
      "SELECT id, name, code, type, weight, width, color, description, video_url, embeddings FROM fabrics"
    );

    // 3. Her kumaşın fabric_images tablosundaki görsellerini çekip benzerlik puanı hesapla
    const scoredFabrics = await Promise.all(
      fabrics.map(async (fabric) => {
        const [images] = await pool.query(
          "SELECT url FROM fabric_images WHERE fabric_id = ? ORDER BY sort_order ASC",
          [fabric.id]
        );

        let maxScore = 0;
        let embeddingsList = [];

        try {
          if (fabric.embeddings) {
            embeddingsList = typeof fabric.embeddings === 'string'
              ? JSON.parse(fabric.embeddings)
              : fabric.embeddings;
          }
        } catch {
          embeddingsList = [];
        }

        // Vektörler arasındaki benzerlikleri karşılaştır
        if (Array.isArray(embeddingsList) && embeddingsList.length > 0) {
          for (const item of embeddingsList) {
            const vec = item.vector || item;
            const sim = cosineSimilarity(targetEmbedding, vec);
            if (sim > maxScore) maxScore = sim;
          }
        }

        return {
          id: fabric.id,
          name: fabric.name,
          code: fabric.code,
          type: fabric.type,
          weight: fabric.weight,
          width: fabric.width,
          color: fabric.color,
          description: fabric.description,
          video: fabric.video_url,
          images: images.map((img) => img.url),
          similarity: parseFloat(maxScore.toFixed(3)),
        };
      })
    );

    // 4. Benzerlik puanına göre sırala
    scoredFabrics.sort((a, b) => b.similarity - a.similarity);

    const THRESHOLD = 0.83;
    const matches = scoredFabrics.filter((f) => f.similarity >= THRESHOLD);

    res.json({ success: true, matches });
  } catch (error) {
    console.error("Görsel arama hatası:", error);
    res.status(500).json({ error: "Arama sırasında bir hata oluştu." });
  }
});

// ─── COFEM AI Kumaş Canlandırma (Gemini 2.5 Flash Image — Nano Banana) ───
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MAX_AI_ATTEMPTS = 4; // TOPLAM hak — bir cihaz, bu kumaş için ömür boyu en fazla 4 kez üretim yapabilir, asla sıfırlanmaz

// Aynı kategori arka arkaya istense bile her seferinde farklı bir sahne/duruş/açı
// kullanılsın diye prompt'a eklenen kompozisyon varyasyonları. Son kullanılan
// varyasyon veritabanında tutulur, bir sonraki üretimde ondan FARKLI biri seçilir.
const SCENE_VARIANTS = [
  "front-facing shot on a tailor's dress form, soft diffused studio lighting",
  "three-quarter angle, worn by a model standing against a plain neutral backdrop, natural daylight",
  "flat-lay product photograph viewed from directly above on a neutral fabric surface",
  "close-up side-profile shot on a mannequin, dramatic directional studio lighting",
  "worn by a model in a candid walking pose, editorial fashion photography style",
  "hanging product shot on a clothing rail, minimalist white background",
  "back-view shot on a dress form, warm golden-hour style studio lighting",
  "worn by a seated model, three-quarter rear angle, soft window light",
];

function pickSceneVariant(lastVariant) {
  const choices = SCENE_VARIANTS.map((_, i) => i).filter((i) => i !== lastVariant);
  return choices[Math.floor(Math.random() * choices.length)];
}

// Bugünün tarihini MySQL DATE formatında (YYYY-MM-DD) döner.
function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

// Kalan hak sorgulama (toplam — kumaş + cihaz başına ÖMÜR BOYU limit, hiç sıfırlanmaz).
// Cihaz kimliği localStorage'da tutulduğu için tek başına güvenilmez (temizlenebilir,
// gizli sekmede sıfırlanabilir) — bu yüzden aynı kumaş için aynı IP'den daha önce
// yapılmış TÜM denemelerin toplamını da hesaba katıyoruz ve ikisinin büyük olanını
// gösteriyoruz.
app.get("/api/fabrics/:id/visual-usage", async (req, res) => {
  const fabricId = req.params.id;
  const deviceId = req.header("X-Device-Id");
  if (!deviceId) return res.status(400).json({ error: "Cihaz kimliği eksik." });
  const ip = getClientIp(req);

  try {
    const [deviceRows] = await pool.query(
      "SELECT count FROM ai_generation_usage WHERE fabric_id = ? AND device_id = ?",
      [fabricId, deviceId]
    );
    const deviceUsed = deviceRows[0]?.count ?? 0;

    const [ipRows] = await pool.query(
      "SELECT COALESCE(SUM(count), 0) AS total FROM ai_generation_usage WHERE fabric_id = ? AND ip_address = ?",
      [fabricId, ip]
    );
    const ipUsed = Number(ipRows[0]?.total ?? 0);

    const used = Math.min(Math.max(deviceUsed, ipUsed), MAX_AI_ATTEMPTS);
    res.json({ used, max: MAX_AI_ATTEMPTS });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/generate-fabric-showcase", async (req, res) => {
  const { fabricImageBase64, categoryLabel, fabricName, fabricId } = req.body;
  const deviceId = req.header("X-Device-Id");

  if (!fabricImageBase64) {
    return res.status(400).json({ success: false, error: "Kumaş görseli gereklidir." });
  }
  if (!fabricId || !deviceId) {
    return res.status(400).json({ success: false, error: "Kumaş veya cihaz kimliği eksik." });
  }
  if (!GEMINI_API_KEY) {
    return res.status(500).json({ success: false, error: "Sunucu yapılandırma hatası (API key eksik)." });
  }

  const ip = getClientIp(req);
  const conn = await pool.getConnection();
  try {
    // 1. AŞAMA: Hak kontrolü (satır kilitli). Bu kumaş + cihaz için TOPLAM sayaç — asla sıfırlanmaz.
    await conn.beginTransaction();
    const [rows] = await conn.query(
      "SELECT count, last_variant FROM ai_generation_usage WHERE fabric_id = ? AND device_id = ? FOR UPDATE",
      [fabricId, deviceId]
    );
    const row = rows[0];
    const today = todayDate();
    const effectiveCount = row?.count ?? 0;
    const lastVariant = row?.last_variant ?? null;

    // Aynı kumaş için aynı IP'den (farklı device_id'ler dahil) şimdiye kadar yapılmış
    // TÜM denemelerin toplamı. Biri localStorage'ı temizleyip yeni bir cihaz kimliğiyle
    // gelse bile, aynı IP üzerinden daha önce kullanılmış haklar bu toplama dahil olur.
    const [ipRows] = await conn.query(
      "SELECT COALESCE(SUM(count), 0) AS total FROM ai_generation_usage WHERE fabric_id = ? AND ip_address = ? FOR UPDATE",
      [fabricId, ip]
    );
    const ipCount = Number(ipRows[0]?.total ?? 0);

    if (effectiveCount >= MAX_AI_ATTEMPTS || ipCount >= MAX_AI_ATTEMPTS) {
      await conn.rollback();
      return res.status(429).json({ success: false, error: "Bu kumaş için deneme hakkınız doldu (4/4 kullanıldı). Bu kumaş için tekrar görsel oluşturma hakkınız bulunmuyor." });
    }

    // 2. AŞAMA: Gemini 2.5 Flash Image'a kumaş görselini birebir gönderip o dokuyla
    // seçilen kategoride, her seferinde farklı bir sahne/duruşla bir ürün görseli ürettiriyoruz.
    const variantIndex = pickSceneVariant(lastVariant);
    const scene = SCENE_VARIANTS[variantIndex];
    const cleanBase64 = fabricImageBase64.replace(/^data:image\/\w+;base64,/, "");
    const prompt =
      `Using the exact fabric texture, weave, color and pattern shown in the attached reference image ` +
      `(fabric name: "${fabricName}"), generate a photorealistic high-end catalog product photograph of a ${categoryLabel} ` +
      `made entirely from this fabric. Preserve the fabric's exact pattern, texture and color faithfully — ` +
      `do not invent a different design. Composition: ${scene}. 8k, professional fashion/product photography.`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: "image/jpeg", data: cleanBase64 } },
              ],
            },
          ],
          // Yüksek temperature, aynı prompt tekrar gönderilse bile görsel çeşitliliği artırır.
          generationConfig: { temperature: 1.1 },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("Gemini API hatası:", errText);
      await conn.rollback();
      return res.status(502).json({ success: false, error: "Görsel oluşturulamadı. Lütfen tekrar deneyin." });
    }

    const geminiData = await geminiRes.json();
    const imagePart = geminiData?.candidates?.[0]?.content?.parts?.find(
      (p) => p.inline_data || p.inlineData
    );
    const inlineData = imagePart?.inline_data || imagePart?.inlineData;

    if (!inlineData?.data) {
      await conn.rollback();
      return res.status(502).json({ success: false, error: "AI görsel üretemedi. Lütfen tekrar deneyin." });
    }

    // 3. AŞAMA: Toplam hakkı artır, kullanılan varyasyonu, IP'yi ve son kullanım tarihini kaydet, commit et.
    const newCount = effectiveCount + 1;
    await conn.query(
      `INSERT INTO ai_generation_usage (fabric_id, device_id, count, last_reset_date, last_variant, ip_address)
       VALUES (?, ?, 1, ?, ?, ?)
       ON DUPLICATE KEY UPDATE count = ?, last_reset_date = ?, last_variant = ?, ip_address = ?`,
      [fabricId, deviceId, today, variantIndex, ip, newCount, today, variantIndex, ip]
    );
    await conn.commit();

    const mime = inlineData.mime_type || inlineData.mimeType || "image/png";
    return res.json({
      success: true,
      imageUrl: `data:${mime};base64,${inlineData.data}`,
      remaining: MAX_AI_ATTEMPTS - newCount,
    });
  } catch (error) {
    await conn.rollback();
    console.error("Endpoint Hatası:", error);
    return res.status(500).json({ success: false, error: error.message });
  } finally {
    conn.release();
  }
});

// ── robots.txt ──
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(
    "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: https://www.cofemexport.com/sitemap.xml\n"
  );
});
app.use(express.static(path.join(__dirname, 'dist')));

app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});
