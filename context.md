# Contexto del Proyecto: Project Manager (Supabase + Vanilla JS)

Este documento describe la arquitectura de una aplicación de gestión de proyectos. El objetivo es proporcionar un contexto completo a un asistente de IA (Cursor) para la generación de código.

## 1. Arquitectura del Backend (Supabase)

La base de datos está en Supabase (PostgreSQL) y utiliza autenticación integrada y Row Level Security (RLS).

### Tipos ENUM Personalizados

Se han creado dos tipos ENUM para estandarizar los estados y prioridades:

* **`public.status_enum`**:
    * `'active'` (Default)
    * `'in_progress'`
    * `'paused'`
    * `'under_review'`
    * `'cancelled'`
    * `'completed'`
* **`public.priority_enum`**:
    * `'normal'` (Default)
    * `'irrelevant'`
    * `'important'`
    * `'critical'`

---

### Definición de Tablas

#### Tabla: `public.projects`

Almacena los proyectos principales. Cada proyecto **debe** pertenecer a un usuario.

| Columna | Tipo | Modificadores y Notas |
| :--- | :--- | :--- |
| `id` | `bigint` | Primary Key, Generado por defecto |
| **`user_id`** | **`uuid`** | **FK a `auth.users(id)`**, `NOT NULL`. **Clave para RLS**. |
| `name` | `text` | |
| `description` | `text` | |
| `start_date` | `date` | |
| `end_date` | `date` | |
| `status` | `status_enum` | `NOT NULL`, `DEFAULT 'active'` |
| `created_at` | `timestamptz` | `NOT NULL`, `DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL`, `DEFAULT now()` (con trigger) |

#### Tabla: `public.tasks`

Almacena las tareas. Cada tarea **debe** pertenecer a un proyecto.

| Columna | Tipo | Modificadores y Notas |
| :--- | :--- | :--- |
| `id` | `bigint` | Primary Key, Generado por defecto |
| **`project_id`** | **`bigint`** | **FK a `public.projects(id)`**, `NOT NULL`. **Clave para RLS (indirecta)**. |
| `name` | `text` | `NOT NULL` |
| `description` | `text` | `NOT NULL` |
| `due_date` | `date` | |
| `priority` | `priority_enum` | `NOT NULL`, `DEFAULT 'normal'` |
| `status` | `status_enum` | `NOT NULL`, `DEFAULT 'active'` |
| `created_at` | `timestamptz` | `NOT NULL`, `DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL`, `DEFAULT now()` (con trigger) |

---

### Seguridad: Row Level Security (RLS)

RLS está **activado** en ambas tablas. Esto dicta cómo debe interactuar el frontend.

1.  **Política de `projects`**:
    * **Acción**: `ALL` (SELECT, INSERT, UPDATE, DELETE).
    * **Regla**: Los usuarios solo pueden interactuar con filas donde `projects.user_id` sea igual a su propio ID de autenticación (`auth.uid()`).

2.  **Política de `tasks`**:
    * **Acción**: `ALL` (SELECT, INSERT, UPDATE, DELETE).
    * **Regla**: Los usuarios solo pueden interactuar con tareas SIEMPRE Y CUANDO sean los dueños del proyecto al que pertenece la tarea (se valida con un `EXISTS` contra la tabla `projects`).

---

## 2. Arquitectura del Frontend (JS + Tailwind)

El frontend es una aplicación de una sola página (SPA) simulada con HTML, JavaScript modular (ES Modules) y Tailwind CSS.

### Stack de Frontend

* **HTML5**: Estructura semántica (`index.html`).
* **Tailwind CSS**: Clases de utilidad para estilos. El archivo de entrada es `src/css/input.css` y el de salida (compilado) es `dist/css/styles.css`.
* **JavaScript (Vanilla)**: Lógica de la aplicación, usando `import`/`export` (ES Modules).

### Estructura de Carpetas del Proyecto