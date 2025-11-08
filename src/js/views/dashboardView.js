// src/js/views/dashboardView.js

/**
 * Vista del Dashboard
 * Maneja la lógica de la vista principal de proyectos
 */

import * as ProjectsService from '../services/projects.js';
import { renderProjects } from '../components/projectCard.js';
import * as UI from '../ui.js';
import { showToast } from '../utils/helpers.js';

/**
 * Inicializar la vista del dashboard
 */
export const initDashboardView = async () => {
    console.log('📊 Inicializando Dashboard View...');

    const elements = UI.getElements();

    // Mostrar loading
    UI.showProjectsLoading();

    // Cargar proyectos
    await loadProjects();
};

/**
 * Cargar y renderizar proyectos
 */
export const loadProjects = async () => {
    const elements = UI.getElements();

    const result = await ProjectsService.getAllProjects();

    if (result.success) {
        if (result.data.length === 0) {
            UI.showProjectsEmpty();
        } else {
            UI.hideProjectsLoading();
            renderProjects(result.data, elements.projectsGrid);
        }

        return result.data;
    } else {
        UI.hideProjectsLoading();
        showToast(result.error || 'Error al cargar proyectos', 'error');
        return [];
    }
};

/**
 * Refrescar lista de proyectos
 */
export const refreshProjects = async () => {
    UI.showProjectsLoading();
    await loadProjects();
};

/**
 * Filtrar proyectos por estado
 */
export const filterProjectsByStatus = async (status) => {
    const elements = UI.getElements();
    UI.showProjectsLoading();

    if (status === 'all') {
        await loadProjects();
        return;
    }

    const result = await ProjectsService.getProjectsByStatus(status);

    if (result.success) {
        UI.hideProjectsLoading();

        if (result.data.length === 0) {
            UI.showProjectsEmpty();
        } else {
            renderProjects(result.data, elements.projectsGrid);
        }
    } else {
        UI.hideProjectsLoading();
        showToast(result.error || 'Error al filtrar proyectos', 'error');
    }
};

/**
 * Buscar proyectos
 */
export const searchProjects = async (searchTerm) => {
    const elements = UI.getElements();

    if (!searchTerm || searchTerm.trim() === '') {
        await loadProjects();
        return;
    }

    UI.showProjectsLoading();

    const result = await ProjectsService.searchProjects(searchTerm);

    if (result.success) {
        UI.hideProjectsLoading();

        if (result.data.length === 0) {
            elements.projectsGrid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <p class="text-gray-500">No se encontraron proyectos con "${searchTerm}"</p>
                </div>
            `;
        } else {
            renderProjects(result.data, elements.projectsGrid);
        }
    } else {
        UI.hideProjectsLoading();
        showToast(result.error || 'Error al buscar proyectos', 'error');
    }
};

console.log('✅ Módulo dashboardView.js cargado');
