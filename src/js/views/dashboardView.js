// src/js/views/dashboardView.js

/**
 * Vista del Dashboard
 * Maneja la lógica de la vista principal de proyectos
 */

import * as ProjectsService from "../services/projects.js";
import { renderProjects } from "../components/projectCard.js";
import * as UI from "../ui.js";
import { showToast } from "../utils/helpers.js";
import { showTagManagementModal } from "./tagModal.js";

/**
 * Inicializar la vista del dashboard
 */
export const initDashboardView = async () => {
    console.log("📊 Inicializando Dashboard View...");

    const elements = UI.getElements();

    // Mostrar loading
    UI.showProjectsLoading();

    // Cargar proyectos
    await loadProjects();

    // Agregar botón de gestión de etiquetas
    addTagManagementButton();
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
        showToast(result.error || "Error al cargar proyectos", "error");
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

    if (status === "all") {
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
        showToast(result.error || "Error al filtrar proyectos", "error");
    }
};

/**
 * Buscar proyectos
 */
export const searchProjects = async (searchTerm) => {
    const elements = UI.getElements();

    if (!searchTerm || searchTerm.trim() === "") {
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
        showToast(result.error || "Error al buscar proyectos", "error");
    }
};

/**
 * Agregar botón de gestión de etiquetas en el header del dashboard
 */
export const addTagManagementButton = () => {
    // Buscar el contenedor del header del dashboard
    const dashboardHeader =
        document.querySelector(
            "#dashboard-view .flex.items-center.justify-between",
        ) ||
        document.querySelector(".dashboard-view h1")?.parentElement ||
        document.querySelector(".dashboard-header");

    if (dashboardHeader) {
        // Verificar si ya existe el botón
        let tagButton = dashboardHeader.querySelector(".manage-all-tags-btn");

        if (!tagButton) {
            // Crear botón de gestión de etiquetas
            tagButton = document.createElement("button");
            tagButton.className =
                "manage-all-tags-btn px-6 py-3 bg-white border-2 border-bauhaus-blue text-bauhaus-blue hover:bg-bauhaus-blue hover:text-white transition-all flex items-center gap-2 font-bold uppercase tracking-wider text-sm";
            tagButton.style.borderRadius = "0";
            tagButton.innerHTML = `
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                </svg>
                <span>Etiquetas</span>
            `;

            tagButton.addEventListener("click", () => {
                showTagManagementModal();
            });

            // Insertar el botón antes del botón "Nuevo Proyecto"
            const createProjectBtn = dashboardHeader.querySelector(
                "#create-project-btn",
            );
            if (createProjectBtn) {
                dashboardHeader.insertBefore(tagButton, createProjectBtn);
            } else {
                dashboardHeader.appendChild(tagButton);
            }
        }
    }
};

// Exponer función globalmente
window.loadProjects = loadProjects;

console.log("✅ Módulo dashboardView.js cargado");
