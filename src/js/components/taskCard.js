// src/js/components/taskCard.js

import {
    formatDate,
    getStatusLabel,
    getStatusBadgeClass,
    getPriorityLabel,
    getPriorityBadgeClass,
    truncateText,
    getDaysRemainingText,
    getDaysRemaining,
} from "../utils/helpers.js";

// Importaciones para las nuevas funcionalidades
import { getTaskTags } from "../services/tags.js";
import { renderTagList } from "./tagComponent.js";
import { getChecklistItems } from "../services/checklists.js";
import { renderCompactProgress } from "./checklistComponent.js";
import { getTaskComments } from "../services/comments.js";
import { renderCommentCount } from "./commentComponent.js";

/**
 * Componente TaskCard - Bauhaus Retrofuturistic Style
 * Renderiza una tarjeta de tarea con diseño Bauhaus de los 50-60
 */

/**
 * Crear tarjeta de tarea con estilo Bauhaus
 * @param {Object} task - Datos de la tarea
 * @returns {Promise<string>} HTML de la tarjeta
 */
export const createTaskCard = async (task) => {
    const { id, name, description, due_date, priority, status, created_at } =
        task;

    const statusLabel = getStatusLabel(status);
    const statusClass = getStatusBadgeClass(status);
    const priorityLabel = getPriorityLabel(priority);
    const priorityClass = getPriorityBadgeClass(priority);
    const truncatedDescription = truncateText(
        description || "Sin descripción",
        150,
    );

    // Determinar si la tarea está vencida
    const daysRemaining = getDaysRemaining(due_date);
    const isOverdue =
        daysRemaining !== null && daysRemaining < 0 && status !== "completed";
    const dueDateText = getDaysRemainingText(due_date);
    const isCompleted = status === "completed";

    // Colores Bauhaus para decoración según prioridad
    const priorityColors = {
        critical: { color: "#E63946", name: "red" },
        important: { color: "#F1C40F", name: "yellow" },
        normal: { color: "#457B9D", name: "blue" },
        irrelevant: { color: "#AEAEB2", name: "gray" },
    };
    const accentColor = priorityColors[priority] || priorityColors["normal"];

    // Obtener tags de la tarea
    let taskTags = [];
    try {
        taskTags = await getTaskTags(id);
    } catch (error) {
        console.error("Error al cargar tags de la tarea:", error);
    }

    // Obtener progreso del checklist
    let checklistProgress = null;
    let hasChecklist = false;
    try {
        const items = await getChecklistItems(id);
        if (items && items.length > 0) {
            hasChecklist = true;
            const completed = items.filter((item) => item.is_completed).length;
            const total = items.length;
            const percentage =
                total > 0 ? Math.round((completed / total) * 100) : 0;
            checklistProgress = { completed, total, percentage };
        }
    } catch (error) {
        console.error("Error al cargar checklist de la tarea:", error);
    }

    // Obtener contador de comentarios
    let commentCount = 0;
    try {
        const comments = await getTaskComments(id, false);
        commentCount = comments ? comments.length : 0;
    } catch (error) {
        console.error("Error al cargar comentarios de la tarea:", error);
    }

    return `
        <div class="bg-white border-2 border-gray-200 p-6 relative overflow-hidden hover:shadow-xl transition-all duration-300 ${isOverdue ? "border-l-4" : ""} ${isCompleted ? "opacity-75" : ""}"
             data-task-id="${id}"
             style="border-radius: 0; ${isOverdue ? `border-left-color: #E63946; border-left-width: 4px;` : ""}">

            <!-- Priority Accent Bar -->
            <div class="absolute top-0 left-0 h-full w-1" style="background-color: ${accentColor.color};"></div>

            <!-- Top Gradient Bar -->
            <div class="absolute top-0 left-0 right-0 h-1" style="background: linear-gradient(90deg, #E63946, #457B9D, #F1C40F);"></div>

            <!-- Geometric Shape Decoration -->
            <div class="absolute top-2 right-2 w-8 h-8 opacity-10" style="background-color: ${accentColor.color}; ${priority === "critical" ? "border-radius: 50%;" : "border-radius: 0;"}"></div>

            <div class="relative z-10">
                <!-- Header -->
                <div class="flex items-start justify-between mb-4">
                    <div class="flex-1 mr-4">
                        <div class="flex items-center gap-2 mb-3">
                            <div class="w-1.5 h-1.5" style="background-color: ${accentColor.color}; ${priority === "critical" ? "border-radius: 50%; animation: pulse 2s infinite;" : "border-radius: 0;"}"></div>
                            <h4 class="text-lg font-black text-gray-900 tracking-tight uppercase leading-tight ${isCompleted ? "line-through" : ""}">
                                ${name}
                            </h4>
                        </div>

                        <!-- Badges -->
                        <div class="flex items-center gap-2 flex-wrap mb-3">
                            <span class="inline-flex items-center gap-2 px-3 py-1 text-xs font-bold uppercase tracking-wider border-2 ${statusClass}" style="border-radius: 0;">
                                <span class="w-2 h-2" style="background-color: currentColor; border-radius: 50%;"></span>
                                ${statusLabel}
                            </span>
                            <span class="inline-flex items-center gap-2 px-3 py-1 text-xs font-bold uppercase tracking-wider border-2 ${priorityClass}" style="border-radius: 0;">
                                <span class="w-2 h-2" style="background-color: currentColor; border-radius: 50%;"></span>
                                ${priorityLabel}
                            </span>
                            ${
                                isOverdue
                                    ? `
                                <span class="inline-flex items-center gap-2 px-3 py-1 text-xs font-bold uppercase tracking-wider border-2 bg-red-50 border-red-500 text-red-700" style="border-radius: 0;">
                                    <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                        <rect x="3" y="3" width="14" height="14" stroke="currentColor" fill="none" stroke-width="2"/>
                                        <line x1="7" y1="7" x2="13" y2="13" stroke="currentColor" stroke-width="2"/>
                                        <line x1="13" y1="7" x2="7" y2="13" stroke="currentColor" stroke-width="2"/>
                                    </svg>
                                    VENCIDA
                                </span>
                            `
                                    : ""
                            }
                        </div>
                    </div>
                </div>

                <!-- Description -->
                <div class="mb-4 pl-4 border-l-4" style="border-left-color: ${accentColor.color};">
                    <p class="text-gray-600 text-sm leading-relaxed font-medium">
                        ${truncatedDescription}
                    </p>
                </div>

                <!-- Tags Section -->
                ${
                    taskTags && taskTags.length > 0
                        ? `
                    <div class="mb-4 pb-4 border-b-2 border-gray-200">
                        <div class="flex items-center gap-2 mb-2">
                            <svg class="w-4 h-4" style="color: ${accentColor.color};" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                            </svg>
                            <span class="text-xs font-bold text-gray-700 uppercase tracking-wider">Etiquetas</span>
                        </div>
                        ${renderTagList(taskTags, { size: "sm", removable: false })}
                    </div>
                `
                        : ""
                }

                <!-- Checklist Progress Section -->
                ${
                    hasChecklist && checklistProgress
                        ? `
                    <div class="mb-4 pb-4 border-b-2 border-gray-200">
                        <div class="flex items-center justify-between mb-2">
                            <div class="flex items-center gap-2">
                                <svg class="w-4 h-4" style="color: ${accentColor.color};" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
                                </svg>
                                <span class="text-xs font-bold text-gray-700 uppercase tracking-wider">Checklist</span>
                            </div>
                            <span class="text-xs font-bold text-gray-700">${checklistProgress.completed}/${checklistProgress.total}</span>
                        </div>
                        ${renderCompactProgress(checklistProgress, { showPercentage: true, color: accentColor.color })}
                    </div>
                `
                        : ""
                }

                <!-- Due Date -->
                ${
                    due_date
                        ? `
                    <div class="flex items-center text-xs mb-4 p-3 ${isOverdue ? "bg-red-50 border-red-500" : "bg-gray-50"} border-l-4" style="border-radius: 0; border-left-color: ${isOverdue ? "#E63946" : accentColor.color};">
                        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5" style="color: ${isOverdue ? "#E63946" : accentColor.color};">
                            <rect x="3" y="4" width="18" height="18" stroke="currentColor" fill="none"/>
                            <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" stroke-width="2"/>
                            <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        <span class="font-bold uppercase tracking-wider ${isOverdue ? "text-red-700" : "text-gray-700"}">
                            ${formatDate(due_date)} • ${dueDateText}
                        </span>
                    </div>
                `
                        : ""
                }

                <!-- Footer Actions -->
                <div class="flex items-center justify-between pt-4 border-t-2 border-gray-200">
                    <div class="flex items-center gap-3">
                        ${
                            status !== "completed"
                                ? `
                            <button
                                class="flex items-center gap-2 px-4 py-2 bg-green-500 text-white font-bold text-xs uppercase tracking-wider hover:bg-yellow-400 hover:text-gray-900 transition-all"
                                onclick="window.completeTask(${id}); event.stopPropagation();"
                                title="Marcar como completada"
                                style="border-radius: 0;"
                            >
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="3">
                                    <path stroke-linecap="square" stroke-linejoin="miter" d="M5 13l4 4L19 7"></path>
                                </svg>
                                <span>Completar</span>
                            </button>
                        `
                                : `
                            <div class="flex items-center gap-2 text-green-600 font-bold text-xs uppercase tracking-wider">
                                <div class="w-6 h-6 bg-green-500 flex items-center justify-center" style="border-radius: 50%;">
                                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="3">
                                        <path stroke-linecap="square" stroke-linejoin="miter" d="M5 13l4 4L19 7"></path>
                                    </svg>
                                </div>
                                <span>Completada</span>
                            </div>
                        `
                        }

                        <!-- Comment Count -->
                        ${
                            commentCount > 0
                                ? `
                            ${renderCommentCount(commentCount, { clickable: false, showIcon: true })}
                        `
                                : ""
                        }
                    </div>

                    <div class="flex items-center gap-2">
                        <button
                            class="p-2 bg-gray-100 hover:bg-yellow-400 hover:text-gray-900 text-gray-700 transition-all"
                            onclick="window.editTask(${id}); event.stopPropagation();"
                            title="Editar tarea"
                            style="border-radius: 0;"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
                                <path stroke-linecap="square" stroke-linejoin="miter" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                        </button>

                        <button
                            class="p-2 bg-gray-100 hover:bg-red-600 hover:text-white text-gray-700 transition-all"
                            onclick="window.deleteTask(${id}); event.stopPropagation();"
                            title="Eliminar tarea"
                            style="border-radius: 0;"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
                                <path stroke-linecap="square" stroke-linejoin="miter" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Geometric Decoration Bottom Corner -->
            <div class="absolute bottom-2 left-2 flex gap-1 opacity-20">
                <div class="w-2 h-2" style="background-color: ${accentColor.color}; border-radius: 50%;"></div>
                <div class="w-2 h-2" style="background-color: ${accentColor.color}; border-radius: 0;"></div>
            </div>
        </div>
    `;
};

/**
 * Renderizar lista de tareas con estilo Bauhaus
 * @param {Array} tasks - Array de tareas
 * @param {HTMLElement} container - Contenedor donde renderizar
 */
export const renderTasks = async (tasks, container) => {
    if (!container) return;

    if (!tasks || tasks.length === 0) {
        container.innerHTML = "";
        return;
    }

    // Renderizar tareas de forma asíncrona
    const taskCardsPromises = tasks.map((task) => createTaskCard(task));
    const tasksHTML = await Promise.all(taskCardsPromises);

    container.innerHTML = tasksHTML.join("");
};

/**
 * Crear elemento de tarea en formato lista compacto (alternativo)
 * @param {Object} task - Datos de la tarea
 * @returns {string} HTML de la tarea en formato lista
 */
export const createTaskListItem = (task) => {
    const { id, name, description, due_date, priority, status } = task;

    const statusLabel = getStatusLabel(status);
    const statusClass = getStatusBadgeClass(status);
    const priorityLabel = getPriorityLabel(priority);
    const priorityClass = getPriorityBadgeClass(priority);
    const isCompleted = status === "completed";

    const priorityColors = {
        critical: "#E63946",
        important: "#F1C40F",
        normal: "#457B9D",
        irrelevant: "#AEAEB2",
    };
    const accentColor = priorityColors[priority] || priorityColors["normal"];

    return `
        <div class="flex items-center justify-between p-4 bg-white border-2 border-gray-200 hover:border-blue-400 transition-all hover:shadow-lg" data-task-id="${id}" style="border-radius: 0;">
            <div class="flex items-center gap-4 flex-1">
                <div class="relative">
                    <input
                        type="checkbox"
                        ${isCompleted ? "checked" : ""}
                        onchange="window.toggleTaskComplete(${id}, this.checked)"
                        class="w-6 h-6 border-2 focus:ring-2 cursor-pointer"
                        style="border-color: ${accentColor}; border-radius: 0;"
                    >
                </div>
                <div class="flex-1">
                    <h5 class="font-bold text-gray-900 uppercase tracking-tight text-sm ${isCompleted ? "line-through opacity-50" : ""}">${name}</h5>
                    <div class="flex items-center gap-2 mt-1">
                        <span class="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold uppercase tracking-wider border-2 ${priorityClass}" style="border-radius: 0;">
                            <span class="w-1.5 h-1.5" style="background-color: currentColor; border-radius: 50%;"></span>
                            ${priorityLabel}
                        </span>
                        ${
                            due_date
                                ? `
                            <span class="text-xs text-gray-600 font-medium flex items-center gap-1">
                                <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                    <rect x="3" y="4" width="14" height="12" stroke="currentColor" fill="none" stroke-width="2"/>
                                </svg>
                                ${formatDate(due_date)}
                            </span>
                        `
                                : ""
                        }
                    </div>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <button
                    class="p-2 bg-gray-100 hover:bg-yellow-400 text-gray-700 transition-colors"
                    onclick="window.editTask(${id})"
                    title="Editar"
                    style="border-radius: 0;"
                >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
                        <path stroke-linecap="square" stroke-linejoin="miter" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                </button>
                <button
                    class="p-2 bg-gray-100 hover:bg-red-600 hover:text-white text-gray-700 transition-colors"
                    onclick="window.deleteTask(${id})"
                    title="Eliminar"
                    style="border-radius: 0;"
                >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
                        <path stroke-linecap="square" stroke-linejoin="miter" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
            </div>
        </div>
    `;
};
