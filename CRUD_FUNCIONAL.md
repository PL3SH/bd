# ✅ CRUD Funcional - Guía Rápida

## 🎯 Widgets Implementados

### 1. Checklist Widget (`widgets/checklistWidget.js`)
**Ubicación:** Se muestra automáticamente en tarjetas de tarea dentro de la vista de detalle del proyecto.

**Funcionalidades:**
- ✅ **Agregar item:** Escribe en el input y presiona Enter o click en "Agregar"
- ✅ **Marcar/desmarcar:** Click en el checkbox
- ✅ **Editar:** Click en el ícono de lápiz (aparece al hover)
- ✅ **Eliminar:** Click en el ícono de basura (aparece al hover)
- ✅ **Progreso automático:** Barra se actualiza al completar items

**Funciones globales:**
```javascript
window.addChecklistItem(taskId)
window.toggleChecklistItem(itemId, taskId)
window.editChecklistItem(itemId, taskId)
window.deleteChecklistItem(itemId, taskId)
```

---

### 2. Comments Widget (`widgets/commentsWidget.js`)
**Ubicación:** Se muestra al final de la vista de detalle del proyecto.

**Funcionalidades:**
- 💬 **Agregar comentario:** Escribe y click en "Comentar"
- 💬 **Responder:** Click en "Responder" bajo un comentario (máx 3 niveles)
- ✏️ **Editar:** Click en lápiz (solo comentarios propios)
- 🗑️ **Eliminar:** Click en basura (solo comentarios propios)
- 👤 **Identificación:** Muestra "TÚ" en tus comentarios
- 🕒 **Timestamps:** Muestra tiempo relativo ("Hace 5 min")

**Funciones globales:**
```javascript
window.addComment(projectId, taskId)
window.toggleReplyForm(commentId)
window.submitReply(parentId, projectId, taskId)
window.editComment(commentId, projectId, taskId)
window.deleteComment(commentId, projectId, taskId)
```

---

### 3. Tag Management Modal (`views/tagModal.js`)
**Acceso:** Botón "GESTIONAR ETIQUETAS" en el dashboard.

**Funcionalidades:**
- 🏷️ **Crear tag:** Nombre, color (picker) y descripción
- ✏️ **Editar tag:** Modificar nombre, color o descripción
- 🗑️ **Eliminar tag:** Elimina y desasigna de proyectos/tareas
- 🎨 **Vista previa:** Color en tiempo real
- 📎 **Asignar:** Modal separado para asignar tags a proyectos/tareas

---

## 🚀 Cómo Probar

### Opción 1: Usar la Aplicación (UI)
1. **Login** en la app
2. **Dashboard** → Click en "GESTIONAR ETIQUETAS"
3. **Crear tags** con diferentes colores
4. **Abrir un proyecto** → Ver detalle
5. **Agregar items** al checklist de una tarea
6. **Scroll abajo** → Agregar comentarios al proyecto
7. **Refresh** → Verás contadores en las tarjetas

### Opción 2: Crear Datos Manualmente (SQL)
```sql
-- 1. CREAR TAGS
INSERT INTO tags (name, color, description, user_id)
VALUES 
    ('Urgente', '#EF4444', 'Alta prioridad', (SELECT auth.uid())),
    ('Backend', '#3B82F6', 'Desarrollo backend', (SELECT auth.uid())),
    ('Frontend', '#10B981', 'Desarrollo frontend', (SELECT auth.uid()));

-- 2. ASIGNAR TAG A PROYECTO
INSERT INTO project_tags (project_id, tag_id)
VALUES (1, (SELECT id FROM tags WHERE name = 'Urgente' LIMIT 1));

-- 3. ASIGNAR TAG A TAREA
INSERT INTO task_tags (task_id, tag_id)
VALUES (1, (SELECT id FROM tags WHERE name = 'Backend' LIMIT 1));

-- 4. CREAR CHECKLIST ITEMS
INSERT INTO checklist_items (task_id, content, position, is_completed, user_id)
VALUES 
    (1, 'Revisar código', 1, true, (SELECT auth.uid())),
    (1, 'Escribir tests', 2, false, (SELECT auth.uid())),
    (1, 'Documentar', 3, false, (SELECT auth.uid()));

-- 5. CREAR COMENTARIOS DE PROYECTO
INSERT INTO comments (project_id, user_id, content)
VALUES 
    (1, (SELECT auth.uid()), 'Excelente progreso'),
    (1, (SELECT auth.uid()), 'Revisar el deadline');

-- 6. CREAR COMENTARIOS DE TAREA
INSERT INTO comments (task_id, user_id, content)
VALUES 
    (1, (SELECT auth.uid()), 'Empezando esta tarea'),
    (1, (SELECT auth.uid()), 'Necesito ayuda aquí');

-- 7. CREAR RESPUESTA A COMENTARIO
INSERT INTO comments (task_id, user_id, content, parent_comment_id)
VALUES (1, (SELECT auth.uid()), 'Te puedo ayudar con eso', 
        (SELECT id FROM comments WHERE task_id = 1 AND content LIKE '%ayuda%' LIMIT 1));
```

---

## 📊 Verificación Rápida

### En el Dashboard:
- [ ] Botón "GESTIONAR ETIQUETAS" visible
- [ ] Tags aparecen en tarjetas de proyecto
- [ ] Contador de comentarios (💬 N) en proyectos

### En Detalle de Proyecto:
- [ ] Tags del proyecto en el header
- [ ] Widget de checklist en cada tarea
- [ ] Progreso visual del checklist (barra azul/verde)
- [ ] Widget de comentarios al final
- [ ] Contador de comentarios en tareas

### Interactividad:
- [ ] Agregar item de checklist funciona
- [ ] Checkbox marca/desmarca items
- [ ] Progreso se actualiza automáticamente
- [ ] Agregar comentario funciona
- [ ] Responder a comentario funciona
- [ ] Editar/eliminar comentarios propios funciona

---

## 🔧 Archivos Modificados/Creados

```
src/js/
├── widgets/                              ← NUEVO
│   ├── checklistWidget.js               ← CRUD de checklist
│   └── commentsWidget.js                ← CRUD de comentarios
├── views/
│   ├── projectDetailView.js             ← Modificado (usa widgets)
│   └── tagModal.js                      ← Ya existía
├── services/
│   └── comments.js                      ← Agregado createCommentReply
└── main.js                              ← Exporta widgets
```

---

## 🐛 Troubleshooting

**Problema:** No aparecen los widgets
- Verifica que estés en la vista de detalle del proyecto
- Abre consola (F12) y busca errores
- Verifica que exista al menos 1 tarea

**Problema:** "Cannot read property of undefined"
- Verifica que Supabase esté conectado
- Revisa políticas RLS de las tablas
- Verifica que el usuario esté autenticado

**Problema:** No puedo editar/eliminar
- Solo puedes editar tus propios comentarios/items
- Verifica que `user_id` coincida en la base de datos

**Problema:** Los cambios no se reflejan
- Los widgets se re-renderizan automáticamente
- Si no funciona, recarga la página (F5)

---

## ✨ Próximos Pasos

1. **Probar todo:** Crear, editar, eliminar en cada widget
2. **Crear datos:** Al menos 2-3 tags, varios items de checklist, comentarios
3. **Verificar tarjetas:** Deben mostrar tags, progreso y contador
4. **Disfrutar:** Todo está funcional y listo para usar

---

**Estado:** ✅ 100% Funcional