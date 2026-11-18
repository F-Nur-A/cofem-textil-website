import type { Fabric, StockItem, QuoteMessage } from "./types";

const API_URL = "http://localhost:5000/api";

function authHeaders(): HeadersInit {
  const token = sessionStorage.getItem("cofem-admin-token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ─── Fabric CRUD (MySQL API) ──────────────────────────────────
export async function getFabrics(): Promise<Fabric[]> {
  try {
    const res = await fetch(`${API_URL}/fabrics`);
    if (!res.ok) throw new Error("Kumaşlar yüklenemedi");
    return await res.json();
  } catch (err) {
    console.error("API Bağlantı Hatası:", err);
    return [];
  }
}

export async function addFabric(
  fabric: Omit<Fabric, "id" | "viewCount" | "createdAt" | "updatedAt">
): Promise<void> {
  await fetch(`${API_URL}/fabrics`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(fabric),
  });
}

export async function updateFabric(id: number, updates: Partial<Fabric>): Promise<void> {
  await fetch(`${API_URL}/fabrics/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(updates),
  });
}

export async function deleteFabric(id: number): Promise<void> {
  await fetch(`${API_URL}/fabrics/${id}`, { method: "DELETE", headers: authHeaders() });
}

export async function incrementViewCount(id: number): Promise<void> {
  await fetch(`${API_URL}/fabrics/${id}/view`, { method: "POST" });
}

// ─── Arama Filtresi (Yalnızca Kumaş Adı ve Kumaş Tipi) ─────────
export function searchFabrics(fabrics: Fabric[], query: string, type?: string): Fabric[] {
  const q = query.trim().toLowerCase();
  return fabrics.filter((f) => {
    const matchType = !type || type === "Tümü" || f.type === type;
    const matchQuery =
      !q ||
      f.name?.toLowerCase().includes(q) ||
      f.type?.toLowerCase().includes(q);
    return matchType && matchQuery;
  });
}

// ─── Stock CRUD ───────────────────────────────────────────────
export async function getStock(): Promise<StockItem[]> {
  try {
    const res = await fetch(`${API_URL}/stock`, { headers: authHeaders() });
    if (!res.ok) throw new Error("Stok bilgisi alınamadı");
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

export async function updateStock(fabricId: number, updates: Partial<StockItem>): Promise<void> {
  await fetch(`${API_URL}/stock/${fabricId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(updates),
  });
}

// ─── Messages CRUD ────────────────────────────────────────────
export async function getMessages(): Promise<QuoteMessage[]> {
  try {
    const res = await fetch(`${API_URL}/quotes`, { headers: authHeaders() });
    if (!res.ok) throw new Error("Mesajlar alınamadı");
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

export async function addMessage(
  msg: Omit<QuoteMessage, "id" | "timestamp" | "read">
): Promise<void> {
  await fetch(`${API_URL}/quotes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(msg),
  });
}

export async function markMessageRead(id: string): Promise<void> {
  await fetch(`${API_URL}/quotes/${id}/read`, { method: "PUT", headers: authHeaders() });
}

export async function deleteMessage(id: string): Promise<void> {
  await fetch(`${API_URL}/quotes/${id}`, { method: "DELETE", headers: authHeaders() });
}

// ─── Auth ─────────────────────────────────────────────────────
export async function checkAdminPassword(pw: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      sessionStorage.setItem("cofem-admin-token", data.token);
      return true;
    }
    return false;
  } catch (err) {
    console.error("Giriş hatası:", err);
    return false;
  }
}
