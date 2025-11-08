# 🚀 Instrucciones de Configuración - Para el Usuario

Este documento contiene los pasos específicos que debes seguir para configurar tu aplicación con las credenciales de Supabase que proporcionarás más adelante.

---

## 📋 Estado Actual del Proyecto

✅ **Completado:**
- ✅ Estructura de carpetas creada
- ✅ Todos los archivos JavaScript generados
- ✅ HTML con interfaz completa
- ✅ Servicios de autenticación, proyectos y tareas
- ✅ Componentes reutilizables (tarjetas)
- ✅ Vistas y modales
- ✅ Utilidades y helpers
- ✅ Configuración de Tailwind CSS (CDN)
- ✅ Script SQL para Supabase
- ✅ Documentación completa

⏳ **Pendiente (TÚ debes hacer):**
- ⏳ Configurar base de datos en Supabase
- ⏳ Copiar credenciales de Supabase al proyecto
- ⏳ Probar la aplicación

---

## 🎯 Pasos que DEBES Seguir

### 1. Configurar Supabase (5-10 minutos)

#### A. Ejecutar el Script SQL

1. Abre tu proyecto en [app.supabase.com](https://app.supabase.com)
2. Ve a **SQL Editor** en el menú lateral
3. Click en **"New Query"**
4. Abre el archivo `supabase-setup.sql` de este proyecto
5. Copia TODO el contenido del archivo
6. Pégalo en el editor SQL de Supabase
7. Click en **"Run"** o presiona `Ctrl + Enter`
8. Verifica que aparezca: "Success. No rows returned"

**Esto creará:**
- ✅ Tipos ENUM (status_enum, priority_enum)
- ✅ Tabla `projects`
- ✅ Tabla `tasks`
- ✅ Índices para performance
- ✅ Triggers para updated_at
- ✅ Row Level Security (RLS)
- ✅ Políticas de seguridad

#### B. Verificar que las Tablas se Crearon

1. Ve a **Table Editor** en el menú lateral
2. Deberías ver dos tablas:
   - `projects`
   - `tasks`
3. Si no las ves, vuelve a ejecutar el script SQL

#### C. Configurar Autenticación

1. Ve a **Authentication** > **Providers**
2. Asegúrate de que **Email** esté habilitado (toggle ON)
3. **(Recomendado para desarrollo):**
   - Ve a **Authentication** > **Settings**
   - Busca "Enable email confirmations"
   - **Desactívalo** temporalmente (para probar más rápido)
   - Nota: En producción, deberías activarlo

---

### 2. Obtener tus Credenciales de Supabase

Cuando tengas las API docs de Supabase, necesitarás estos dos valores:

1. Ve a **Settings** (⚙️) > **API** en Supabase
2. Copia estos valores:
   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **anon public key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (muy largo)

⚠️ **IMPORTANTE:** 
- Usa la **anon public** key, NO la service_role key
- La service_role key tiene acceso completo y es peligrosa

---

### 3. Configurar el Proyecto

#### Abrir el archivo de configuración:

```
gestion_base_dedatos/src/js/services/supabaseClient.js
```

#### Reemplazar las líneas 14 y 15:

**ANTES:**
```javascript
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
```

**DESPUÉS (con tus valores):**
```javascript
const SUPABASE_URL = 'https://tu-proyecto-real.supabase.co';
const SUPABASE_ANON_KEY = 'tu-clave-anon-real-muy-larga-aqui';
```

#### Guardar el archivo

---

### 4. Ejecutar la Aplicación

Tienes varias opciones para ejecutar la app:

#### Opción A: Python (Más fácil)

```bash
# Navega a la carpeta del proyecto
cd gestion_base_dedatos

# Ejecuta el servidor
python -m http.server 8000 --directory src

# Abre en el navegador:
# http://localhost:8000
```

#### Opción B: Node.js (si tienes npm)

```bash
# Instalar http-server (solo una vez)
npm install -g http-server

# Ejecutar
cd gestion_base_dedatos
http-server src -p 8000

# Abre en el navegador:
# http://localhost:8000
```

#### Opción C: Vite (desarrollo avanzado)

```bash
# Instalar dependencias
npm install

# Ejecutar servidor de desarrollo
npm run dev

# Se abrirá automáticamente en el navegador
```

---

### 5. Probar la Aplicación

#### Primera Prueba - Registro

1. Abre la aplicación en el navegador
2. Verás la pantalla de login
3. Click en **"Regístrate aquí"**
4. Ingresa:
   - Email: `test@example.com`
   - Contraseña: `test123` (mínimo 6 caracteres)
   - Confirmar contraseña: `test123`
5. Click en **"Crear Cuenta"**
6. Deberías ver un mensaje de éxito

#### Segunda Prueba - Login

1. Click en **"Inicia sesión aquí"**
2. Ingresa las credenciales que acabas de crear
3. Click en **"Iniciar Sesión"**
4. Deberías ver el dashboard vacío

#### Tercera Prueba - Crear Proyecto

1. Click en **"Nuevo Proyecto"**
2. Completa el formulario:
   - Nombre: "Mi Primer Proyecto"
   - Descripción: "Proyecto de prueba"
   - Estado: Active (default)
3. Click en **"Crear Proyecto"**
4. Deberías ver tu proyecto en el dashboard

#### Cuarta Prueba - Crear Tarea

1. Click en **"Ver Detalles"** en tu proyecto
2. Click en **"Nueva Tarea"**
3. Completa:
   - Nombre: "Primera Tarea"
   - Descripción: "Descripción de prueba"
   - Prioridad: Normal
4. Click en **"Crear Tarea"**
5. Deberías ver tu tarea en la lista

---

## ✅ Checklist de Verificación

Marca cada item cuando lo completes:

### Supabase
- [ ] Proyecto de Supabase creado
- [ ] Script SQL ejecutado sin errores
- [ ] Tablas `projects` y `tasks` visibles en Table Editor
- [ ] Autenticación por email habilitada
- [ ] Email confirmation deshabilitado (para desarrollo)

### Configuración
- [ ] Archivo `supabaseClient.js` actualizado con URL real
- [ ] Archivo `supabaseClient.js` actualizado con anon key real
- [ ] No hay errores de sintaxis en el archivo

### Ejecución
- [ ] Servidor local ejecutándose
- [ ] Aplicación carga en el navegador
- [ ] No hay errores en la consola del navegador (F12)

### Funcionalidad
- [ ] Puedo registrar una cuenta nueva
- [ ] Puedo iniciar sesión
- [ ] Puedo crear un proyecto
- [ ] Puedo ver el proyecto en el dashboard
- [ ] Puedo ver detalles del proyecto
- [ ] Puedo crear una tarea
- [ ] Puedo ver la tarea en el proyecto
- [ ] Puedo editar proyectos y tareas
- [ ] Puedo eliminar proyectos y tareas
- [ ] Puedo cerrar sesión

---

## 🐛 Troubleshooting

### Error: "Invalid API Key"
**Causa:** Credenciales incorrectas en `supabaseClient.js`

**Solución:**
1. Revisa que hayas copiado correctamente la URL y la key
2. Asegúrate de NO tener espacios extra
3. Verifica que uses la **anon key**, no la service_role key
4. Guarda el archivo y recarga la página

---

### Error: "new row violates row-level security policy"
**Causa:** RLS no configurado correctamente

**Solución:**
1. Ve a Supabase > SQL Editor
2. Ejecuta nuevamente el script `supabase-setup.sql`
3. Verifica en Table Editor > projects > View Policies que existan 4 políticas

---

### Error: "Cannot find module" o errores 404
**Causa:** No estás usando un servidor local

**Solución:**
1. NO abras el archivo HTML directamente desde el explorador
2. Usa uno de los métodos de servidor local mencionados arriba
3. Asegúrate de estar en el directorio correcto

---

### La página está en blanco
**Causa:** Error de JavaScript

**Solución:**
1. Abre la consola del navegador (F12)
2. Ve a la pestaña "Console"
3. Copia el error y búscalo en los archivos
4. Verifica que todos los archivos .js estén en su lugar

---

### No puedo crear proyectos
**Causa:** Tabla no existe o no tienes permisos

**Solución:**
1. Ve a Supabase > Table Editor
2. Verifica que exista la tabla `projects`
3. Si no existe, ejecuta el script SQL nuevamente
4. Asegúrate de estar autenticado en la app

---

## 📞 Cuando Me Compartas las API Docs

Por favor, compárteme:

1. ✅ Tu **Project URL** de Supabase
2. ✅ Tu **anon public key** de Supabase
3. ✅ Confirmación de que ejecutaste el script SQL
4. ✅ Cualquier error que aparezca en la consola del navegador

Con esa información podré:
- Verificar tu configuración
- Ayudarte a resolver cualquier problema
- Optimizar el setup si es necesario

---

## 📚 Documentación Adicional

Una vez que tengas todo funcionando, revisa:

- **README.md** - Documentación completa de la aplicación
- **QUICKSTART.md** - Guía rápida de inicio
- **CUSTOMIZATION.md** - Cómo personalizar colores, textos, etc.
- **context.md** - Contexto original del proyecto

---

## 🎉 ¡Próximos Pasos!

Una vez que todo funcione:

1. **Experimenta** - Crea varios proyectos y tareas
2. **Personaliza** - Cambia colores usando CUSTOMIZATION.md
3. **Extiende** - Agrega nuevas funcionalidades
4. **Aprende** - Explora el código para entender cómo funciona

---

¡Listo! Cuando tengas las API docs de Supabase, configura el archivo `supabaseClient.js` y estarás listo para usar tu aplicación de gestión de proyectos. 🚀