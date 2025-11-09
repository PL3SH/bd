// src/js/components/projectCard.js

import {
    formatDate,
    getStatusLabel,
    getStatusBadgeClass,
    truncateText,
} from "../utils/helpers.js";
import { getProjectTags } from "../services/tags.js";
import { renderTagList } from "./tagComponent.js";
import { getProjectComments } from "../services/comments.js";
import { renderCommentCount } from "./commentComponent.js";

/**
 * Componente ProjectCard - Bauhaus Retrofuturistic Style
 * Renderiza una tarjeta de proyecto con diseño Bauhaus
 */

/**
 * Crear tarjeta de proyecto con estilo Bauhaus
 * @param {Object} project - Datos del proyecto
 * @returns {Promise<string>} HTML de la tarjeta
 */
export const createProjectCard = async (project) => {
    const { id, name, description, start_date, end_date, status, created_at } =
        project;

    const statusLabel = getStatusLabel(status);
    const statusClass = getStatusBadgeClass(status);
    const truncatedDescription = truncateText(
        description || "Sin descripción",
        120,
    );

    // Colores Bauhaus
    const accentColors = [
        { name: "red", color: "#E63946" },
        { name: "blue", color: "#457B9D" },
        { name: "yellow", color: "#F1C40F" },
    ];
    const randomAccent =
        accentColors[Math.floor(Math.random() * accentColors.length)];

    // Obtener tags del proyecto
    let projectTags = [];
    try {
        projectTags = await getProjectTags(id);
    } catch (error) {
        console.error("Error al cargar tags del proyecto:", error);
    }

    // Obtener contador de comentarios del proyecto
    let commentCount = 0;
    try {
        const comments = await getProjectComments(id, false);
        commentCount = comments ? comments.length : 0;
    } catch (error) {
        console.error("Error al cargar comentarios del proyecto:", error);
    }

    return `
        <div class="bg-white border-2 border-gray-200 p-6 relative overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
             data-project-id="${id}"
             style="border-radius: 0;">

            <!-- Accent Line -->
            <div class="absolute top-0 left-0 w-1 h-full" style="background-color: ${randomAccent.color};"></div>

            <!-- Top Color Bar -->
            <div class="absolute top-0 left-0 right-0 h-1" style="background: linear-gradient(90deg, #E63946, #457B9D, #F1C40F);"></div>

            <!-- Geometric Corner Accent -->
            <div class="absolute top-0 right-0 w-16 h-16 opacity-10" style="background-color: ${randomAccent.color}; border-radius: 50%;"></div>

            <div class="relative z-10">
                <!-- Header -->
                <div class="flex items-start justify-between mb-4">
                    <div class="flex-1 mr-4">
                        <div class="flex items-center gap-2 mb-2">
                            <div class="w-2 h-2" style="background-color: ${randomAccent.color}; border-radius: 50%;"></div>
                            <h3 class="text-xl font-black text-gray-900 tracking-tight uppercase leading-tight">
                                ${name}
                            </h3>
                        </div>
                    </div>
                    <span class="inline-flex items-center px-3 py-1 text-xs font-bold uppercase tracking-wider border-2 ${statusClass}" style="border-radius: 0;">
                        ${statusLabel}
                    </span>
                </div>

                <!-- Description -->
                <p class="text-gray-600 text-sm mb-6 leading-relaxed font-medium">
                    ${truncatedDescription}
                </p>

                <!-- Dates Section -->
                ${
                    start_date || end_date
                        ? `
                    <div class="space-y-2 mb-6 p-4 bg-gray-50 border-l-4" style="border-radius: 0; border-left-color: ${randomAccent.color};">
                        ${
                            start_date
                                ? `
                            <div class="flex items-center text-xs text-gray-700 font-bold uppercase tracking-wider">
                                <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" style="color: ${randomAccent.color};">
                                    <rect x="3" y="4" width="14" height="14" stroke="currentColor" fill="none" stroke-width="2"/>
                                    <line x1="7" y1="2" x2="7" y2="6" stroke="currentColor" stroke-width="2"/>
                                    <line x1="13" y1="2" x2="13" y2="6" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                <span>Inicio: ${formatDate(start_date)}</span>
                            </div>
                        `
                                : ""
                        }

                        ${
                            end_date
                                ? `
                            <div class="flex items-center text-xs text-gray-700 font-bold uppercase tracking-wider">
                                <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" style="color: ${randomAccent.color};">
                                    <circle cx="10" cy="10" r="8" stroke="currentColor" fill="none" stroke-width="2"/>
                                    <path d="M10 6 L10 10 L13 13" stroke="currentColor" fill="none" stroke-width="2"/>
                                </svg>
                                <span>Fin: ${formatDate(end_date)}</span>
                            </div>
                        `
                                : ""
                        }
                    </div>
                `
                        : ""
                }

                <!-- Tags Section -->
                ${
                    projectTags && projectTags.length > 0
                        ? `
                    <div class="mb-4 pb-4 border-b-2 border-gray-200">
                        <div class="flex items-center gap-2 mb-2">
                            <svg class="w-4 h-4" style="color: ${randomAccent.color};" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                            </svg>
                            <span class="text-xs font-bold text-gray-700 uppercase tracking-wider">Etiquetas</span>
                        </div>
                        ${renderTagList(projectTags, { size: "sm", removable: false })}
                    </div>
                `
                        : ""
                }

                <!-- Footer Actions -->
                <div class="flex items-center justify-between pt-4 border-t-2 border-gray-200">
                    <div class="flex items-center gap-3">
                        <button
                            class="flex items-center gap-2 text-sm font-bold text-gray-900 hover:text-blue-600 uppercase tracking-wider group-hover:translate-x-1 transition-transform"
                            onclick="window.viewProjectDetails(${id}); event.stopPropagation();"
                            title="Ver detalles"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
                                <rect x="3" y="3" width="18" height="18" stroke="currentColor" fill="none"/>
                                <path d="M9 12 L12 12 L12 9" stroke="currentColor"/>
                            </svg>
                            <span>Ver</span>
                        </button>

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
                            onclick="window.editProject(${id}); event.stopPropagation();"
                            title="Editar proyecto"
                            style="border-radius: 0;"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
                                <path stroke-linecap="square" stroke-linejoin="miter" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                        </button>

                        <button
                            class="p-2 bg-gray-100 hover:bg-red-600 hover:text-white text-gray-700 transition-all"
                            onclick="window.deleteProject(${id}); event.stopPropagation();"
                            title="Eliminar proyecto"
                            style="border-radius: 0;"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
                                <path stroke-linecap="square" stroke-linejoin="miter" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Geometric Decoration Bottom -->
            <div class="absolute bottom-0 right-0 flex gap-1 p-2 opacity-30">
                <div class="w-2 h-2 bg-red-500" style="border-radius: 50%;"></div>
                <div class="w-2 h-2 bg-blue-500" style="border-radius: 0;"></div>
                <div class="w-2 h-2 bg-yellow-500" style="clip-path: polygon(50% 0%, 0% 100%, 100% 100%);"></div>
            </div>
        </div>
    `;
};

/**
 * Renderizar lista de proyectos con estilo Bauhaus
 * @param {Array} projects - Array de proyectos
 * @param {HTMLElement} container - Contenedor donde renderizar
 */
export const renderProjects = async (projects, container) => {
    if (!container) return;

    if (!projects || projects.length === 0) {
        container.innerHTML = "";
        return;
    }

    // Renderizar proyectos de forma asíncrona
    const projectCardsPromises = projects.map((project) =>
        createProjectCard(project),
    );
    const projectsHTML = await Promise.all(projectCardsPromises);

    container.innerHTML = projectsHTML.join("");

    // Agregar event listeners para hacer click en toda la tarjeta
    const cards = container.querySelectorAll("[data-project-id]");
    cards.forEach((card) => {
        card.addEventListener("click", (e) => {
            // Solo si el click no fue en un botón
            if (!e.target.closest("button")) {
                const projectId = parseInt(card.dataset.projectId);
                if (window.viewProjectDetails) {
                    window.viewProjectDetails(projectId);
                }
            }
        });
    });
};
