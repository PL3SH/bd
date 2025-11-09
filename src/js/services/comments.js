// src/js/services/comments.js

/**
 * Servicio para gestionar comentarios
 * Permite CRUD de comentarios en proyectos y tareas con soporte para hilos
 */

import supabase from "./supabaseClient.js";

/**
 * Obtener todos los comentarios de un proyecto
 * @param {number} projectId - ID del proyecto
 * @param {boolean} includeReplies - Si incluir respuestas anidadas (default: true)
 * @returns {Promise<Array>} Array de comentarios
 */
export const getProjectComments = async (projectId, includeReplies = true) => {
    try {
        let query = supabase
            .from("comments")
            .select("*")
            .eq("project_id", projectId);

        if (!includeReplies) {
            query = query.is("parent_comment_id", null);
        }

        query = query.order("created_at", { ascending: false });

        const { data, error } = await query;

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error("Error al obtener comentarios del proyecto:", error);
        throw error;
    }
};

/**
 * Obtener todos los comentarios de una tarea
 * @param {number} taskId - ID de la tarea
 * @param {boolean} includeReplies - Si incluir respuestas anidadas (default: true)
 * @returns {Promise<Array>} Array de comentarios
 */
export const getTaskComments = async (taskId, includeReplies = true) => {
    try {
        let query = supabase.from("comments").select("*").eq("task_id", taskId);

        if (!includeReplies) {
            query = query.is("parent_comment_id", null);
        }

        query = query.order("created_at", { ascending: false });

        const { data, error } = await query;

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error("Error al obtener comentarios de la tarea:", error);
        throw error;
    }
};

/**
 * Obtener un comentario por ID
 * @param {number} commentId - ID del comentario
 * @returns {Promise<Object>} Comentario encontrado
 */
export const getCommentById = async (commentId) => {
    try {
        const { data, error } = await supabase
            .from("comments")
            .select("*")
            .eq("id", commentId)
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error("Error al obtener comentario:", error);
        throw error;
    }
};

/**
 * Crear un comentario en un proyecto
 * @param {number} projectId - ID del proyecto
 * @param {string} content - Contenido del comentario
 * @param {number} parentCommentId - ID del comentario padre (opcional, para respuestas)
 * @returns {Promise<Object>} Comentario creado
 */
export const createProjectComment = async (
    projectId,
    content,
    parentCommentId = null,
) => {
    try {
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) throw new Error("Usuario no autenticado");

        const newComment = {
            user_id: user.id,
            project_id: projectId,
            content: content,
            parent_comment_id: parentCommentId,
        };

        const { data, error } = await supabase
            .from("comments")
            .insert([newComment])
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error("Error al crear comentario en proyecto:", error);
        throw error;
    }
};

/**
 * Crear un comentario en una tarea
 * @param {number} taskId - ID de la tarea
 * @param {string} content - Contenido del comentario
 * @param {number} parentCommentId - ID del comentario padre (opcional, para respuestas)
 * @returns {Promise<Object>} Comentario creado
 */
export const createTaskComment = async (
    taskId,
    content,
    parentCommentId = null,
) => {
    try {
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) throw new Error("Usuario no autenticado");

        const newComment = {
            user_id: user.id,
            task_id: taskId,
            content: content,
            parent_comment_id: parentCommentId,
        };

        const { data, error } = await supabase
            .from("comments")
            .insert([newComment])
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error("Error al crear comentario en tarea:", error);
        throw error;
    }
};

/**
 * Actualizar un comentario
 * @param {number} commentId - ID del comentario
 * @param {string} content - Nuevo contenido
 * @returns {Promise<Object>} Comentario actualizado
 */
export const updateComment = async (commentId, content) => {
    try {
        const { data, error } = await supabase
            .from("comments")
            .update({ content })
            .eq("id", commentId)
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error("Error al actualizar comentario:", error);
        throw error;
    }
};

/**
 * Eliminar un comentario
 * @param {number} commentId - ID del comentario
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export const deleteComment = async (commentId) => {
    try {
        const { error } = await supabase
            .from("comments")
            .delete()
            .eq("id", commentId);

        if (error) throw error;

        return true;
    } catch (error) {
        console.error("Error al eliminar comentario:", error);
        throw error;
    }
};

// ============================================
// THREADED COMMENTS (REPLIES)
// ============================================

/**
 * Obtener respuestas de un comentario
 * @param {number} parentCommentId - ID del comentario padre
 * @returns {Promise<Array>} Array de respuestas
 */
export const getCommentReplies = async (parentCommentId) => {
    try {
        const { data, error } = await supabase
            .from("comments")
            .select("*")
            .eq("parent_comment_id", parentCommentId)
            .order("created_at", { ascending: true });

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error("Error al obtener respuestas del comentario:", error);
        throw error;
    }
};

/**
 * Crear una respuesta a un comentario
 * @param {number} parentCommentId - ID del comentario padre
 * @param {string} content - Contenido de la respuesta
 * @returns {Promise<Object>} Respuesta creada
 */
export const replyToComment = async (parentCommentId, content) => {
    try {
        // Obtener el comentario padre para saber si es de proyecto o tarea
        const parentComment = await getCommentById(parentCommentId);

        if (!parentComment) {
            throw new Error("Comentario padre no encontrado");
        }

        // Crear respuesta en el mismo contexto (proyecto o tarea)
        if (parentComment.project_id) {
            return await createProjectComment(
                parentComment.project_id,
                content,
                parentCommentId,
            );
        } else if (parentComment.task_id) {
            return await createTaskComment(
                parentComment.task_id,
                content,
                parentCommentId,
            );
        }
    } catch (error) {
        console.error("Error al responder comentario:", error);
        throw error;
    }
};

// Alias para compatibilidad
export const createCommentReply = replyToComment;

/**
 * Contar respuestas de un comentario
 * @param {number} commentId - ID del comentario
 * @returns {Promise<number>} Cantidad de respuestas
 */
export const countCommentReplies = async (commentId) => {
    try {
        const { count, error } = await supabase
            .from("comments")
            .select("*", { count: "exact", head: true })
            .eq("parent_comment_id", commentId);

        if (error) throw error;

        return count || 0;
    } catch (error) {
        console.error("Error al contar respuestas:", error);
        throw error;
    }
};

// ============================================
// COMMENTS WITH NESTED STRUCTURE
// ============================================

/**
 * Obtener comentarios de un proyecto con estructura anidada (hilos)
 * @param {number} projectId - ID del proyecto
 * @returns {Promise<Array>} Array de comentarios con respuestas anidadas
 */
export const getProjectCommentsThreaded = async (projectId) => {
    try {
        // Obtener todos los comentarios
        const allComments = await getProjectComments(projectId, true);

        // Organizar en estructura de árbol
        const commentMap = {};
        const rootComments = [];

        // Primer paso: crear mapa de comentarios
        allComments.forEach((comment) => {
            commentMap[comment.id] = { ...comment, replies: [] };
        });

        // Segundo paso: construir árbol
        allComments.forEach((comment) => {
            if (comment.parent_comment_id === null) {
                // Es un comentario raíz
                rootComments.push(commentMap[comment.id]);
            } else {
                // Es una respuesta, agregarlo al padre
                const parent = commentMap[comment.parent_comment_id];
                if (parent) {
                    parent.replies.push(commentMap[comment.id]);
                }
            }
        });

        return rootComments;
    } catch (error) {
        console.error(
            "Error al obtener comentarios anidados del proyecto:",
            error,
        );
        throw error;
    }
};

/**
 * Obtener comentarios de una tarea con estructura anidada (hilos)
 * @param {number} taskId - ID de la tarea
 * @returns {Promise<Array>} Array de comentarios con respuestas anidadas
 */
export const getTaskCommentsThreaded = async (taskId) => {
    try {
        // Obtener todos los comentarios
        const allComments = await getTaskComments(taskId, true);

        // Organizar en estructura de árbol
        const commentMap = {};
        const rootComments = [];

        // Primer paso: crear mapa de comentarios
        allComments.forEach((comment) => {
            commentMap[comment.id] = { ...comment, replies: [] };
        });

        // Segundo paso: construir árbol
        allComments.forEach((comment) => {
            if (comment.parent_comment_id === null) {
                // Es un comentario raíz
                rootComments.push(commentMap[comment.id]);
            } else {
                // Es una respuesta, agregarlo al padre
                const parent = commentMap[comment.parent_comment_id];
                if (parent) {
                    parent.replies.push(commentMap[comment.id]);
                }
            }
        });

        return rootComments;
    } catch (error) {
        console.error(
            "Error al obtener comentarios anidados de la tarea:",
            error,
        );
        throw error;
    }
};

// ============================================
// STATISTICS & COUNTS
// ============================================

/**
 * Contar comentarios de un proyecto
 * @param {number} projectId - ID del proyecto
 * @returns {Promise<number>} Cantidad de comentarios
 */
export const countProjectComments = async (projectId) => {
    try {
        const { count, error } = await supabase
            .from("comments")
            .select("*", { count: "exact", head: true })
            .eq("project_id", projectId);

        if (error) throw error;

        return count || 0;
    } catch (error) {
        console.error("Error al contar comentarios del proyecto:", error);
        throw error;
    }
};

/**
 * Contar comentarios de una tarea
 * @param {number} taskId - ID de la tarea
 * @returns {Promise<number>} Cantidad de comentarios
 */
export const countTaskComments = async (taskId) => {
    try {
        const { count, error } = await supabase
            .from("comments")
            .select("*", { count: "exact", head: true })
            .eq("task_id", taskId);

        if (error) throw error;

        return count || 0;
    } catch (error) {
        console.error("Error al contar comentarios de la tarea:", error);
        throw error;
    }
};

/**
 * Obtener comentarios recientes del usuario
 * @param {number} limit - Cantidad de comentarios a obtener (default: 10)
 * @returns {Promise<Array>} Array de comentarios recientes
 */
export const getUserRecentComments = async (limit = 10) => {
    try {
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) throw new Error("Usuario no autenticado");

        const { data, error } = await supabase
            .from("comments")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(limit);

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error(
            "Error al obtener comentarios recientes del usuario:",
            error,
        );
        throw error;
    }
};

// ============================================
// SEARCH & FILTER
// ============================================

/**
 * Buscar comentarios por contenido en un proyecto
 * @param {number} projectId - ID del proyecto
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Promise<Array>} Array de comentarios que coinciden
 */
export const searchProjectComments = async (projectId, searchTerm) => {
    try {
        const { data, error } = await supabase
            .from("comments")
            .select("*")
            .eq("project_id", projectId)
            .ilike("content", `%${searchTerm}%`)
            .order("created_at", { ascending: false });

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error("Error al buscar comentarios en proyecto:", error);
        throw error;
    }
};

/**
 * Buscar comentarios por contenido en una tarea
 * @param {number} taskId - ID de la tarea
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Promise<Array>} Array de comentarios que coinciden
 */
export const searchTaskComments = async (taskId, searchTerm) => {
    try {
        const { data, error } = await supabase
            .from("comments")
            .select("*")
            .eq("task_id", taskId)
            .ilike("content", `%${searchTerm}%`)
            .order("created_at", { ascending: false });

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error("Error al buscar comentarios en tarea:", error);
        throw error;
    }
};

/**
 * Obtener comentarios editados de un proyecto
 * @param {number} projectId - ID del proyecto
 * @returns {Promise<Array>} Array de comentarios editados
 */
export const getEditedProjectComments = async (projectId) => {
    try {
        const { data, error } = await supabase
            .from("comments")
            .select("*")
            .eq("project_id", projectId)
            .eq("is_edited", true)
            .order("updated_at", { ascending: false });

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error("Error al obtener comentarios editados:", error);
        throw error;
    }
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Verificar si un usuario es dueño de un comentario
 * @param {number} commentId - ID del comentario
 * @returns {Promise<boolean>} true si el usuario es dueño
 */
export const isCommentOwner = async (commentId) => {
    try {
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) return false;

        const comment = await getCommentById(commentId);

        return comment && comment.user_id === user.id;
    } catch (error) {
        console.error("Error al verificar propiedad del comentario:", error);
        return false;
    }
};

/**
 * Obtener estadísticas de comentarios del usuario
 * @returns {Promise<Object>} Estadísticas de comentarios
 */
export const getUserCommentStats = async () => {
    try {
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) throw new Error("Usuario no autenticado");

        const { count: totalComments } = await supabase
            .from("comments")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id);

        const { count: editedComments } = await supabase
            .from("comments")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id)
            .eq("is_edited", true);

        const { count: repliesCount } = await supabase
            .from("comments")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id)
            .not("parent_comment_id", "is", null);

        return {
            total_comments: totalComments || 0,
            edited_comments: editedComments || 0,
            replies: repliesCount || 0,
            direct_comments: (totalComments || 0) - (repliesCount || 0),
        };
    } catch (error) {
        console.error("Error al obtener estadísticas de comentarios:", error);
        throw error;
    }
};

/**
 * Obtener la actividad de comentarios en un rango de fechas
 * @param {Date} startDate - Fecha de inicio
 * @param {Date} endDate - Fecha de fin
 * @returns {Promise<Array>} Array de comentarios en el rango
 */
export const getCommentsInDateRange = async (startDate, endDate) => {
    try {
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) throw new Error("Usuario no autenticado");

        const { data, error } = await supabase
            .from("comments")
            .select("*")
            .eq("user_id", user.id)
            .gte("created_at", startDate.toISOString())
            .lte("created_at", endDate.toISOString())
            .order("created_at", { ascending: false });

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error(
            "Error al obtener comentarios en rango de fechas:",
            error,
        );
        throw error;
    }
};
