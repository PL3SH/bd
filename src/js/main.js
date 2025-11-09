// src/js/main.js

/**
 * Aplicación Principal - Project Manager
 * Punto de entrada de la aplicación
 */

import * as UI from "./ui.js";
import * as AuthService from "./services/auth.js";
import * as ProjectsService from "./services/projects.js";
import * as TasksService from "./services/tasks.js";
import * as Helpers from "./utils/helpers.js";
import {
    showToast,
    formatDate,
    getStatusLabel,
    getStatusBadgeClass,
} from "./utils/helpers.js";
import { renderProjects } from "./components/projectCard.js";
import { renderTasks } from "./components/taskCard.js";
import {
    initDashboardView,
    addTagManagementButton,
} from "./views/dashboardView.js";
import { initProjectDetailView } from "./views/projectDetailView.js";
import { showProjectModal } from "./views/projectModal.js";
import { showTaskModal } from "./views/taskModal.js";

// Nuevas importaciones - Fase 1 Expansión
import * as TagsService from "./services/tags.js";
import * as ChecklistService from "./services/checklists.js";
import * as CommentsService from "./services/comments.js";
import {
    showTagManagementModal,
    showTagSelectorModal,
} from "./views/tagModal.js";
import { renderTaskChecklist } from "./views/checklistView.js";
import { renderComments } from "./views/commentsView.js";
import { renderTagList } from "./components/tagComponent.js";
import { renderCompactProgress } from "./components/checklistComponent.js";
import { renderCommentCount } from "./components/commentComponent.js";
import { renderChecklistWidget } from "./widgets/checklistWidget.js";
import { renderCommentsWidget } from "./widgets/commentsWidget.js";

/**
 * Estado global de la aplicación
 */
let appState = {
    currentUser: null,
    currentProject: null,
    projects: [],
    tasks: [],
};

/**
 * Inicializar la aplicación
 */
const initApp = async () => {
    console.log("🚀 Iniciando aplicación...");

    // Inicializar referencias del DOM
    UI.initializeDOM();

    // Verificar si hay sesión activa
    const isAuth = await AuthService.isAuthenticated();

    if (isAuth) {
        // Usuario autenticado, cargar datos y mostrar dashboard
        const user = await AuthService.getCurrentUser();
        if (user) {
            appState.currentUser = user;
            await loadDashboard();
        } else {
            showAuthView();
        }
    } else {
        // No hay sesión, mostrar login
        showAuthView();
    }

    // Setup event listeners
    setupEventListeners();
};

/**
 * Mostrar vista de autenticación
 */
const showAuthView = () => {
    UI.showAuthView();
    UI.showLogin();
};

/**
 * Cargar dashboard con proyectos
 */
const loadDashboard = async () => {
    console.log("📊 Cargando dashboard...");

    // Actualizar UI
    UI.showDashboardView();
    UI.updateUserEmail(appState.currentUser.email);
    UI.showProjectsLoading();

    // Cargar proyectos
    const result = await ProjectsService.getAllProjects();

    if (result.success) {
        appState.projects = result.data;

        if (result.data.length === 0) {
            UI.showProjectsEmpty();
        } else {
            UI.hideProjectsLoading();
            const elements = UI.getElements();
            renderProjects(result.data, elements.projectsGrid);
        }

        // Agregar botón de gestión de tags
        addTagManagementButton();
    } else {
        UI.hideProjectsLoading();
        showToast(result.error || "Error al cargar proyectos", "error");
    }
};

/**
 * Ver detalles de un proyecto
 */
const viewProjectDetails = async (projectId) => {
    console.log("👁️ Viendo proyecto:", projectId);

    // Buscar proyecto en el estado
    const project = appState.projects.find((p) => p.id === projectId);

    if (!project) {
        showToast("Proyecto no encontrado", "error");
        return;
    }

    appState.currentProject = project;

    // Mostrar vista de detalle
    UI.showProjectDetailView();

    // Renderizar header del proyecto
    const elements = UI.getElements();
    if (elements.projectHeader) {
        elements.projectHeader.innerHTML = createProjectHeader(project);
    }

    // Inicializar la vista completa (carga tareas, checklists, comentarios, etc.)
    await initProjectDetailView(projectId);
};

/**
 * Crear header del proyecto
 */
const createProjectHeader = (project) => {
    return `
        <div class="flex items-start justify-between">
            <div class="flex-1">
                <h2 class="text-3xl font-bold text-gray-900 mb-2">${project.name}</h2>
                <p class="text-gray-600 mb-4">${project.description || "Sin descripción"}</p>

                <div class="flex items-center gap-4 flex-wrap">
                    <span class="inline-block px-3 py-1 text-sm font-semibold rounded-full ${getStatusBadgeClass(project.status)}">
                        ${getStatusLabel(project.status)}
                    </span>
                    ${
                        project.start_date
                            ? `
                        <span class="text-sm text-gray-600">
                            <strong>Inicio:</strong> ${formatDate(project.start_date)}
                        </span>
                    `
                            : ""
                    }
                    ${
                        project.end_date
                            ? `
                        <span class="text-sm text-gray-600">
                            <strong>Fin:</strong> ${formatDate(project.end_date)}
                        </span>
                    `
                            : ""
                    }
                </div>
            </div>

            <div class="flex items-center gap-2">
                <button
                    onclick="window.editProject(${project.id})"
                    class="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                    Editar Proyecto
                </button>
            </div>
        </div>
    `;
};

/**
 * Volver a la lista de proyectos
 */
const backToProjects = () => {
    appState.currentProject = null;
    appState.tasks = [];
    loadDashboard();
};

/**
 * Configurar event listeners
 */
const setupEventListeners = () => {
    const elements = UI.getElements();

    // Auth - Toggle entre login y registro
    elements.showRegisterBtn?.addEventListener("click", () => {
        UI.showRegister();
        UI.clearLoginForm();
    });

    elements.showLoginBtn?.addEventListener("click", () => {
        UI.showLogin();
        UI.clearRegisterForm();
    });

    // Login form
    elements.loginForm?.addEventListener("submit", handleLogin);

    // Register form
    elements.registerForm?.addEventListener("submit", handleRegister);

    // Logout
    elements.logoutBtn?.addEventListener("click", handleLogout);

    // Create project button
    elements.createProjectBtn?.addEventListener("click", () => {
        if (window.showProjectModal) {
            window.showProjectModal();
        }
    });

    // Create task button
    elements.createTaskBtn?.addEventListener("click", () => {
        if (window.showTaskModal && appState.currentProject) {
            window.showTaskModal(appState.currentProject.id);
        }
    });

    // Back to projects
    elements.backToProjectsBtn?.addEventListener("click", backToProjects);
};

/**
 * Manejar login
 */
const handleLogin = async (e) => {
    e.preventDefault();
    UI.hideLoginError();

    const formData = new FormData(e.target);
    const email = formData.get("email");
    const password = formData.get("password");

    if (!email || !password) {
        UI.showLoginError("Por favor completa todos los campos");
        return;
    }

    // Deshabilitar botón
    const submitBtn = e.target.querySelector('button[type="submit"]');
    UI.disableButton(submitBtn, "Iniciando sesión...");

    const result = await AuthService.login(email, password);

    UI.enableButton(submitBtn);

    if (result.success) {
        appState.currentUser = result.user;
        UI.clearLoginForm();
        showToast("¡Bienvenido!", "success");
        await loadDashboard();
    } else {
        UI.showLoginError(result.error || "Error al iniciar sesión");
    }
};

/**
 * Manejar registro
 */
const handleRegister = async (e) => {
    e.preventDefault();
    UI.hideRegisterError();

    const formData = new FormData(e.target);
    const email = formData.get("email");
    const password = formData.get("password");
    const passwordConfirm = formData.get("password-confirm");

    // Validaciones
    if (!email || !password || !passwordConfirm) {
        UI.showRegisterError("Por favor completa todos los campos");
        return;
    }

    if (password !== passwordConfirm) {
        UI.showRegisterError("Las contraseñas no coinciden");
        return;
    }

    if (password.length < 6) {
        UI.showRegisterError("La contraseña debe tener al menos 6 caracteres");
        return;
    }

    // Deshabilitar botón
    const submitBtn = e.target.querySelector('button[type="submit"]');
    UI.disableButton(submitBtn, "Creando cuenta...");

    const result = await AuthService.register(email, password);

    UI.enableButton(submitBtn);

    if (result.success) {
        UI.clearRegisterForm();
        showToast("¡Cuenta creada! Por favor inicia sesión.", "success");
        UI.showLogin();
    } else {
        UI.showRegisterError(result.error || "Error al crear cuenta");
    }
};

/**
 * Manejar logout
 */
const handleLogout = async () => {
    const confirmed = confirm("¿Estás seguro de que quieres cerrar sesión?");

    if (!confirmed) return;

    const result = await AuthService.logout();

    if (result.success) {
        appState.currentUser = null;
        appState.currentProject = null;
        appState.projects = [];
        appState.tasks = [];

        showToast("Sesión cerrada", "info");
        showAuthView();
    } else {
        showToast(result.error || "Error al cerrar sesión", "error");
    }
};

/**
 * Exponer funciones globales para event handlers inline
 */
window.viewProjectDetails = viewProjectDetails;
window.backToProjects = backToProjects;
window.loadDashboard = loadDashboard;
window.appState = appState;
window.HelpersModule = Helpers;

// Exponer funciones de nuevas vistas globalmente
window.showTagManagementModal = showTagManagementModal;
window.showTagSelectorModal = showTagSelectorModal;
window.renderTaskChecklist = renderTaskChecklist;
window.renderComments = renderComments;
window.renderChecklistWidget = renderChecklistWidget;
window.renderCommentsWidget = renderCommentsWidget;

// Cerrar modal (handler global)
window.closeModalHandler = () => {
    UI.closeModal();
};

/**
 * Iniciar aplicación cuando el DOM esté listo
 */
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
} else {
    initApp();
}

console.log("✅ Módulo main.js cargado");
