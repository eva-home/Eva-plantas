// EVA · identifica una planta con Pl@ntNet para "Agregar planta".
// La clave vive SOLO como secreto de Supabase (PLANTNET_API_KEY). Nunca la escribas aquí.
// Necesita haber corrido supabase-identificar.sql (límite de uso por persona).

const ORIGENES = ["https://eva-home.github.io", "http://localhost:8765"];
const MAX_BYTES = 4 * 1024 * 1024;

Deno.serve(async (req: Request) => {
  const origen = req.headers.get("Origin") ?? "";
  const cors: Record<string, string> = {
    "Access-Control-Allow-Origin": ORIGENES.includes(origen) ? origen : ORIGENES[0],
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  const responder = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return responder(405, { error: "metodo" });

  const clave = Deno.env.get("PLANTNET_API_KEY");
  const url = Deno.env.get("SUPABASE_URL");
  if (!clave || !url) return responder(500, { error: "configuracion" });

  const auth = req.headers.get("Authorization") ?? "";
  const apikey = req.headers.get("apikey") ?? "";
  if (!auth.startsWith("Bearer ") || !apikey) return responder(401, { error: "sesion" });

  if (Number(req.headers.get("content-length") ?? "0") > MAX_BYTES + 100_000) return responder(413, { error: "foto" });

  try {
    // 1) La foto: una sola, JPG o PNG
    let foto: FormDataEntryValue | null = null;
    try { foto = (await req.formData()).get("images"); } catch { /* se responde abajo */ }
    if (!(foto instanceof File) || !foto.size || foto.size > MAX_BYTES || !["image/jpeg", "image/png"].includes(foto.type)) {
      return responder(400, { error: "foto" });
    }

    // 2) El límite. Se llama con la sesión de la persona: la base de datos la valida y descuenta un uso
    const uso = await fetch(`${url}/rest/v1/rpc/eva_identificar_usar`, {
      method: "POST",
      headers: { Authorization: auth, apikey, "Content-Type": "application/json" },
      body: "{}",
      signal: AbortSignal.timeout(10_000),
    });
    if (uso.status === 401 || uso.status === 403) return responder(401, { error: "sesion" });
    if (!uso.ok) { console.error("limite", uso.status); return responder(500, { error: "limite" }); }
    const quedan = Number(await uso.json());
    if (quedan === -1) return responder(429, { error: "limite_persona" });
    if (quedan < 0) return responder(429, { error: "limite_total" });

    // 3) Pl@ntNet
    const envio = new FormData();
    envio.append("images", foto, "planta.jpg");
    envio.append("organs", "auto");
    const q = new URLSearchParams({ "api-key": clave, lang: "es", "nb-results": "5", "include-related-images": "true" });
    const r = await fetch(`https://my-api.plantnet.org/v2/identify/all?${q}`, {
      method: "POST", body: envio, signal: AbortSignal.timeout(25_000),
    });
    if (r.status === 404) return responder(200, { results: [], quedan });
    if (r.status === 429) return responder(429, { error: "limite_total" });
    if (!r.ok) { console.error("plantnet", r.status); return responder(502, { error: "servicio" }); }
    const d = await r.json();
    return responder(200, { results: (d.results ?? []).slice(0, 5), quedan });
  } catch (e) {
    // Solo el tipo de error: el mensaje podría incluir la dirección con la clave
    console.error("eva-identificar", e instanceof Error ? e.name : "error");
    return responder(502, { error: "servicio" });
  }
});
