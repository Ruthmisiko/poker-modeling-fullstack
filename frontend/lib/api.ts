const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function readError(r: Response) {
  let msg = `HTTP ${r.status}`;
  try {
    const data = await r.json();
    if (data?.detail) msg = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail);
  } catch { /* ignore */ }
  throw new Error(msg);
}

export async function fetchHandHistory() {
  const r = await fetch(`${API}/hands`, { cache: "no-store" });
  if (!r.ok) await readError(r);
  return r.json();
}

export async function postNewHand(data: {
  dealer: number; stacks: number; hands: string[]; actions: string; board: string[];
}) {
  const r = await fetch(`${API}/hands`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!r.ok) await readError(r);     // <-- important
  return r.json();
}
