// src/js/services/tasks.js

import supabase from './supabaseClient.js';

/**
 * Servicio de Tareas
 * Maneja todas las operaciones CRUD para tareas
 * Las tareas están protegidas por RLS (Row Level Security)
 * Solo se pueden acceder a tareas de proyectos del usuario autenticado
 */

/**
 * Obtener todas las tareas de un proyecto
 * @param {number} projectId - ID del proyecto
 * @returns {Object} { success: boolean, data: Array|null, error: string|null }
 */
export const getTasksByProject = async (projectId) => {
    try {
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('project_id', projectId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error al obtener tareas:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Error al cargar tareas'
            };
        }

        console.log('Tareas obtenidas:', data);

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getTasksByProject:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al obtener tareas'
        };
    }
};

/**
 * Obtener una tarea específica por ID
 * @param {number} taskId - ID de la tarea
 * @returns {Object} { success: boolean, data: Object|null, error: string|null }
 */
export const getTaskById = async (taskId) => {
    try {
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('id', taskId)
            .single();

        if (error) {
            console.error('Error al obtener tarea:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Tarea no encontrada'
            };
        }

        console.log('Tarea obtenida:', data);

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getTaskById:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al obtener tarea'
        };
    }
};

/**
 * Crear una nueva tarea
 * @param {Object} taskData - Datos de la tarea
 * @param {number} taskData.project_id - ID del proyecto al que pertenece
 * @param {string} taskData.name - Nombre de la tarea
 * @param {string} taskData.description - Descripción de la tarea
 * @param {string} taskData.due_date - Fecha de vencimiento (YYYY-MM-DD)
 * @param {string} taskData.priority - Prioridad ('normal', 'irrelevant', 'important', 'critical')
 * @param {string} taskData.status - Estado de la tarea (default: 'active')
 * @returns {Object} { success: boolean, data: Object|null, error: string|null }
 */
export const createTask = async (taskData) => {
    try {
        // Validar que project_id existe
        if (!taskData.project_id) {
            return {
                success: false,
                data: null,
                error: 'El ID del proyecto es requerido'
            };
        }

        // Validar campos requeridos
        if (!taskData.name || !taskData.description) {
            return {
                success: false,
                data: null,
                error: 'El nombre y la descripción son requeridos'
            };
        }

        // Preparar datos de la tarea
        const newTask = {
            project_id: taskData.project_id,
            name: taskData.name,
            description: taskData.description,
            due_date: taskData.due_date || null,
            priority: taskData.priority || 'normal',
            status: taskData.status || 'active'
        };

        const { data, error } = await supabase
            .from('tasks')
            .insert([newTask])
            .select()
            .single();

        if (error) {
            console.error('Error al crear tarea:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Error al crear tarea'
            };
        }

        console.log('Tarea creada exitosamente:', data);

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en createTask:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al crear tarea'
        };
    }
};

/**
 * Actualizar una tarea existente
 * @param {number} taskId - ID de la tarea a actualizar
 * @param {Object} taskData - Datos a actualizar
 * @returns {Object} { success: boolean, data: Object|null, error: string|null }
 */
export const updateTask = async (taskId, taskData) => {
    try {
        const { data, error } = await supabase
            .from('tasks')
            .update(taskData)
            .eq('id', taskId)
            .select()
            .single();

        if (error) {
            console.error('Error al actualizar tarea:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Error al actualizar tarea'
            };
        }

        console.log('Tarea actualizada exitosamente:', data);

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en updateTask:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al actualizar tarea'
        };
    }
};

/**
 * Eliminar una tarea
 * @param {number} taskId - ID de la tarea a eliminar
 * @returns {Object} { success: boolean, error: string|null }
 */
export const deleteTask = async (taskId) => {
    try {
        const { error } = await supabase
            .from('tasks')
            .delete()
            .eq('id', taskId);

        if (error) {
            console.error('Error al eliminar tarea:', error);
            return {
                success: false,
                error: error.message || 'Error al eliminar tarea'
            };
        }

        console.log('Tarea eliminada exitosamente');

        return {
            success: true,
            error: null
        };

    } catch (error) {
        console.error('Excepción en deleteTask:', error);
        return {
            success: false,
            error: 'Error inesperado al eliminar tarea'
        };
    }
};

/**
 * Obtener tareas filtradas por estado
 * @param {number} projectId - ID del proyecto
 * @param {string} status - Estado de la tarea
 * @returns {Object} { success: boolean, data: Array|null, error: string|null }
 */
export const getTasksByStatus = async (projectId, status) => {
    try {
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('project_id', projectId)
            .eq('status', status)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error al obtener tareas por estado:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Error al filtrar tareas'
            };
        }

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getTasksByStatus:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al filtrar tareas'
        };
    }
};

/**
 * Obtener tareas filtradas por prioridad
 * @param {number} projectId - ID del proyecto
 * @param {string} priority - Prioridad de la tarea
 * @returns {Object} { success: boolean, data: Array|null, error: string|null }
 */
export const getTasksByPriority = async (projectId, priority) => {
    try {
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('project_id', projectId)
            .eq('priority', priority)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error al obtener tareas por prioridad:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Error al filtrar tareas'
            };
        }

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getTasksByPriority:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al filtrar tareas'
        };
    }
};

/**
 * Buscar tareas por nombre
 * @param {number} projectId - ID del proyecto
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Object} { success: boolean, data: Array|null, error: string|null }
 */
export const searchTasks = async (projectId, searchTerm) => {
    try {
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('project_id', projectId)
            .ilike('name', `%${searchTerm}%`)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error al buscar tareas:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Error al buscar tareas'
            };
        }

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en searchTasks:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al buscar tareas'
        };
    }
};

/**
 * Contar tareas por estado de un proyecto
 * @param {number} projectId - ID del proyecto
 * @returns {Object} { success: boolean, data: Object|null, error: string|null }
 */
export const getTasksCountByStatus = async (projectId) => {
    try {
        const { data, error } = await supabase
            .from('tasks')
            .select('status')
            .eq('project_id', projectId);

        if (error) {
            console.error('Error al contar tareas:', error);
            return {
                success: false,
                data: null,
                error: error.message
            };
        }

        // Contar tareas por estado
        const counts = data.reduce((acc, task) => {
            acc[task.status] = (acc[task.status] || 0) + 1;
            return acc;
        }, {});

        return {
            success: true,
            data: counts,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getTasksCountByStatus:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al contar tareas'
        };
    }
};

/**
 * Contar tareas por prioridad de un proyecto
 * @param {number} projectId - ID del proyecto
 * @returns {Object} { success: boolean, data: Object|null, error: string|null }
 */
export const getTasksCountByPriority = async (projectId) => {
    try {
        const { data, error } = await supabase
            .from('tasks')
            .select('priority')
            .eq('project_id', projectId);

        if (error) {
            console.error('Error al contar tareas por prioridad:', error);
            return {
                success: false,
                data: null,
                error: error.message
            };
        }

        // Contar tareas por prioridad
        const counts = data.reduce((acc, task) => {
            acc[task.priority] = (acc[task.priority] || 0) + 1;
            return acc;
        }, {});

        return {
            success: true,
            data: counts,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getTasksCountByPriority:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al contar tareas'
        };
    }
};

/**
 * Obtener tareas con fecha de vencimiento próxima
 * @param {number} projectId - ID del proyecto
 * @param {number} days - Número de días hacia adelante (default: 7)
 * @returns {Object} { success: boolean, data: Array|null, error: string|null }
 */
export const getUpcomingTasks = async (projectId, days = 7) => {
    try {
        const today = new Date();
        const futureDate = new Date();
        futureDate.setDate(today.getDate() + days);

        const todayStr = today.toISOString().split('T')[0];
        const futureDateStr = futureDate.toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('project_id', projectId)
            .gte('due_date', todayStr)
            .lte('due_date', futureDateStr)
            .order('due_date', { ascending: true });

        if (error) {
            console.error('Error al obtener tareas próximas:', error);
            return {
                success: false,
                data: null,
                error: error.message
            };
        }

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getUpcomingTasks:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al obtener tareas próximas'
        };
    }
};

/**
 * Obtener tareas vencidas
 * @param {number} projectId - ID del proyecto
 * @returns {Object} { success: boolean, data: Array|null, error: string|null }
 */
export const getOverdueTasks = async (projectId) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('project_id', projectId)
            .lt('due_date', today)
            .neq('status', 'completed')
            .order('due_date', { ascending: true });

        if (error) {
            console.error('Error al obtener tareas vencidas:', error);
            return {
                success: false,
                data: null,
                error: error.message
            };
        }

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getOverdueTasks:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al obtener tareas vencidas'
        };
    }
};
