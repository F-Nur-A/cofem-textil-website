export interface Fabric {
  id: number;
  name: string;
  code: string;
  type: string;
  weight: string;
  width: string;
  color: string;
  description: string;
  images: string[];   // first image is the primary/cover
  video?: string;     // optional YouTube embed or direct video URL
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StockItem {
  fabricId: number;
  fabricCode: string;
  fabricName: string;
  costPrice: number;
  wholesalePrice: number;
  retailPrice: number;
  currency: string;
  stock: number;
  stockRolls: number;
  minOrder: number;
  updatedAt: string;
}

export interface QuoteMessage {
  id: string;
  timestamp: string;
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  fabric: string;       // single fabric name, or "Toplu Teklif" for bulk
  quantity: string;
  message: string;
  read: boolean;
  type: "single" | "bulk";
  fabrics?: string[];   // fabric names for bulk requests
}
