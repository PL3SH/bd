// src/js/views/projectDetailView.js

/**
 * Vista de Detalle de Proyecto
 * Maneja la lógica de la vista de tareas de un proyecto específico
 */

import * as TasksService from "../services/tasks.js";
import { renderTasks } from "../components/taskCard.js";
import * as UI from "../ui.js";
import { showToast } from "../utils/helpers.js";

// Nuevas importaciones - Fase 1 Expansión
import * as TagsService from "../services/tags.js";
import * as ChecklistService from "../services/checklists.js";
import * as CommentsService from "../services/comments.js";
import { renderTagList } from "../components/tagComponent.js";
import { renderChecklistWidget } from "../widgets/checklistWidget.js";
import { renderCommentsWidget } from "../widgets/commentsWidget.js";
import supabase from "../services/supabaseClient.js";

/**
 * Inicializar la vista de detalle de proyecto
 * @param {number} projectId - ID del proyecto
 */
export const initProjectDetailView = async (projectId) => {
    console.log(
        "📝 Inicializando Project Detail View para proyecto:",
        projectId,
    );

    const elements = UI.getElements();

    // Obtener usuario actual
    const {
        data: { user },
    } = await supabase.auth.getUser();

    console.log("👤 Usuario ID:", user?.id);

    // Mostrar loading
    UI.showTasksLoading();

    // Cargar y mostrar tags del proyecto en el header
    await loadAndDisplayProjectTags(projectId);

    // Cargar tareas
    const tasks = await loadTasks(projectId);
    console.log("📊 Tareas cargadas:", tasks?.length);

    // Agregar checklists a cada tarea después de renderizarlas
    if (tasks && tasks.length > 0) {
        console.log("⏳ Esperando 1000ms para agregar checklists...");
        setTimeout(async () => {
            console.log("✅ Agregando checklists a las tareas...");
            await addChecklistsToTasks(tasks);
        }, 1000);
    } else {
        console.log("⚠️ No hay tareas para agregar checklists");
    }

    // Agregar sección de comentarios del proyecto
    console.log("💬 Agregando sección de comentarios...");
    await addProjectCommentsSection(projectId, user?.id);

    // Agregar botón de gestión de tags
    console.log("🏷️ Agregando botón de gestión de tags...");
    addTagManagementButton(projectId);

    console.log("✨ initProjectDetailView completado");
};

/**
 * Cargar y mostrar tags del proyecto en el header
 */
const loadAndDisplayProjectTags = async (projectId) => {
    try {
        const tags = await TagsService.getProjectTags(projectId);

        if (tags && tags.length > 0) {
            const projectHeader = document.querySelector("#project-header");
            if (projectHeader) {
                // Buscar si ya existe el contenedor de tags
                let tagsContainer = projectHeader.querySelector(
                    ".project-tags-container",
                );

                if (!tagsContainer) {
                    tagsContainer = document.createElement("div");
                    tagsContainer.className =
                        "project-tags-container mt-4 pt-4 border-t border-gray-200";
                    projectHeader.appendChild(tagsContainer);
                }

                tagsContainer.innerHTML = `
                    <div class="flex items-center gap-2 mb-2">
                        <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                        </svg>
                        <span class="text-sm font-medium text-gray-700">Etiquetas del proyecto:</span>
                    </div>
                    ${renderTagList(tags, { size: "md", removable: false })}
                `;
            }
        }
    } catch (error) {
        console.error("Error al cargar tags del proyecto:", error);
    }
};

/**
 * Agregar checklists a las tareas renderizadas
 */
const addChecklistsToTasks = async (tasks) => {
    console.log(`📋 Agregando checklists a ${tasks.length} tareas...`);

    for (const task of tasks) {
        const taskCard = document.querySelector(`[data-task-id="${task.id}"]`);

        if (taskCard) {
            console.log(`✅ Tarjeta encontrada para tarea ${task.id}`);

            // Buscar si ya existe el contenedor de checklist
            let checklistContainer = taskCard.querySelector(
                ".task-checklist-container",
            );

            if (!checklistContainer) {
                checklistContainer = document.createElement("div");
                checklistContainer.className =
                    "task-checklist-container mt-4 pt-4 border-t-2 border-gray-200";
                taskCard.appendChild(checklistContainer);
                console.log(
                    `✅ Contenedor de checklist creado para tarea ${task.id}`,
                );
            }

            // Renderizar checklist widget funcional
            try {
                await renderChecklistWidget(task.id, checklistContainer);
                console.log(
                    `✅ Checklist widget renderizado para tarea ${task.id}`,
                );
            } catch (error) {
                console.error(
                    `❌ Error al renderizar checklist para tarea ${task.id}:`,
                    error,
                );
            }
        } else {
            console.warn(`⚠️ No se encontró tarjeta para tarea ${task.id}`);
        }
    }

    console.log("✨ Todos los checklists agregados");
};

/**
 * Agregar sección de comentarios del proyecto
 */
const addProjectCommentsSection = async (projectId, userId) => {
    try {
        console.log("💬 Buscando contenedor principal...");

        // Buscar el contenedor principal de la vista de detalle
        const mainContainer =
            document.getElementById("project-detail-view") ||
            document.querySelector("#project-detail-view .max-w-7xl");

        if (!mainContainer) {
            console.error("❌ No se encontró el contenedor principal");
            return;
        }

        console.log("✅ Contenedor principal encontrado");

        // Buscar si ya existe el contenedor de comentarios
        let commentsContainer = document.getElementById(
            "project-comments-section",
        );

        if (!commentsContainer) {
            commentsContainer = document.createElement("div");
            commentsContainer.id = "project-comments-section";
            commentsContainer.className =
                "project-comments-section mt-8 pt-8 border-t-2 border-gray-200";
            mainContainer.appendChild(commentsContainer);
            console.log("✅ Contenedor de comentarios creado");
        } else {
            console.log("ℹ️ Contenedor de comentarios ya existe");
        }

        // Renderizar widget de comentarios funcional
        console.log("🔄 Renderizando widget de comentarios...");
        await renderCommentsWidget({ projectId }, commentsContainer);
        console.log("✅ Widget de comentarios renderizado");
    } catch (error) {
        console.error("❌ Error al agregar sección de comentarios:", error);
    }
};

/**
 * Agregar botón de gestión de tags en el header
 */
const addTagManagementButton = (projectId) => {
    const projectHeader = document.querySelector("#project-header");
    if (projectHeader) {
        // Buscar si ya existe el botón
        let tagButton = projectHeader.querySelector(".manage-project-tags-btn");

        if (!tagButton) {
            const buttonContainer =
                projectHeader.querySelector(".flex.items-center.gap-2") ||
                projectHeader.querySelector(".flex");

            if (buttonContainer) {
                tagButton = document.createElement("button");
                tagButton.className =
                    "manage-project-tags-btn px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2";
                tagButton.innerHTML = `
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                    </svg>
                    <span>Etiquetas</span>
                `;

                tagButton.addEventListener("click", () => {
                    window.showTagSelectorModal({
                        type: "project",
                        id: projectId,
                    });
                });

                buttonContainer.appendChild(tagButton);
            }
        }
    }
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
            await renderTasks(result.data, elements.tasksList);
        }

        return result.data;
    } else {
        UI.hideTasksLoading();
        showToast(result.error || "Error al cargar tareas", "error");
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

    if (status === "all") {
        await loadTasks(projectId);
        return;
    }

    const result = await TasksService.getTasksByStatus(projectId, status);

    if (result.success) {
        UI.hideTasksLoading();

        if (result.data.length === 0) {
            UI.showTasksEmpty();
        } else {
            await renderTasks(result.data, elements.tasksList);
        }
    } else {
        UI.hideTasksLoading();
        showToast(result.error || "Error al filtrar tareas", "error");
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

    if (priority === "all") {
        await loadTasks(projectId);
        return;
    }

    const result = await TasksService.getTasksByPriority(projectId, priority);

    if (result.success) {
        UI.hideTasksLoading();

        if (result.data.length === 0) {
            UI.showTasksEmpty();
        } else {
            await renderTasks(result.data, elements.tasksList);
        }
    } else {
        UI.hideTasksLoading();
        showToast(result.error || "Error al filtrar tareas", "error");
    }
};

/**
 * Buscar tareas
 * @param {number} projectId - ID del proyecto
 * @param {string} searchTerm - Término de búsqueda
 */
export const searchTasks = async (projectId, searchTerm) => {
    const elements = UI.getElements();

    if (!searchTerm || searchTerm.trim() === "") {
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
            await renderTasks(result.data, elements.tasksList);
        }
    } else {
        UI.hideTasksLoading();
        showToast(result.error || "Error al buscar tareas", "error");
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
            showToast("No hay tareas vencidas", "info");
            await loadTasks(projectId);
        } else {
            await renderTasks(result.data, elements.tasksList);
            showToast(`${result.data.length} tarea(s) vencida(s)`, "info");
        }
    } else {
        UI.hideTasksLoading();
        showToast(result.error || "Error al obtener tareas vencidas", "error");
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
            showToast(
                `No hay tareas próximas en los próximos ${days} días`,
                "info",
            );
            await loadTasks(projectId);
        } else {
            await renderTasks(result.data, elements.tasksList);
            showToast(`${result.data.length} tarea(s) próxima(s)`, "info");
        }
    } else {
        UI.hideTasksLoading();
        showToast(result.error || "Error al obtener tareas próximas", "error");
    }
};

/**
 * Refrescar vista completa del proyecto
 */
export const refreshProjectDetail = async (projectId) => {
    await initProjectDetailView(projectId);
};

// Exponer función globalmente
window.refreshProjectDetail = refreshProjectDetail;

console.log("✅ Módulo projectDetailView.js cargado");
