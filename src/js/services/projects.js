// src/js/services/projects.js

import supabase from './supabaseClient.js';

/**
 * Servicio de Proyectos
 * Maneja todas las operaciones CRUD para proyectos
 * Los proyectos están protegidos por RLS (Row Level Security)
 * Solo se pueden acceder a proyectos del usuario autenticado
 */

/**
 * Obtener todos los proyectos del usuario autenticado
 * @returns {Object} { success: boolean, data: Array|null, error: string|null }
 */
export const getAllProjects = async () => {
    try {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error al obtener proyectos:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Error al cargar proyectos'
            };
        }

        console.log('Proyectos obtenidos:', data);

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getAllProjects:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al obtener proyectos'
        };
    }
};

/**
 * Obtener un proyecto específico por ID
 * @param {number} projectId - ID del proyecto
 * @returns {Object} { success: boolean, data: Object|null, error: string|null }
 */
export const getProjectById = async (projectId) => {
    try {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('id', projectId)
            .single();

        if (error) {
            console.error('Error al obtener proyecto:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Proyecto no encontrado'
            };
        }

        console.log('Proyecto obtenido:', data);

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getProjectById:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al obtener proyecto'
        };
    }
};

/**
 * Crear un nuevo proyecto
 * @param {Object} projectData - Datos del proyecto
 * @param {string} projectData.name - Nombre del proyecto
 * @param {string} projectData.description - Descripción del proyecto
 * @param {string} projectData.start_date - Fecha de inicio (YYYY-MM-DD)
 * @param {string} projectData.end_date - Fecha de fin (YYYY-MM-DD)
 * @param {string} projectData.status - Estado del proyecto (default: 'active')
 * @returns {Object} { success: boolean, data: Object|null, error: string|null }
 */
export const createProject = async (projectData) => {
    try {
        // Obtener el usuario actual para asociar el proyecto
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            return {
                success: false,
                data: null,
                error: 'Usuario no autenticado'
            };
        }

        // Preparar datos del proyecto
        const newProject = {
            user_id: user.id,
            name: projectData.name,
            description: projectData.description || null,
            start_date: projectData.start_date || null,
            end_date: projectData.end_date || null,
            status: projectData.status || 'active'
        };

        const { data, error } = await supabase
            .from('projects')
            .insert([newProject])
            .select()
            .single();

        if (error) {
            console.error('Error al crear proyecto:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Error al crear proyecto'
            };
        }

        console.log('Proyecto creado exitosamente:', data);

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en createProject:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al crear proyecto'
        };
    }
};

/**
 * Actualizar un proyecto existente
 * @param {number} projectId - ID del proyecto a actualizar
 * @param {Object} projectData - Datos a actualizar
 * @returns {Object} { success: boolean, data: Object|null, error: string|null }
 */
export const updateProject = async (projectId, projectData) => {
    try {
        const { data, error } = await supabase
            .from('projects')
            .update(projectData)
            .eq('id', projectId)
            .select()
            .single();

        if (error) {
            console.error('Error al actualizar proyecto:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Error al actualizar proyecto'
            };
        }

        console.log('Proyecto actualizado exitosamente:', data);

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en updateProject:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al actualizar proyecto'
        };
    }
};

/**
 * Eliminar un proyecto
 * @param {number} projectId - ID del proyecto a eliminar
 * @returns {Object} { success: boolean, error: string|null }
 */
export const deleteProject = async (projectId) => {
    try {
        const { error } = await supabase
            .from('projects')
            .delete()
            .eq('id', projectId);

        if (error) {
            console.error('Error al eliminar proyecto:', error);
            return {
                success: false,
                error: error.message || 'Error al eliminar proyecto'
            };
        }

        console.log('Proyecto eliminado exitosamente');

        return {
            success: true,
            error: null
        };

    } catch (error) {
        console.error('Excepción en deleteProject:', error);
        return {
            success: false,
            error: 'Error inesperado al eliminar proyecto'
        };
    }
};

/**
 * Obtener proyectos filtrados por estado
 * @param {string} status - Estado del proyecto ('active', 'in_progress', 'paused', 'under_review', 'cancelled', 'completed')
 * @returns {Object} { success: boolean, data: Array|null, error: string|null }
 */
export const getProjectsByStatus = async (status) => {
    try {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('status', status)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error al obtener proyectos por estado:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Error al filtrar proyectos'
            };
        }

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getProjectsByStatus:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al filtrar proyectos'
        };
    }
};

/**
 * Buscar proyectos por nombre
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Object} { success: boolean, data: Array|null, error: string|null }
 */
export const searchProjects = async (searchTerm) => {
    try {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .ilike('name', `%${searchTerm}%`)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error al buscar proyectos:', error);
            return {
                success: false,
                data: null,
                error: error.message || 'Error al buscar proyectos'
            };
        }

        return {
            success: true,
            data: data,
            error: null
        };

    } catch (error) {
        console.error('Excepción en searchProjects:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al buscar proyectos'
        };
    }
};

/**
 * Contar proyectos por estado
 * @returns {Object} { success: boolean, data: Object|null, error: string|null }
 */
export const getProjectsCountByStatus = async () => {
    try {
        const { data, error } = await supabase
            .from('projects')
            .select('status');

        if (error) {
            console.error('Error al contar proyectos:', error);
            return {
                success: false,
                data: null,
                error: error.message
            };
        }

        // Contar proyectos por estado
        const counts = data.reduce((acc, project) => {
            acc[project.status] = (acc[project.status] || 0) + 1;
            return acc;
        }, {});

        return {
            success: true,
            data: counts,
            error: null
        };

    } catch (error) {
        console.error('Excepción en getProjectsCountByStatus:', error);
        return {
            success: false,
            data: null,
            error: 'Error inesperado al contar proyectos'
        };
    }
};
