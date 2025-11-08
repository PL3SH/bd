# Project Manager - Gestión de Proyectos

Aplicación web de gestión de proyectos y tareas construida con **Vanilla JavaScript**, **Tailwind CSS** y **Supabase** como backend.

## 📋 Tabla de Contenidos

- [Características](#características)
- [Tecnologías](#tecnologías)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Uso](#uso)
- [Arquitectura](#arquitectura)
- [API de Supabase](#api-de-supabase)

---

## ✨ Características

- ✅ **Autenticación de usuarios** con email y contraseña
- 📁 **CRUD completo de proyectos**
- ✅ **CRUD completo de tareas**
- 🔒 **Seguridad con Row Level Security (RLS)** de Supabase
- 🎨 **Interfaz moderna y responsiva** con Tailwind CSS
- 📊 **Dashboard con vista de todos los proyectos**
- 📝 **Gestión detallada de tareas por proyecto**
- 🏷️ **Estados y prioridades** para proyectos y tareas
- 📅 **Gestión de fechas** de inicio, fin y vencimiento
- 💾 **Persistencia de sesión** con localStorage

---

## 🛠️ Tecnologías

### Frontend
- **HTML5** - Estructura semántica
- **Vanilla JavaScript (ES Modules)** - Lógica de la aplicación
- **Tailwind CSS (CDN)** - Estilos y diseño responsivo

### Backend
- **Supabase** - Backend as a Service
  - PostgreSQL Database
  - Authentication
  - Row Level Security (RLS)
  - API REST automática

---

## 📦 Requisitos Previos

1. **Cuenta de Supabase** (gratuita)
   - Regístrate en [supabase.com](https://supabase.com)

2. **Navegador moderno** con soporte para ES Modules
   - Chrome, Firefox, Safari, Edge (últimas versiones)

3. **(Opcional) Node.js y npm** - Solo si deseas usar el build process para Tailwind CSS

---

## 🚀 Instalación

### 1. Clonar o descargar el proyecto

```bash
cd gestion_base_dedatos
```

### 2. Abrir el archivo HTML

Como estamos usando Tailwind CDN y módulos ES6, puedes abrir directamente:

```bash
# Opción 1: Abrir con navegador
open src/index.html

# Opción 2: Usar un servidor local (recomendado)
# Python 3
python -m http.server 8000 --directory src

# Node.js (si tienes http-server instalado)
npx http-server src -p 8000
```

Luego abre tu navegador en `http://localhost:8000`

---

## ⚙️ Configuración

### 1. Configurar Supabase

#### A. Crear proyecto en Supabase

1. Ve a [app.supabase.com](https://app.supabase.com)
2. Crea un nuevo proyecto
3. Espera a que se complete la configuración

#### B. Crear las tablas

Ejecuta el siguiente SQL en el **SQL Editor** de Supabase:

```sql
-- Crear tipos ENUM
CREATE TYPE status_enum AS ENUM (
    'active',
    'in_progress',
    'paused',
    'under_review',
    'cancelled',
    'completed'
);

CREATE TYPE priority_enum AS ENUM (
    'normal',
    'irrelevant',
    'important',
    'critical'
);

-- Tabla de proyectos
CREATE TABLE public.projects (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT,
    description TEXT,
    start_date DATE,
    end_date DATE,
    status status_enum NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabla de tareas
CREATE TABLE public.tasks (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    due_date DATE,
    priority priority_enum NOT NULL DEFAULT 'normal',
    status status_enum NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON public.projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON public.tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Índices para mejorar performance
CREATE INDEX idx_projects_user_id ON public.projects(user_id);
CREATE INDEX idx_tasks_project_id ON public.tasks(project_id);
CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_tasks_status ON public.tasks(status);
CREATE INDEX idx_tasks_priority ON public.tasks(priority);
```

#### C. Configurar Row Level Security (RLS)

```sql
-- Activar RLS en las tablas
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Política para proyectos: usuarios solo pueden ver/editar sus propios proyectos
CREATE POLICY "Users can manage their own projects"
    ON public.projects
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Política para tareas: usuarios solo pueden ver/editar tareas de sus proyectos
CREATE POLICY "Users can manage tasks of their projects"
    ON public.tasks
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = tasks.project_id
            AND projects.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = tasks.project_id
            AND projects.user_id = auth.uid()
        )
    );
```

#### D. Configurar Authentication

1. Ve a **Authentication > Providers** en Supabase
2. Asegúrate de que **Email** esté habilitado
3. **(Opcional)** Deshabilita "Confirm email" para desarrollo rápido
   - Ve a **Authentication > Settings**
   - Deshabilita "Enable email confirmations"

### 2. Configurar credenciales en el proyecto

1. Abre `src/js/services/supabaseClient.js`

2. Obtén tus credenciales de Supabase:
   - Ve a **Settings > API** en tu proyecto de Supabase
   - Copia la **URL del proyecto**
   - Copia la **anon/public key**

3. Reemplaza las credenciales:

```javascript
const SUPABASE_URL = 'https://tu-proyecto.supabase.co';
const SUPABASE_ANON_KEY = 'tu-clave-publica-aqui';
```

---

## 📁 Estructura del Proyecto

```
gestion_base_dedatos/
├── src/
│   ├── index.html              # Archivo HTML principal
│   ├── assets/                 # Imágenes, fuentes, etc.
│   ├── css/
│   │   └── input.css          # Estilos personalizados de Tailwind
│   └── js/
│       ├── main.js            # Punto de entrada de la aplicación
│       ├── ui.js              # Manipulación del DOM y navegación
│       │
│       ├── services/          # Servicios para interactuar con Supabase
│       │   ├── supabaseClient.js  # Configuración de Supabase
│       │   ├── auth.js            # Autenticación
│       │   ├── projects.js        # CRUD de proyectos
│       │   └── tasks.js           # CRUD de tareas
│       │
│       ├── components/        # Componentes reutilizables
│       │   ├── projectCard.js     # Tarjeta de proyecto
│       │   └── taskCard.js        # Tarjeta de tarea
│       │
│       ├── views/             # Vistas de la aplicación
│       │   ├── dashboardView.js       # Vista principal de proyectos
│       │   ├── projectDetailView.js   # Vista de tareas de un proyecto
│       │   ├── projectModal.js        # Modal para crear/editar proyectos
│       │   └── taskModal.js           # Modal para crear/editar tareas
│       │
│       └── utils/             # Utilidades
│           └── helpers.js         # Funciones auxiliares
│
├── dist/                      # (Opcional) Archivos compilados
├── context.md                 # Documentación de contexto
├── package.json              # Configuración de npm
├── tailwind.config.js        # Configuración de Tailwind
└── README.md                 # Este archivo
```

---

## 💻 Uso

### 1. Registro e Inicio de Sesión

1. Abre la aplicación en tu navegador
2. Click en **"Regístrate aquí"**
3. Ingresa email y contraseña
4. Inicia sesión con tus credenciales

### 2. Gestión de Proyectos

#### Crear Proyecto
1. Click en **"Nuevo Proyecto"**
2. Completa el formulario:
   - Nombre (requerido)
   - Descripción
   - Fechas de inicio y fin
   - Estado
3. Click en **"Crear Proyecto"**

#### Editar Proyecto
1. Click en el ícono de lápiz en la tarjeta del proyecto
2. Modifica los campos deseados
3. Click en **"Guardar Cambios"**

#### Eliminar Proyecto
1. Click en el ícono de basura en la tarjeta del proyecto
2. Confirma la eliminación

### 3. Gestión de Tareas

#### Ver Tareas
1. Click en **"Ver Detalles"** en cualquier proyecto
2. Se mostrarán todas las tareas del proyecto

#### Crear Tarea
1. Dentro de un proyecto, click en **"Nueva Tarea"**
2. Completa el formulario:
   - Nombre (requerido)
   - Descripción (requerido)
   - Fecha de vencimiento
   - Prioridad (Normal, Irrelevante, Importante, Crítica)
   - Estado
3. Click en **"Crear Tarea"**

#### Editar Tarea
1. Click en el ícono de lápiz en la tarjeta de tarea
2. Modifica los campos deseados
3. Click en **"Guardar Cambios"**

#### Completar Tarea
1. Click en el botón **"Completar"** en la tarjeta de tarea
2. El estado cambiará a "Completado"

#### Eliminar Tarea
1. Click en el ícono de basura en la tarjeta de tarea
2. Confirma la eliminación

---

## 🏗️ Arquitectura

### Patrón de Diseño

La aplicación sigue una arquitectura modular con separación de responsabilidades:

- **Servicios**: Capa de acceso a datos (Supabase)
- **Componentes**: Elementos UI reutilizables
- **Vistas**: Lógica de cada pantalla de la aplicación
- **UI**: Gestión del DOM y navegación
- **Utils**: Funciones auxiliares y utilidades

### Flujo de Datos

```
Usuario → UI/Vistas → Servicios → Supabase
                ↓
            Componentes
                ↓
              DOM
```

### Autenticación y Seguridad

- **JWT Tokens**: Se guardan en localStorage
- **RLS**: Cada operación es validada en el servidor
- **User ID**: Asociado automáticamente a cada proyecto
- **Validación**: En cliente y servidor

---

## 📚 API de Supabase

### Estructura de Datos

#### Usuario (auth.users)
```javascript
{
  id: "uuid",
  email: "user@example.com",
  created_at: "timestamp"
}
```

#### Proyecto (projects)
```javascript
{
  id: 1,
  user_id: "uuid",
  name: "Nombre del Proyecto",
  description: "Descripción",
  start_date: "2024-01-01",
  end_date: "2024-12-31",
  status: "active", // active, in_progress, paused, under_review, cancelled, completed
  created_at: "timestamp",
  updated_at: "timestamp"
}
```

#### Tarea (tasks)
```javascript
{
  id: 1,
  project_id: 1,
  name: "Nombre de la Tarea",
  description: "Descripción de la tarea",
  due_date: "2024-06-15",
  priority: "normal", // normal, irrelevant, important, critical
  status: "active", // active, in_progress, paused, under_review, cancelled, completed
  created_at: "timestamp",
  updated_at: "timestamp"
}
```

---

## 🔧 Troubleshooting

### Error: "Invalid API Key"
- Verifica que hayas configurado correctamente las credenciales en `supabaseClient.js`
- Asegúrate de usar la **anon/public key**, no la service key

### Error: "User not found" o "Access denied"
- Verifica que RLS esté configurado correctamente
- Asegúrate de estar autenticado

### Las tareas no se muestran
- Verifica que el proyecto tenga tareas creadas
- Revisa la consola del navegador para errores
- Verifica que la política RLS de tareas esté correcta

### El formulario no se envía
- Abre la consola del navegador (F12)
- Revisa los errores de validación
- Verifica que todos los campos requeridos estén completos

---

## 📝 Notas de Desarrollo

### Para desarrollo local con Tailwind compilado

Si prefieres compilar Tailwind localmente en lugar de usar CDN:

```bash
# Instalar dependencias
npm install

# Compilar CSS (watch mode)
npm run tailwind:watch

# Build para producción
npm run tailwind:build
```

### Para usar Vite (opcional)

```bash
# Instalar Vite
npm install

# Servidor de desarrollo
npm run dev

# Build para producción
npm run build
```

---

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia ISC.

---

## 👨‍💻 Autor

Desarrollado como proyecto educativo de gestión de proyectos con Supabase y Vanilla JavaScript.

---

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📞 Soporte

Si tienes preguntas o problemas:

1. Revisa la sección de [Troubleshooting](#troubleshooting)
2. Consulta la [documentación de Supabase](https://supabase.com/docs)
3. Abre un issue en el repositorio

---

¡Gracias por usar Project Manager! 🚀