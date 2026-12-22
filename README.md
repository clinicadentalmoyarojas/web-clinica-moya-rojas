# Web de Clínica Dental Moya Rojas

Web estática (HTML + CSS) publicada en Cloudflare (Workers, con archivos estáticos).

- `index.html` – portada
- `clinica-barrio-salamanca/` – clínica de Calle de Padilla 71
- `clinica-carabanchel/` – clínica de Calle Félix López 2
- `aviso-legal/`, `privacidad/` – textos legales
- `assets/` – estilos y script del menú
- `img/` – fotografías optimizadas (WebP)
- `_redirects`, `_headers` – configuración de Cloudflare (Workers, con archivos estáticos)

Cloudflare (Workers, con archivos estáticos): sin comando de compilación; directorio de salida `/`.

## Medición (sin cookies)

- `worker.js` + `wrangler.jsonc` – contador anónimo de pulsaciones en «Llamar» y «WhatsApp» (suma por día, página, botón y origen).
- Si la dirección lleva `?o=anuncio` (o el `gclid` de Google Ads), el WhatsApp se abre con «he visto su anuncio» y la pulsación cuenta como anuncio.
- Resumen: `/contar/resumen?clave=…&desde=AAAA-MM-DD`.
