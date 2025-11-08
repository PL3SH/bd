# 🚀 Quick Start Guide - Project Manager

Esta guía te ayudará a poner en marcha la aplicación en **menos de 10 minutos**.

---

## ✅ Pasos Rápidos

### 1. Crear cuenta en Supabase (2 minutos)

1. Ve a [supabase.com](https://supabase.com)
2. Click en **"Start your project"**
3. Crea una cuenta (puedes usar GitHub)
4. Click en **"New Project"**
5. Completa:
   - **Name**: `project-manager`
   - **Database Password**: (guarda esta contraseña)
   - **Region**: Elige el más cercano
   - Click en **"Create new project"**
6. Espera 2 minutos mientras se crea tu proyecto ☕

---

### 2. Configurar la Base de Datos (3 minutos)

1. En tu proyecto de Supabase, ve a **SQL Editor** (menú lateral)
2. Click en **"New Query"**
3. Copia **TODO** el contenido del archivo `supabase-setup.sql`
4. Pégalo en el editor
5. Click en **"Run"** (o presiona `Ctrl + Enter`)
6. ✅ Deberías ver "Success. No rows returned"

---

### 3. Configurar Autenticación (1 minuto)

1. Ve a **Authentication** > **Providers** en el menú lateral
2. Asegúrate de que **Email** esté habilitado (ON)
3. **(Opcional)** Para desarrollo más rápido:
   - Ve a **Authentication** > **Settings**
   - Desactiva **"Enable email confirmations"**
   - Esto te permite probar sin confirmar emails

---

### 4. Obtener Credenciales (1 minuto)

1. Ve a **Settings** (⚙️) > **API**
2. Copia dos valores:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGc...` (es una clave larga)

---

### 5. Configurar la Aplicación (1 minuto)

1. Abre el archivo: `src/js/services/supabaseClient.js`
2. Reemplaza las líneas 14 y 15:

```javascript
const SUPABASE_URL = 'https://tu-proyecto.supabase.co'; // ← Pega tu URL aquí
const SUPABASE_ANON_KEY = 'eyJhbGc...'; // ← Pega tu anon key aquí
```

3. Guarda el archivo

---

### 6. Ejecutar la Aplicación (1 minuto)

#### Opción A: Servidor Simple con Python

```bash
# Navega a la carpeta del proyecto
cd gestion_base_dedatos

# Inicia servidor (Python 3)
python -m http.server 8000 --directory src

# O con Python 2
python -m SimpleHTTPServer 8000
```

#### Opción B: Servidor Simple con Node.js

```bash
# Instala http-server globalmente (una sola vez)
npm install -g http-server

# Inicia servidor
cd gestion_base_dedatos
http-server src -p 8000
```

#### Opción C: Abrir directamente (puede tener problemas de CORS)

```bash
# Windows
start src/index.html

# macOS
open src/index.html

# Linux
xdg-open src/index.html
```

---

### 7. ¡Usar la Aplicación! 🎉

1. Abre tu navegador en: **http://localhost:8000**
2. Click en **"Regístrate aquí"**
3. Crea una cuenta con email y contraseña
4. Inicia sesión
5. ¡Empieza a crear proyectos y tareas!

---

## 🎯 Primera Prueba

### Crear tu primer proyecto

1. Click en **"Nuevo Proyecto"**
2. Completa:
   - **Nombre**: "Mi Primer Proyecto"
   - **Descripción**: "Proyecto de prueba"
   - **Estado**: Active
3. Click en **"Crear Proyecto"**

### Crear tu primera tarea

1. Click en **"Ver Detalles"** en tu proyecto
2. Click en **"Nueva Tarea"**
3. Completa:
   - **Nombre**: "Mi Primera Tarea"
   - **Descripción**: "Tarea de prueba"
   - **Prioridad**: Normal
4. Click en **"Crear Tarea"**

---

## 🐛 Solución de Problemas Rápida

### ❌ Error: "Invalid API Key"
- **Solución**: Verifica que hayas copiado correctamente la URL y la anon key en `supabaseClient.js`

### ❌ No puedo crear proyectos
- **Solución**: Asegúrate de haber ejecutado el script SQL completo
- Ve a **Table Editor** en Supabase y verifica que existan las tablas `projects` y `tasks`

### ❌ Error al registrarme
- **Solución**: Ve a **Authentication** > **Settings** y desactiva "Enable email confirmations"

### ❌ La página no carga
- **Solución**: 
  - Asegúrate de estar usando un servidor local (no abrir el archivo directamente)
  - Verifica que no haya errores en la consola del navegador (F12)

### ❌ "Cannot find module" o errores de CORS
- **Solución**: Debes usar un servidor local. No puedes abrir el archivo HTML directamente desde el explorador.

---

## 📱 ¿Qué puedes hacer ahora?

- ✅ Crear múltiples proyectos
- ✅ Agregar tareas a cada proyecto
- ✅ Cambiar estados y prioridades
- ✅ Marcar tareas como completadas
- ✅ Editar y eliminar proyectos/tareas
- ✅ Ver fechas de vencimiento
- ✅ Organizar tu trabajo

---

## 📚 Próximos Pasos

- Lee el **README.md** completo para características avanzadas
- Explora la estructura del código en `src/js/`
- Personaliza los estilos en `src/css/input.css`
- Revisa la documentación de Supabase para funcionalidades adicionales

---

## 💡 Tips

1. **Abre la consola del navegador** (F12) para ver logs y depurar
2. **Usa el modo incógnito** si tienes problemas de caché
3. **Guarda tu contraseña de Supabase** en un lugar seguro
4. **Haz backups** de tu base de datos regularmente

---

## 🎓 Conceptos Clave

- **RLS (Row Level Security)**: Solo puedes ver tus propios proyectos/tareas
- **JWT**: Tu sesión se guarda en localStorage
- **Cascada**: Al eliminar un proyecto, se eliminan sus tareas
- **Estados**: 6 estados disponibles (active, in_progress, paused, etc.)
- **Prioridades**: 4 niveles (irrelevant, normal, important, critical)

---

¿Todo listo? ¡Comienza a gestionar tus proyectos! 🚀

Si necesitas más ayuda, consulta el **README.md** completo.