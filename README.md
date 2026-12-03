# Control de Cocina — Ingresos y Gastos (COP)

Dashboard web enfocado 100% en cocina para registrar **ingresos** y **gastos** de productos (cantidad + valor en pesos colombianos), con catálogo editable, gráficas interactivas, exportación a Excel/CSV y sincronización en vivo por internet.

## 1. Probarlo en tu computadora ahora mismo

```bash
npm install
npm run dev
```

Abre la dirección que aparece en consola (normalmente `http://localhost:5173`). Funciona de inmediato en **Modo Local**.

---

## 2. Conectarlo a internet gratis (para verlo desde cualquier lugar)

### Paso A — Base de datos en vivo con Supabase (gratis)
1. Crea una cuenta gratuita en [supabase.com](https://supabase.com) y crea un proyecto nuevo.
2. En el menú izquierdo entra a **SQL Editor**, pega el contenido de [`supabase/schema.sql`](./supabase/schema.sql) y presiona **Run**.
3. Ve a **Project Settings → API** y copia:
   - **Project URL**
   - **anon public key**
4. Puedes pegar esas dos claves directamente en el botón **Modo Local** arriba a la derecha dentro de la app, o guardarlas en un archivo `.env` basado en `.env.example`:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_anon_aqui
VITE_ACCESS_PIN=cocina2026
```

### Paso B — Publicarlo en internet gratis (Vercel o Netlify)
1. Sube esta carpeta a un repositorio en GitHub (o arrástrala en Vercel/Netlify).
2. En las **Environment Variables** del servicio, agrega `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y (opcional) `VITE_ACCESS_PIN`.
3. ¡Listo! Te dará un enlace `https://...` que la empleada puede abrir en la computadora y tú puedes consultar en vivo desde tu celular en cualquier lugar.
