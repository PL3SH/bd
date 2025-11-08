// src/js/views/taskModal.js

/**
 * Modal de Tarea
 * Maneja la creación y edición de tareas
 */

import * as TasksService from '../services/tasks.js';
import * as UI from '../ui.js';
import { showToast, isValidDate, getCurrentDate } from '../utils/helpers.js';

/**
 * Mostrar modal para crear una nueva tarea
 */
export const showTaskModal = (projectId, task = null) => {
    const isEditing = task !== null;
    const title = isEditing ? 'Editar Tarea' : 'Nueva Tarea';

    const modalContent = UI.createModalOverlay(
        title,
        createTaskForm(projectId, task),
        `
            <button
                type="button"
                class="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                onclick="window.closeModalHandler()"
            >
                Cancelar
            </button>
            <button
                type="submit"
                form="task-form"
                class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                id="task-submit-btn"
            >
                ${isEditing ? 'Guardar Cambios' : 'Crear Tarea'}
            </button>
        `
    );

    UI.showModal(modalContent);

    // Setup form handler
    setupTaskFormHandler(projectId, task);
};

/**
 * Crear formulario de tarea
 */
const createTaskForm = (projectId, task = null) => {
    const isEditing = task !== null;

    return `
        <form id="task-form" class="space-y-4">
            <input type="hidden" name="project_id" value="${projectId}">

            <!-- Nombre -->
            <div>
                <label for="task-name" class="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de la Tarea *
                </label>
                <input
                    type="text"
                    id="task-name"
                    name="name"
                    required
                    value="${isEditing ? task.name : ''}"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Ej: Diseñar interfaz de usuario"
                >
            </div>

            <!-- Descripción -->
            <div>
                <label for="task-description" class="block text-sm font-medium text-gray-700 mb-2">
                    Descripción *
                </label>
                <textarea
                    id="task-description"
                    name="description"
                    required
                    rows="4"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    placeholder="Describe la tarea en detalle..."
                >${isEditing && task.description ? task.description : ''}</textarea>
            </div>

            <!-- Fecha de vencimiento y Prioridad -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <!-- Fecha de vencimiento -->
                <div>
                    <label for="task-due-date" class="block text-sm font-medium text-gray-700 mb-2">
                        Fecha de Vencimiento
                    </label>
                    <input
                        type="date"
                        id="task-due-date"
                        name="due_date"
                        value="${isEditing && task.due_date ? task.due_date : ''}"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                </div>

                <!-- Prioridad -->
                <div>
                    <label for="task-priority" class="block text-sm font-medium text-gray-700 mb-2">
                        Prioridad
                    </label>
                    <select
                        id="task-priority"
                        name="priority"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                        <option value="normal" ${isEditing && task.priority === 'normal' ? 'selected' : ''}>Normal</option>
                        <option value="irrelevant" ${isEditing && task.priority === 'irrelevant' ? 'selected' : ''}>Irrelevante</option>
                        <option value="important" ${isEditing && task.priority === 'important' ? 'selected' : ''}>Importante</option>
                        <option value="critical" ${isEditing && task.priority === 'critical' ? 'selected' : ''}>Crítica</option>
                    </select>
                </div>
            </div>

            <!-- Estado -->
            <div>
                <label for="task-status" class="block text-sm font-medium text-gray-700 mb-2">
                    Estado
                </label>
                <select
                    id="task-status"
                    name="status"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                    <option value="active" ${isEditing && task.status === 'active' ? 'selected' : ''}>Activo</option>
                    <option value="in_progress" ${isEditing && task.status === 'in_progress' ? 'selected' : ''}>En Progreso</option>
                    <option value="paused" ${isEditing && task.status === 'paused' ? 'selected' : ''}>Pausado</option>
                    <option value="under_review" ${isEditing && task.status === 'under_review' ? 'selected' : ''}>En Revisión</option>
                    <option value="completed" ${isEditing && task.status === 'completed' ? 'selected' : ''}>Completado</option>
                    <option value="cancelled" ${isEditing && task.status === 'cancelled' ? 'selected' : ''}>Cancelado</option>
                </select>
            </div>

            <!-- Error message -->
            <div id="task-form-error" class="hidden text-red-500 text-sm p-3 bg-red-50 rounded-lg"></div>
        </form>
    `;
};

/**
 * Configurar manejador del formulario
 */
const setupTaskFormHandler = (projectId, task = null) => {
    const form = document.getElementById('task-form');
    const submitBtn = document.getElementById('task-submit-btn');
    const errorElement = document.getElementById('task-form-error');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Limpiar errores previos
        errorElement.classList.add('hidden');

        const formData = new FormData(form);
        const taskData = {
            project_id: parseInt(projectId),
            name: formData.get('name').trim(),
            description: formData.get('description').trim(),
            due_date: formData.get('due_date') || null,
            priority: formData.get('priority'),
            status: formData.get('status')
        };

        // Validaciones
        if (!taskData.name) {
            showError(errorElement, 'El nombre de la tarea es requerido');
            return;
        }

        if (!taskData.description) {
            showError(errorElement, 'La descripción de la tarea es requerida');
            return;
        }

        // Deshabilitar botón
        UI.disableButton(submitBtn, 'Guardando...');

        let result;
        if (task) {
            // Actualizar tarea existente
            result = await TasksService.updateTask(task.id, taskData);
        } else {
            // Crear nueva tarea
            result = await TasksService.createTask(taskData);
        }

        UI.enableButton(submitBtn);

        if (result.success) {
            showToast(
                task ? 'Tarea actualizada exitosamente' : 'Tarea creada exitosamente',
                'success'
            );
            UI.closeModal();

            // Recargar tareas del proyecto actual
            if (window.viewProjectDetails) {
                await window.viewProjectDetails(projectId);
            }
        } else {
            showError(errorElement, result.error || 'Error al guardar tarea');
        }
    });
};

/**
 * Mostrar error en el formulario
 */
const showError = (errorElement, message) => {
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
    }
};

/**
 * Editar tarea
 */
export const editTask = async (taskId) => {
    // Obtener datos de la tarea
    const result = await TasksService.getTaskById(taskId);

    if (result.success) {
        showTaskModal(result.data.project_id, result.data);
    } else {
        showToast(result.error || 'Error al cargar tarea', 'error');
    }
};

/**
 * Eliminar tarea
 */
export const deleteTask = async (taskId) => {
    const confirmed = confirm('¿Estás seguro de que quieres eliminar esta tarea? Esta acción no se puede deshacer.');

    if (!confirmed) return;

    // Obtener el project_id antes de eliminar
    const taskResult = await TasksService.getTaskById(taskId);
    if (!taskResult.success) {
        showToast('Error al obtener información de la tarea', 'error');
        return;
    }

    const projectId = taskResult.data.project_id;

    const result = await TasksService.deleteTask(taskId);

    if (result.success) {
        showToast('Tarea eliminada exitosamente', 'success');

        // Recargar tareas del proyecto actual
        if (window.viewProjectDetails) {
            await window.viewProjectDetails(projectId);
        }
    } else {
        showToast(result.error || 'Error al eliminar tarea', 'error');
    }
};

/**
 * Marcar tarea como completada
 */
export const completeTask = async (taskId) => {
    // Obtener el project_id antes de actualizar
    const taskResult = await TasksService.getTaskById(taskId);
    if (!taskResult.success) {
        showToast('Error al obtener información de la tarea', 'error');
        return;
    }

    const projectId = taskResult.data.project_id;

    const result = await TasksService.updateTask(taskId, { status: 'completed' });

    if (result.success) {
        showToast('Tarea completada', 'success');

        // Recargar tareas del proyecto actual
        if (window.viewProjectDetails) {
            await window.viewProjectDetails(projectId);
        }
    } else {
        showToast(result.error || 'Error al completar tarea', 'error');
    }
};

/**
 * Toggle estado de completado de tarea (checkbox)
 */
export const toggleTaskComplete = async (taskId, isCompleted) => {
    const newStatus = isCompleted ? 'completed' : 'active';

    // Obtener el project_id antes de actualizar
    const taskResult = await TasksService.getTaskById(taskId);
    if (!taskResult.success) {
        showToast('Error al obtener información de la tarea', 'error');
        return;
    }

    const projectId = taskResult.data.project_id;

    const result = await TasksService.updateTask(taskId, { status: newStatus });

    if (result.success) {
        showToast(
            isCompleted ? 'Tarea completada' : 'Tarea reactivada',
            'success'
        );

        // Recargar tareas del proyecto actual
        if (window.viewProjectDetails) {
            await window.viewProjectDetails(projectId);
        }
    } else {
        showToast(result.error || 'Error al actualizar tarea', 'error');
    }
};

// Exponer funciones globalmente
window.showTaskModal = showTaskModal;
window.editTask = editTask;
window.deleteTask = deleteTask;
window.completeTask = completeTask;
window.toggleTaskComplete = toggleTaskComplete;

console.log('✅ Módulo taskModal.js cargado');
