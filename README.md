# Control de Cocina — Ingresos y Gastos (COP)

Dashboard web enfocado 100% en cocina para registrar **ingresos** y **gastos** de productos (cantidad + valor en pesos colombianos), con catálogo editable, gráficas interactivas, exportación a Excel/CSV y sincronización en vivo por internet.

Hay dos formas de publicarlo:

| Versión | Comando de build | Datos | ¿Quién la usa? |
| --- | --- | --- | --- |
| **Real (privada)** | `npm run build` | Tu Supabase, con inicio de sesión | Tú y la empleada |
| **Demo (pública)** | `npm run build:demo` | Ficticios, solo lectura | Cualquier visitante |

## 1. Probarlo en tu computadora

```bash
npm install
npm run dev        # versión real
npm run dev:demo   # demo pública de solo lectura
```

Sin claves de Supabase, la versión real funciona en **modo local** (guarda en el navegador).

---

## 2. Base de datos segura con Supabase

1. Crea un proyecto gratis en [supabase.com](https://supabase.com).
2. En **SQL Editor** ejecuta [`supabase/schema.sql`](./supabase/schema.sql) (crea las tablas y el catálogo inicial).
3. Abre [`supabase/security.sql`](./supabase/security.sql), **cambia los dos correos** por el tuyo y el de la empleada, y ejecútalo.
4. En **Authentication → Sign In / Providers → Email**, desactiva **Allow new users to sign up**.
5. En **Authentication → Users → Add user → Create new user**, crea los dos usuarios con esos mismos correos, una contraseña segura y **Auto Confirm User** marcado.
6. En **Project Settings → API** copia la **Project URL** y la **anon / publishable key** a un archivo `.env` (basado en `.env.example`).

### ¿Por qué es seguro?
- Los visitantes sin login **no tienen ningún permiso** sobre las tablas.
- Con login, solo pueden leer o escribir los correos que estén en la tabla `kitchen_members`.
- El registro público de usuarios está desactivado, así que nadie puede crearse una cuenta.
- La clave `anon / publishable` está pensada para ir en la página: sin un usuario autorizado no sirve para nada. **Nunca** pongas la clave `service_role` / `secret` en la app.

Para agregar o quitar personas: crea o borra el usuario en **Authentication → Users** y agrega o quita su correo en `kitchen_members`.

---

## 3. Publicar en internet (Vercel)

Importa el repositorio de GitHub en [vercel.com](https://vercel.com) **dos veces**, una por versión:

- **Real:** Build Command `npm run build`. Variables de entorno: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
- **Demo:** Build Command `npm run build:demo`. **Sin** variables de entorno.

En ambos: Framework Preset **Vite**, Output Directory `dist`.
