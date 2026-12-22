// Contador anónimo de pulsaciones en «Llamar» y «WhatsApp».
// Solo guarda sumas por día, página, botón y origen: ni IP, ni cookies, ni datos del visitante.
import { DurableObject } from 'cloudflare:workers';

// SHA-256 de la clave que abre el resumen (la clave no se guarda en el repositorio).
const CLAVE_SHA256 = '454034c9ceb8ff504e4eb08c4002246b14accd5ff5cfb9d8b355ebd3e0d8aa74';
const BOTONES = ['llamar', 'whatsapp'];
const CLINICAS = ['padilla', 'carabanchel'];
const ORIGENES = ['anuncio', 'web'];

export class Contador extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec(`CREATE TABLE IF NOT EXISTS pulsaciones (
      dia TEXT, clinica TEXT, pagina TEXT, boton TEXT, origen TEXT, total INTEGER,
      PRIMARY KEY (dia, clinica, pagina, boton, origen))`);
  }

  sumar(dia, clinica, pagina, boton, origen) {
    this.ctx.storage.sql.exec(
      `INSERT INTO pulsaciones VALUES (?, ?, ?, ?, ?, 1)
       ON CONFLICT DO UPDATE SET total = total + 1`,
      dia, clinica, pagina, boton, origen);
  }

  resumen(desde) {
    return this.ctx.storage.sql.exec(
      'SELECT * FROM pulsaciones WHERE dia >= ? ORDER BY dia DESC, total DESC', desde).toArray();
  }
}

async function sha256(texto) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

async function apuntar(request, env, url) {
  if (request.headers.get('Origin') !== url.origin) return new Response(null, { status: 403 });
  let d;
  try { d = JSON.parse((await request.text()).slice(0, 500)); } catch { return new Response(null, { status: 400 }); }
  const pagina = String(d?.pagina ?? '');
  if (!BOTONES.includes(d?.boton) || !CLINICAS.includes(d.clinica) || !ORIGENES.includes(d.origen)
    || !/^\/[a-z0-9\/-]{0,80}$/.test(pagina)) return new Response(null, { status: 400 });
  // Solo páginas que existen, para que nadie llene el contador con direcciones inventadas.
  const existe = await env.ASSETS.fetch(new URL(pagina, url), { method: 'HEAD' });
  if (existe.status !== 200) return new Response(null, { status: 400 });
  const dia = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Madrid' });
  await env.CONTADOR.getByName('web').sumar(dia, d.clinica, pagina, d.boton, d.origen);
  return new Response(null, { status: 204 });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/contar' && request.method === 'POST') return apuntar(request, env, url);
    if (url.pathname === '/contar/resumen') {
      if (await sha256(url.searchParams.get('clave') ?? '') !== CLAVE_SHA256) return new Response('No autorizado', { status: 403 });
      const filas = await env.CONTADOR.getByName('web').resumen(url.searchParams.get('desde') ?? '');
      return Response.json(filas, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
    }
    return env.ASSETS.fetch(request);
  },
};
