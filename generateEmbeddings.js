import mysql from 'mysql2/promise';
import { generateImageEmbedding } from './embeddingService.js';

async function run() {
  const db = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '123456789',
    database: 'cofem_textile'
  });

  console.log("Veritabanına bağlanıldı. Kumaşlar ve görseller taranıyor...");

  const [fabrics] = await db.query("SELECT id, name FROM fabrics");

  for (const fabric of fabrics) {
    console.log(`\n--------------------------------------------`);
    console.log(`--> [${fabric.name}] (ID: ${fabric.id}) için görseller taranıyor...`);

    const [images] = await db.query(
      "SELECT id, url, sort_order FROM fabric_images WHERE fabric_id = ? ORDER BY sort_order ASC",
      [fabric.id]
    );

    console.log(`    Bulunan görsel sayısı: ${images.length}`);

    if (images.length === 0) {
      console.log(`    ⚠️ Görsel yok, atlanıyor.`);
      continue;
    }

    const embeddings = [];

    for (let i = 0; i < images.length; i++) {
      const imgUrl = images[i].url;
      console.log(`    Fotoğraf ${i + 1}/${images.length} işleniyor (Görsel ID: ${images[i].id})...`);

      try {
        const vector = await generateImageEmbedding(imgUrl);
        if (vector && Array.isArray(vector) && vector.length > 0) {
          embeddings.push({ sort_order: images[i].sort_order, vector });
          console.log(`    ✓ Vektör başarıyla çıkarıldı (Boyut: ${vector.length})`);
        } else {
          console.log(`    ❌ Vektör çıkarılamadı veya boş döndü!`);
        }
      } catch (embErr) {
        console.error(`    ❌ Model çalıştırma hatası:`, embErr.message || embErr);
      }
    }

    if (embeddings.length > 0) {
      const jsonStr = JSON.stringify(embeddings);
      console.log(`    💾 Veritabanına yazılıyor... (Karakter uzunluğu: ${jsonStr.length})`);
      
      const [result] = await db.query("UPDATE fabrics SET embeddings = ? WHERE id = ?", [
        jsonStr,
        fabric.id
      ]);
      console.log(`    ✅ Güncelleme sonucu: Etkilenen satır sayısı = ${result.affectedRows}`);
    } else {
      console.log(`    ⚠️ Bu kumaş için hiç geçerli vektör üretilemediği için veritabanı güncellenmedi!`);
    }
  }

  await db.end();
  console.log("\nİşlem sona erdi.");
  process.exit(0);
}

run().catch((err) => {
  console.error("Kritik Hata:", err);
  process.exit(1);
});