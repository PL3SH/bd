# 📊 Base de Datos - Sistema de Gestión de Proyectos

## 🎯 Propósito

Sistema completo de gestión de proyectos con funcionalidades avanzadas de organización, seguimiento y colaboración. Permite a los usuarios crear proyectos, asignar tareas, organizar con etiquetas, hacer seguimiento con checklists y colaborar mediante comentarios.

---

## 📐 Arquitectura

**Backend:** Supabase (PostgreSQL)  
**Frontend:** Vanilla JavaScript + Vite  
**Autenticación:** Supabase Auth  
**Seguridad:** Row Level Security (RLS)

---

## 📋 Tablas Base

### `users` (Supabase Auth)
Usuario autenticado del sistema.

### `projects`
Proyectos principales.
```sql
- id (PK)
- user_id (FK → auth.users)
- name, description
- status (active, paused, completed, cancelled)
- start_date, end_date
```

### `tasks`
Tareas dentro de proyectos.
```sql
- id (PK)
- project_id (FK → projects)
- user_id (FK → auth.users)
- name, description
- status (active, in_progress, paused, under_review, completed, cancelled)
- priority (irrelevant, normal, important, critical)
- due_date
```

---

## 🆕 Expansión Fase 1

### `tags`
**Para qué:** Organizar y categorizar proyectos/tareas visualmente.

```sql
- id (PK)
- user_id (FK → auth.users)
- name (ej: "Urgente", "Backend", "Bug")
- color (hex: #EF4444)
- description
```

**Uso:** Filtrar, buscar y organizar proyectos/tareas por categorías personalizadas.

---

### `project_tags` (Relación N:N)
**Para qué:** Asignar múltiples tags a un proyecto.

```sql
- project_id (FK → projects)
- tag_id (FK → tags)
```

---

### `task_tags` (Relación N:N)
**Para qué:** Asignar múltiples tags a una tarea.

```sql
- task_id (FK → tasks)
- tag_id (FK → tags)
```

---

### `checklist_items`
**Para qué:** Dividir tareas en sub-tareas más pequeñas con seguimiento de progreso.

```sql
- id (PK)
- task_id (FK → tasks)
- user_id (FK → auth.users)
- content (texto del ítem)
- position (orden)
- is_completed (boolean)
- completed_at
```

**Uso:** Ver progreso visual (2/5 completados = 40%), marcar/desmarcar items, reordenar.

---

### `comments`
**Para qué:** Colaboración y comunicación dentro de proyectos/tareas.

```sql
- id (PK)
- user_id (FK → auth.users)
- project_id (FK → projects, nullable)
- task_id (FK → tasks, nullable)
- parent_comment_id (FK → comments, nullable) -- Para hilos
- content
- is_edited
```

**Uso:** 
- Comentar en proyectos o tareas
- Responder comentarios (hasta 3 niveles)
- Editar/eliminar propios comentarios

---

## 🔐 Seguridad (RLS)

Todas las tablas tienen políticas RLS:
- **SELECT:** Solo ver datos propios (`user_id = auth.uid()`)
- **INSERT:** Solo crear con tu user_id
- **UPDATE/DELETE:** Solo modificar/eliminar propios datos

---

## 🔗 Relaciones

```
users (auth)
  ↓
  ├─→ projects
  │     ├─→ tasks
  │     │     ├─→ checklist_items
  │     │     ├─→ task_tags ←→ tags
  │     │     └─→ comments
  │     ├─→ project_tags ←→ tags
  │     └─→ comments
  └─→ tags
```

---

## 🎯 Flujo de Uso

1. **Usuario** crea **proyecto**
2. Asigna **tags** al proyecto (Backend, Urgente)
3. Crea **tareas** dentro del proyecto
4. Asigna **tags** a cada tarea
5. Divide tareas en **checklist items** (sub-tareas)
6. Agrega **comentarios** para colaborar
7. Responde comentarios creando hilos de conversación

---

## 📊 Ejemplo Real

```
Proyecto: "App de Gestión"
├─ Tags: [Backend, Urgente]
├─ Tarea 1: "Crear API REST"
│  ├─ Tags: [Backend, API]
│  ├─ Checklist:
│  │  ├─ ☑ Diseñar endpoints
│  │  ├─ ☑ Implementar CRUD
│  │  └─ ☐ Escribir tests
│  └─ Comentarios:
│     ├─ "Ya terminé el CRUD"
│     └─── "Excelente, revisaré mañana"
└─ Comentarios Generales:
   └─ "Proyecto avanzando bien 🎉"
```

---

## 🚀 Por Qué Esto

### Problema Original:
- Solo proyectos y tareas básicas
- Sin organización visual
- Sin seguimiento de progreso
- Sin colaboración

### Solución Implementada:
- ✅ **Tags:** Organización y filtrado visual
- ✅ **Checklists:** Dividir tareas complejas, ver progreso
- ✅ **Comentarios:** Colaboración y comunicación en tiempo real

### Resultado:
Sistema completo de gestión con todas las herramientas necesarias para organizar, hacer seguimiento y colaborar efectivamente en proyectos.

---

## 📁 Scripts SQL

- `supabase-setup.sql` - Tablas base (projects, tasks)
- `supabase-expansion-phase1.sql` - Expansión (tags, checklists, comments)

**Ejecutar en orden en Supabase SQL Editor.**

---

**Estado:** ✅ Producción Ready