// src/js/views/projectDetailView.js

/**
 * Vista de Detalle de Proyecto
 * Maneja la lógica de la vista de tareas de un proyecto específico
 */

import * as TasksService from '../services/tasks.js';
import { renderTasks } from '../components/taskCard.js';
import * as UI from '../ui.js';
import { showToast } from '../utils/helpers.js';

/**
 * Inicializar la vista de detalle de proyecto
 * @param {number} projectId - ID del proyecto
 */
export const initProjectDetailView = async (projectId) => {
    console.log('📝 Inicializando Project Detail View para proyecto:', projectId);

    const elements = UI.getElements();

    // Mostrar loading
    UI.showTasksLoading();

    // Cargar tareas
    await loadTasks(projectId);
};

/**
 * Cargar y renderizar tareas de un proyecto
 * @param {number} projectId - ID del proyecto
 */
export const loadTasks = async (projectId) => {
    const elements = UI.getElements();

    const result = await TasksService.getTasksByProject(projectId);

    if (result.success) {
        if (result.data.length === 0) {
            UI.showTasksEmpty();
        } else {
            UI.hideTasksLoading();
            renderTasks(result.data, elements.tasksList);
        }

        return result.data;
    } else {
        UI.hideTasksLoading();
        showToast(result.error || 'Error al cargar tareas', 'error');
        return [];
    }
};

/**
 * Refrescar lista de tareas
 * @param {number} projectId - ID del proyecto
 */
export const refreshTasks = async (projectId) => {
    UI.showTasksLoading();
    await loadTasks(projectId);
};

/**
 * Filtrar tareas por estado
 * @param {number} projectId - ID del proyecto
 * @param {string} status - Estado a filtrar
 */
export const filterTasksByStatus = async (projectId, status) => {
    const elements = UI.getElements();
    UI.showTasksLoading();

    if (status === 'all') {
        await loadTasks(projectId);
        return;
    }

    const result = await TasksService.getTasksByStatus(projectId, status);

    if (result.success) {
        UI.hideTasksLoading();

        if (result.data.length === 0) {
            UI.showTasksEmpty();
        } else {
            renderTasks(result.data, elements.tasksList);
        }
    } else {
        UI.hideTasksLoading();
        showToast(result.error || 'Error al filtrar tareas', 'error');
    }
};

/**
 * Filtrar tareas por prioridad
 * @param {number} projectId - ID del proyecto
 * @param {string} priority - Prioridad a filtrar
 */
export const filterTasksByPriority = async (projectId, priority) => {
    const elements = UI.getElements();
    UI.showTasksLoading();

    if (priority === 'all') {
        await loadTasks(projectId);
        return;
    }

    const result = await TasksService.getTasksByPriority(projectId, priority);

    if (result.success) {
        UI.hideTasksLoading();

        if (result.data.length === 0) {
            UI.showTasksEmpty();
        } else {
            renderTasks(result.data, elements.tasksList);
        }
    } else {
        UI.hideTasksLoading();
        showToast(result.error || 'Error al filtrar tareas', 'error');
    }
};

/**
 * Buscar tareas
 * @param {number} projectId - ID del proyecto
 * @param {string} searchTerm - Término de búsqueda
 */
export const searchTasks = async (projectId, searchTerm) => {
    const elements = UI.getElements();

    if (!searchTerm || searchTerm.trim() === '') {
        await loadTasks(projectId);
        return;
    }

    UI.showTasksLoading();

    const result = await TasksService.searchTasks(projectId, searchTerm);

    if (result.success) {
        UI.hideTasksLoading();

        if (result.data.length === 0) {
            elements.tasksList.innerHTML = `
                <div class="text-center py-12 bg-white rounded-lg shadow-md">
                    <p class="text-gray-500">No se encontraron tareas con "${searchTerm}"</p>
                </div>
            `;
        } else {
            renderTasks(result.data, elements.tasksList);
        }
    } else {
        UI.hideTasksLoading();
        showToast(result.error || 'Error al buscar tareas', 'error');
    }
};

/**
 * Obtener tareas vencidas
 * @param {number} projectId - ID del proyecto
 */
export const getOverdueTasks = async (projectId) => {
    const elements = UI.getElements();
    UI.showTasksLoading();

    const result = await TasksService.getOverdueTasks(projectId);

    if (result.success) {
        UI.hideTasksLoading();

        if (result.data.length === 0) {
            showToast('No hay tareas vencidas', 'info');
            await loadTasks(projectId);
        } else {
            renderTasks(result.data, elements.tasksList);
            showToast(`${result.data.length} tarea(s) vencida(s)`, 'info');
        }
    } else {
        UI.hideTasksLoading();
        showToast(result.error || 'Error al obtener tareas vencidas', 'error');
    }
};

/**
 * Obtener tareas próximas
 * @param {number} projectId - ID del proyecto
 * @param {number} days - Número de días hacia adelante
 */
export const getUpcomingTasks = async (projectId, days = 7) => {
    const elements = UI.getElements();
    UI.showTasksLoading();

    const result = await TasksService.getUpcomingTasks(projectId, days);

    if (result.success) {
        UI.hideTasksLoading();

        if (result.data.length === 0) {
            showToast(`No hay tareas próximas en los próximos ${days} días`, 'info');
            await loadTasks(projectId);
        } else {
            renderTasks(result.data, elements.tasksList);
            showToast(`${result.data.length} tarea(s) próxima(s)`, 'info');
        }
    } else {
        UI.hideTasksLoading();
        showToast(result.error || 'Error al obtener tareas próximas', 'error');
    }
};

console.log('✅ Módulo projectDetailView.js cargado');
