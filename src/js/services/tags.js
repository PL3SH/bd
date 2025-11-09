// src/js/services/tags.js

/**
 * Servicio para gestionar etiquetas (tags)
 * Permite CRUD de tags y asociarlos con proyectos y tareas
 */

import supabase from './supabaseClient.js';

/**
 * Obtener todas las etiquetas del usuario actual
 * @returns {Promise<Array>} Array de etiquetas
 */
export const getUserTags = async () => {
    try {
        const { data, error } = await supabase
            .from('tags')
            .select('*')
            .order('name', { ascending: true });

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error('Error al obtener etiquetas:', error);
        throw error;
    }
};

/**
 * Obtener una etiqueta por ID
 * @param {number} tagId - ID de la etiqueta
 * @returns {Promise<Object>} Etiqueta encontrada
 */
export const getTagById = async (tagId) => {
    try {
        const { data, error } = await supabase
            .from('tags')
            .select('*')
            .eq('id', tagId)
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al obtener etiqueta:', error);
        throw error;
    }
};

/**
 * Crear una nueva etiqueta
 * @param {Object} tagData - Datos de la etiqueta
 * @param {string} tagData.name - Nombre de la etiqueta (requerido)
 * @param {string} tagData.color - Color hex (default: #3B82F6)
 * @param {string} tagData.description - Descripción opcional
 * @returns {Promise<Object>} Etiqueta creada
 */
export const createTag = async (tagData) => {
    try {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) throw new Error('Usuario no autenticado');

        const newTag = {
            user_id: user.id,
            name: tagData.name,
            color: tagData.color || '#3B82F6',
            description: tagData.description || null
        };

        const { data, error } = await supabase
            .from('tags')
            .insert([newTag])
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al crear etiqueta:', error);
        throw error;
    }
};

/**
 * Actualizar una etiqueta existente
 * @param {number} tagId - ID de la etiqueta
 * @param {Object} updates - Campos a actualizar
 * @returns {Promise<Object>} Etiqueta actualizada
 */
export const updateTag = async (tagId, updates) => {
    try {
        const { data, error } = await supabase
            .from('tags')
            .update(updates)
            .eq('id', tagId)
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al actualizar etiqueta:', error);
        throw error;
    }
};

/**
 * Eliminar una etiqueta
 * @param {number} tagId - ID de la etiqueta
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export const deleteTag = async (tagId) => {
    try {
        const { error } = await supabase
            .from('tags')
            .delete()
            .eq('id', tagId);

        if (error) throw error;

        return true;
    } catch (error) {
        console.error('Error al eliminar etiqueta:', error);
        throw error;
    }
};

// ============================================
// PROJECT TAGS OPERATIONS
// ============================================

/**
 * Obtener todas las etiquetas de un proyecto
 * @param {number} projectId - ID del proyecto
 * @returns {Promise<Array>} Array de etiquetas
 */
export const getProjectTags = async (projectId) => {
    try {
        const { data, error } = await supabase
            .from('project_tags')
            .select(`
                tag_id,
                created_at,
                tags (
                    id,
                    name,
                    color,
                    description
                )
            `)
            .eq('project_id', projectId);

        if (error) throw error;

        // Flatten the response
        return data.map(item => ({
            ...item.tags,
            associated_at: item.created_at
        })) || [];
    } catch (error) {
        console.error('Error al obtener etiquetas del proyecto:', error);
        throw error;
    }
};

/**
 * Agregar una etiqueta a un proyecto
 * @param {number} projectId - ID del proyecto
 * @param {number} tagId - ID de la etiqueta
 * @returns {Promise<Object>} Relación creada
 */
export const addTagToProject = async (projectId, tagId) => {
    try {
        const { data, error } = await supabase
            .from('project_tags')
            .insert([{
                project_id: projectId,
                tag_id: tagId
            }])
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al agregar etiqueta al proyecto:', error);
        throw error;
    }
};

/**
 * Remover una etiqueta de un proyecto
 * @param {number} projectId - ID del proyecto
 * @param {number} tagId - ID de la etiqueta
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export const removeTagFromProject = async (projectId, tagId) => {
    try {
        const { error } = await supabase
            .from('project_tags')
            .delete()
            .eq('project_id', projectId)
            .eq('tag_id', tagId);

        if (error) throw error;

        return true;
    } catch (error) {
        console.error('Error al remover etiqueta del proyecto:', error);
        throw error;
    }
};

/**
 * Reemplazar todas las etiquetas de un proyecto
 * @param {number} projectId - ID del proyecto
 * @param {Array<number>} tagIds - Array de IDs de etiquetas
 * @returns {Promise<boolean>} true si se actualizó correctamente
 */
export const setProjectTags = async (projectId, tagIds) => {
    try {
        // Primero eliminar todas las etiquetas existentes
        await supabase
            .from('project_tags')
            .delete()
            .eq('project_id', projectId);

        // Si hay etiquetas nuevas, insertarlas
        if (tagIds && tagIds.length > 0) {
            const newRelations = tagIds.map(tagId => ({
                project_id: projectId,
                tag_id: tagId
            }));

            const { error } = await supabase
                .from('project_tags')
                .insert(newRelations);

            if (error) throw error;
        }

        return true;
    } catch (error) {
        console.error('Error al establecer etiquetas del proyecto:', error);
        throw error;
    }
};

// ============================================
// TASK TAGS OPERATIONS
// ============================================

/**
 * Obtener todas las etiquetas de una tarea
 * @param {number} taskId - ID de la tarea
 * @returns {Promise<Array>} Array de etiquetas
 */
export const getTaskTags = async (taskId) => {
    try {
        const { data, error } = await supabase
            .from('task_tags')
            .select(`
                tag_id,
                created_at,
                tags (
                    id,
                    name,
                    color,
                    description
                )
            `)
            .eq('task_id', taskId);

        if (error) throw error;

        // Flatten the response
        return data.map(item => ({
            ...item.tags,
            associated_at: item.created_at
        })) || [];
    } catch (error) {
        console.error('Error al obtener etiquetas de la tarea:', error);
        throw error;
    }
};

/**
 * Agregar una etiqueta a una tarea
 * @param {number} taskId - ID de la tarea
 * @param {number} tagId - ID de la etiqueta
 * @returns {Promise<Object>} Relación creada
 */
export const addTagToTask = async (taskId, tagId) => {
    try {
        const { data, error } = await supabase
            .from('task_tags')
            .insert([{
                task_id: taskId,
                tag_id: tagId
            }])
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al agregar etiqueta a la tarea:', error);
        throw error;
    }
};

/**
 * Remover una etiqueta de una tarea
 * @param {number} taskId - ID de la tarea
 * @param {number} tagId - ID de la etiqueta
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export const removeTagFromTask = async (taskId, tagId) => {
    try {
        const { error } = await supabase
            .from('task_tags')
            .delete()
            .eq('task_id', taskId)
            .eq('tag_id', tagId);

        if (error) throw error;

        return true;
    } catch (error) {
        console.error('Error al remover etiqueta de la tarea:', error);
        throw error;
    }
};

/**
 * Reemplazar todas las etiquetas de una tarea
 * @param {number} taskId - ID de la tarea
 * @param {Array<number>} tagIds - Array de IDs de etiquetas
 * @returns {Promise<boolean>} true si se actualizó correctamente
 */
export const setTaskTags = async (taskId, tagIds) => {
    try {
        // Primero eliminar todas las etiquetas existentes
        await supabase
            .from('task_tags')
            .delete()
            .eq('task_id', taskId);

        // Si hay etiquetas nuevas, insertarlas
        if (tagIds && tagIds.length > 0) {
            const newRelations = tagIds.map(tagId => ({
                task_id: taskId,
                tag_id: tagId
            }));

            const { error } = await supabase
                .from('task_tags')
                .insert(newRelations);

            if (error) throw error;
        }

        return true;
    } catch (error) {
        console.error('Error al establecer etiquetas de la tarea:', error);
        throw error;
    }
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Buscar etiquetas por nombre
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Promise<Array>} Array de etiquetas que coinciden
 */
export const searchTags = async (searchTerm) => {
    try {
        const { data, error } = await supabase
            .from('tags')
            .select('*')
            .ilike('name', `%${searchTerm}%`)
            .order('name', { ascending: true });

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error('Error al buscar etiquetas:', error);
        throw error;
    }
};

/**
 * Verificar si una etiqueta ya existe con ese nombre
 * @param {string} tagName - Nombre de la etiqueta
 * @returns {Promise<Object|null>} Etiqueta si existe, null si no
 */
export const findTagByName = async (tagName) => {
    try {
        const { data, error } = await supabase
            .from('tags')
            .select('*')
            .ilike('name', tagName)
            .maybeSingle();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al buscar etiqueta por nombre:', error);
        throw error;
    }
};

/**
 * Obtener o crear una etiqueta por nombre
 * @param {string} tagName - Nombre de la etiqueta
 * @param {string} color - Color opcional
 * @returns {Promise<Object>} Etiqueta existente o recién creada
 */
export const getOrCreateTag = async (tagName, color = '#3B82F6') => {
    try {
        // Intentar encontrar la etiqueta existente
        const existingTag = await findTagByName(tagName);

        if (existingTag) {
            return existingTag;
        }

        // Si no existe, crearla
        return await createTag({
            name: tagName,
            color: color
        });
    } catch (error) {
        console.error('Error al obtener o crear etiqueta:', error);
        throw error;
    }
};

/**
 * Obtener estadísticas de uso de una etiqueta
 * @param {number} tagId - ID de la etiqueta
 * @returns {Promise<Object>} Estadísticas de uso
 */
export const getTagUsageStats = async (tagId) => {
    try {
        const [projectsData, tasksData] = await Promise.all([
            supabase
                .from('project_tags')
                .select('project_id', { count: 'exact' })
                .eq('tag_id', tagId),
            supabase
                .from('task_tags')
                .select('task_id', { count: 'exact' })
                .eq('tag_id', tagId)
        ]);

        return {
            projects_count: projectsData.count || 0,
            tasks_count: tasksData.count || 0,
            total_usage: (projectsData.count || 0) + (tasksData.count || 0)
        };
    } catch (error) {
        console.error('Error al obtener estadísticas de etiqueta:', error);
        throw error;
    }
};
