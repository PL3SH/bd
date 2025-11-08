// src/js/views/projectModal.js

/**
 * Modal de Proyecto
 * Maneja la creación y edición de proyectos
 */

import * as ProjectsService from '../services/projects.js';
import * as UI from '../ui.js';
import { showToast, isValidDateRange, getCurrentDate } from '../utils/helpers.js';

/**
 * Mostrar modal para crear un nuevo proyecto
 */
export const showProjectModal = (project = null) => {
    const isEditing = project !== null;
    const title = isEditing ? 'Editar Proyecto' : 'Nuevo Proyecto';

    const modalContent = UI.createModalOverlay(
        title,
        createProjectForm(project),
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
                form="project-form"
                class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                id="project-submit-btn"
            >
                ${isEditing ? 'Guardar Cambios' : 'Crear Proyecto'}
            </button>
        `
    );

    UI.showModal(modalContent);

    // Setup form handler
    setupProjectFormHandler(project);
};

/**
 * Crear formulario de proyecto
 */
const createProjectForm = (project = null) => {
    const isEditing = project !== null;

    return `
        <form id="project-form" class="space-y-4">
            <!-- Nombre -->
            <div>
                <label for="project-name" class="block text-sm font-medium text-gray-700 mb-2">
                    Nombre del Proyecto *
                </label>
                <input
                    type="text"
                    id="project-name"
                    name="name"
                    required
                    value="${isEditing ? project.name : ''}"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Ej: Desarrollo de App Móvil"
                >
            </div>

            <!-- Descripción -->
            <div>
                <label for="project-description" class="block text-sm font-medium text-gray-700 mb-2">
                    Descripción
                </label>
                <textarea
                    id="project-description"
                    name="description"
                    rows="4"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    placeholder="Describe brevemente el proyecto..."
                >${isEditing && project.description ? project.description : ''}</textarea>
            </div>

            <!-- Fechas -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <!-- Fecha de inicio -->
                <div>
                    <label for="project-start-date" class="block text-sm font-medium text-gray-700 mb-2">
                        Fecha de Inicio
                    </label>
                    <input
                        type="date"
                        id="project-start-date"
                        name="start_date"
                        value="${isEditing && project.start_date ? project.start_date : ''}"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                </div>

                <!-- Fecha de fin -->
                <div>
                    <label for="project-end-date" class="block text-sm font-medium text-gray-700 mb-2">
                        Fecha de Fin
                    </label>
                    <input
                        type="date"
                        id="project-end-date"
                        name="end_date"
                        value="${isEditing && project.end_date ? project.end_date : ''}"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                </div>
            </div>

            <!-- Estado -->
            <div>
                <label for="project-status" class="block text-sm font-medium text-gray-700 mb-2">
                    Estado
                </label>
                <select
                    id="project-status"
                    name="status"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                    <option value="active" ${isEditing && project.status === 'active' ? 'selected' : ''}>Activo</option>
                    <option value="in_progress" ${isEditing && project.status === 'in_progress' ? 'selected' : ''}>En Progreso</option>
                    <option value="paused" ${isEditing && project.status === 'paused' ? 'selected' : ''}>Pausado</option>
                    <option value="under_review" ${isEditing && project.status === 'under_review' ? 'selected' : ''}>En Revisión</option>
                    <option value="completed" ${isEditing && project.status === 'completed' ? 'selected' : ''}>Completado</option>
                    <option value="cancelled" ${isEditing && project.status === 'cancelled' ? 'selected' : ''}>Cancelado</option>
                </select>
            </div>

            <!-- Error message -->
            <div id="project-form-error" class="hidden text-red-500 text-sm p-3 bg-red-50 rounded-lg"></div>
        </form>
    `;
};

/**
 * Configurar manejador del formulario
 */
const setupProjectFormHandler = (project = null) => {
    const form = document.getElementById('project-form');
    const submitBtn = document.getElementById('project-submit-btn');
    const errorElement = document.getElementById('project-form-error');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Limpiar errores previos
        errorElement.classList.add('hidden');

        const formData = new FormData(form);
        const projectData = {
            name: formData.get('name').trim(),
            description: formData.get('description').trim(),
            start_date: formData.get('start_date') || null,
            end_date: formData.get('end_date') || null,
            status: formData.get('status')
        };

        // Validaciones
        if (!projectData.name) {
            showError(errorElement, 'El nombre del proyecto es requerido');
            return;
        }

        // Validar rango de fechas
        if (projectData.start_date && projectData.end_date) {
            if (!isValidDateRange(projectData.start_date, projectData.end_date)) {
                showError(errorElement, 'La fecha de fin debe ser posterior a la fecha de inicio');
                return;
            }
        }

        // Deshabilitar botón
        UI.disableButton(submitBtn, 'Guardando...');

        let result;
        if (project) {
            // Actualizar proyecto existente
            result = await ProjectsService.updateProject(project.id, projectData);
        } else {
            // Crear nuevo proyecto
            result = await ProjectsService.createProject(projectData);
        }

        UI.enableButton(submitBtn);

        if (result.success) {
            showToast(
                project ? 'Proyecto actualizado exitosamente' : 'Proyecto creado exitosamente',
                'success'
            );
            UI.closeModal();

            // Recargar dashboard
            if (window.loadDashboard) {
                await window.loadDashboard();
            }
        } else {
            showError(errorElement, result.error || 'Error al guardar proyecto');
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
 * Editar proyecto
 */
export const editProject = async (projectId) => {
    // Obtener datos del proyecto
    const result = await ProjectsService.getProjectById(projectId);

    if (result.success) {
        showProjectModal(result.data);
    } else {
        showToast(result.error || 'Error al cargar proyecto', 'error');
    }
};

/**
 * Eliminar proyecto
 */
export const deleteProject = async (projectId) => {
    const confirmed = confirm('¿Estás seguro de que quieres eliminar este proyecto? Esta acción no se puede deshacer.');

    if (!confirmed) return;

    const result = await ProjectsService.deleteProject(projectId);

    if (result.success) {
        showToast('Proyecto eliminado exitosamente', 'success');

        // Recargar dashboard
        if (window.loadDashboard) {
            await window.loadDashboard();
        }
    } else {
        showToast(result.error || 'Error al eliminar proyecto', 'error');
    }
};

// Exponer funciones globalmente
window.showProjectModal = showProjectModal;
window.editProject = editProject;
window.deleteProject = deleteProject;

console.log('✅ Módulo projectModal.js cargado');
