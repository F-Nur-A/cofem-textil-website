import { pipeline, RawImage } from '@xenova/transformers';

let extractor = null;

// Modeli ilk seferde belleğe yükle
async function getExtractor() {
  if (!extractor) {
    extractor = await pipeline('image-feature-extraction', 'Xenova/clip-vit-base-patch32');
  }
  return extractor;
}

// Base64 veya URL'den RawImage nesnesi oluşturan yardımcı fonksiyon
async function toRawImage(input) {
  if (typeof input === 'string' && input.startsWith('data:image')) {
    // data:image/jpeg;base64, kısmını ayıkla
    const base64Data = input.split(',')[1];
    const buffer = Buffer.from(base64Data, 'base64');
    const blob = new Blob([buffer]);
    return await RawImage.fromBlob(blob);
  }
  return await RawImage.read(input);
}

// Görselden embedding (vektör) üreten ana fonksiyon
export async function generateImageEmbedding(imageInput) {
  try {
    const pipe = await getExtractor();
    const image = await toRawImage(imageInput);
    
    const output = await pipe(image);
    // Vektörü standart dizi formatına çevir
    return Array.from(output.data);
  } catch (error) {
    console.error("Vektör üretim hatası:", error.message || error);
    return null;
  }
}

// İki vektör arasındaki Cosine Similarity (Kosinüs Benzerliği) hesabı
export function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}