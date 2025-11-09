-- ===================================
-- DATOS DE PRUEBA - FASE 1
-- Ejecuta esto en Supabase SQL Editor
-- ===================================

-- IMPORTANTE: Reemplaza los IDs (1, 2, etc.) con los IDs reales de tus proyectos y tareas

-- ===================================
-- 1. CREAR TAGS
-- ===================================
INSERT INTO tags (name, color, description, user_id)
VALUES
    ('Urgente', '#EF4444', 'Alta prioridad', (SELECT auth.uid())),
    ('Backend', '#3B82F6', 'Desarrollo backend', (SELECT auth.uid())),
    ('Frontend', '#10B981', 'Desarrollo frontend', (SELECT auth.uid())),
    ('Bug', '#F59E0B', 'Corrección de errores', (SELECT auth.uid())),
    ('Feature', '#8B5CF6', 'Nueva funcionalidad', (SELECT auth.uid())),
    ('Documentación', '#6B7280', 'Tareas de documentación', (SELECT auth.uid()));

-- ===================================
-- 2. ASIGNAR TAGS A PROYECTOS
-- ===================================
-- CAMBIA EL 1 por el ID de tu proyecto real
INSERT INTO project_tags (project_id, tag_id)
VALUES
    (1, (SELECT id FROM tags WHERE name = 'Urgente' LIMIT 1)),
    (1, (SELECT id FROM tags WHERE name = 'Backend' LIMIT 1)),
    (1, (SELECT id FROM tags WHERE name = 'Frontend' LIMIT 1));

-- ===================================
-- 3. ASIGNAR TAGS A TAREAS
-- ===================================
-- CAMBIA EL 1 por el ID de tu tarea real
INSERT INTO task_tags (task_id, tag_id)
VALUES
    (1, (SELECT id FROM tags WHERE name = 'Backend' LIMIT 1)),
    (1, (SELECT id FROM tags WHERE name = 'Urgente' LIMIT 1)),
    (1, (SELECT id FROM tags WHERE name = 'Bug' LIMIT 1));

-- ===================================
-- 4. CREAR CHECKLIST ITEMS
-- ===================================
-- CAMBIA EL 1 por el ID de tu tarea real
INSERT INTO checklist_items (task_id, content, position, is_completed, user_id)
VALUES
    (1, 'Revisar el código existente', 1, true, (SELECT auth.uid())),
    (1, 'Escribir tests unitarios', 2, true, (SELECT auth.uid())),
    (1, 'Hacer code review', 3, false, (SELECT auth.uid())),
    (1, 'Actualizar documentación', 4, false, (SELECT auth.uid())),
    (1, 'Deploy a staging', 5, false, (SELECT auth.uid()));

-- ===================================
-- 5. CREAR COMENTARIOS DE PROYECTO
-- ===================================
-- CAMBIA EL 1 por el ID de tu proyecto real
INSERT INTO comments (project_id, user_id, content)
VALUES
    (1, (SELECT auth.uid()), '¡Este proyecto va muy bien! 🎉'),
    (1, (SELECT auth.uid()), 'Necesitamos revisar el timeline para la próxima entrega'),
    (1, (SELECT auth.uid()), 'El equipo está haciendo un gran trabajo con las nuevas funcionalidades');

-- ===================================
-- 6. CREAR COMENTARIOS DE TAREA
-- ===================================
-- CAMBIA EL 1 por el ID de tu tarea real
INSERT INTO comments (task_id, user_id, content)
VALUES
    (1, (SELECT auth.uid()), 'Empecé a trabajar en esta tarea hoy'),
    (1, (SELECT auth.uid()), 'Ya completé las primeras 2 subtareas del checklist'),
    (1, (SELECT auth.uid()), 'Necesito ayuda con los tests unitarios'),
    (1, (SELECT auth.uid()), 'Actualización: casi terminado, solo falta la documentación'),
    (1, (SELECT auth.uid()), '✅ Listo para code review');

-- ===================================
-- 7. CREAR RESPUESTAS A COMENTARIOS
-- ===================================
-- Responde al comentario que dice "Necesito ayuda"
INSERT INTO comments (task_id, user_id, content, parent_comment_id)
VALUES (
    1,
    (SELECT auth.uid()),
    'Claro! Te puedo ayudar con los tests. Revisemos mañana 👍',
    (SELECT id FROM comments WHERE task_id = 1 AND content LIKE '%ayuda%' LIMIT 1)
);

-- ===================================
-- 8. VERIFICAR DATOS CREADOS
-- ===================================

-- Ver todos los tags creados
SELECT * FROM tags WHERE user_id = (SELECT auth.uid());

-- Ver tags asignados a proyectos
SELECT p.name as proyecto, t.name as tag, t.color
FROM project_tags pt
JOIN projects p ON p.id = pt.project_id
JOIN tags t ON t.id = pt.tag_id
WHERE p.user_id = (SELECT auth.uid());

-- Ver tags asignados a tareas
SELECT t.name as tarea, tg.name as tag, tg.color
FROM task_tags tt
JOIN tasks t ON t.id = tt.task_id
JOIN tags tg ON tg.id = tt.tag_id
WHERE t.user_id = (SELECT auth.uid());

-- Ver checklist items
SELECT t.name as tarea, ci.content, ci.is_completed, ci.position
FROM checklist_items ci
JOIN tasks t ON t.id = ci.task_id
WHERE ci.user_id = (SELECT auth.uid())
ORDER BY ci.task_id, ci.position;

-- Ver comentarios de proyectos
SELECT p.name as proyecto, c.content, c.created_at
FROM comments c
JOIN projects p ON p.id = c.project_id
WHERE c.user_id = (SELECT auth.uid())
ORDER BY c.created_at DESC;

-- Ver comentarios de tareas con respuestas
SELECT
    t.name as tarea,
    c.content as comentario,
    c.parent_comment_id as es_respuesta,
    c.created_at
FROM comments c
JOIN tasks t ON t.id = c.task_id
WHERE c.user_id = (SELECT auth.uid())
ORDER BY c.created_at DESC;

-- ===================================
-- FIN - Recarga tu aplicación (F5)
-- ===================================
