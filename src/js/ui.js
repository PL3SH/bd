// src/js/ui.js

/**
 * Módulo UI - Manejo de la interfaz de usuario
 * Controla la navegación entre vistas y manipulación del DOM
 */

/**
 * Elementos del DOM
 */
const elements = {
    // Vistas principales
    authView: null,
    dashboardView: null,
    projectDetailView: null,

    // Navbar
    navbar: null,
    userEmail: null,
    logoutBtn: null,

    // Auth containers
    loginContainer: null,
    registerContainer: null,
    loginForm: null,
    registerForm: null,

    // Botones de navegación auth
    showRegisterBtn: null,
    showLoginBtn: null,

    // Dashboard elements
    projectsGrid: null,
    projectsLoading: null,
    projectsEmpty: null,
    createProjectBtn: null,

    // Project detail elements
    projectHeader: null,
    tasksList: null,
    tasksLoading: null,
    tasksEmpty: null,
    createTaskBtn: null,
    backToProjectsBtn: null,

    // Modal
    modalContainer: null
};

/**
 * Inicializar referencias del DOM
 */
export const initializeDOM = () => {
    // Vistas
    elements.authView = document.getElementById('auth-view');
    elements.dashboardView = document.getElementById('dashboard-view');
    elements.projectDetailView = document.getElementById('project-detail-view');

    // Navbar
    elements.navbar = document.getElementById('navbar');
    elements.userEmail = document.getElementById('user-email');
    elements.logoutBtn = document.getElementById('logout-btn');

    // Auth
    elements.loginContainer = document.getElementById('login-container');
    elements.registerContainer = document.getElementById('register-container');
    elements.loginForm = document.getElementById('login-form');
    elements.registerForm = document.getElementById('register-form');
    elements.showRegisterBtn = document.getElementById('show-register');
    elements.showLoginBtn = document.getElementById('show-login');

    // Dashboard
    elements.projectsGrid = document.getElementById('projects-grid');
    elements.projectsLoading = document.getElementById('projects-loading');
    elements.projectsEmpty = document.getElementById('projects-empty');
    elements.createProjectBtn = document.getElementById('create-project-btn');

    // Project detail
    elements.projectHeader = document.getElementById('project-header');
    elements.tasksList = document.getElementById('tasks-list');
    elements.tasksLoading = document.getElementById('tasks-loading');
    elements.tasksEmpty = document.getElementById('tasks-empty');
    elements.createTaskBtn = document.getElementById('create-task-btn');
    elements.backToProjectsBtn = document.getElementById('back-to-projects');

    // Modal
    elements.modalContainer = document.getElementById('modal-container');
};

/**
 * Ocultar todas las vistas
 */
export const hideAllViews = () => {
    if (elements.authView) elements.authView.classList.add('hidden');
    if (elements.dashboardView) elements.dashboardView.classList.add('hidden');
    if (elements.projectDetailView) elements.projectDetailView.classList.add('hidden');
};

/**
 * Mostrar vista de autenticación
 */
export const showAuthView = () => {
    hideAllViews();
    if (elements.authView) elements.authView.classList.remove('hidden');
    if (elements.navbar) elements.navbar.classList.add('hidden');
};

/**
 * Mostrar vista de dashboard
 */
export const showDashboardView = () => {
    hideAllViews();
    if (elements.dashboardView) elements.dashboardView.classList.remove('hidden');
    if (elements.navbar) elements.navbar.classList.remove('hidden');
};

/**
 * Mostrar vista de detalle de proyecto
 */
export const showProjectDetailView = () => {
    hideAllViews();
    if (elements.projectDetailView) elements.projectDetailView.classList.remove('hidden');
    if (elements.navbar) elements.navbar.classList.remove('hidden');
};

/**
 * Alternar entre login y registro
 */
export const showLogin = () => {
    if (elements.loginContainer) elements.loginContainer.classList.remove('hidden');
    if (elements.registerContainer) elements.registerContainer.classList.add('hidden');
};

export const showRegister = () => {
    if (elements.loginContainer) elements.loginContainer.classList.add('hidden');
    if (elements.registerContainer) elements.registerContainer.classList.remove('hidden');
};

/**
 * Actualizar email del usuario en navbar
 */
export const updateUserEmail = (email) => {
    if (elements.userEmail) {
        elements.userEmail.textContent = email;
    }
};

/**
 * Mostrar error en formulario de login
 */
export const showLoginError = (message) => {
    const errorElement = document.getElementById('login-error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
    }
};

/**
 * Ocultar error de login
 */
export const hideLoginError = () => {
    const errorElement = document.getElementById('login-error');
    if (errorElement) {
        errorElement.classList.add('hidden');
    }
};

/**
 * Mostrar error en formulario de registro
 */
export const showRegisterError = (message) => {
    const errorElement = document.getElementById('register-error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
    }
};

/**
 * Ocultar error de registro
 */
export const hideRegisterError = () => {
    const errorElement = document.getElementById('register-error');
    if (errorElement) {
        errorElement.classList.add('hidden');
    }
};

/**
 * Limpiar formulario de login
 */
export const clearLoginForm = () => {
    if (elements.loginForm) {
        elements.loginForm.reset();
    }
    hideLoginError();
};

/**
 * Limpiar formulario de registro
 */
export const clearRegisterForm = () => {
    if (elements.registerForm) {
        elements.registerForm.reset();
    }
    hideRegisterError();
};

/**
 * Mostrar loading en proyectos
 */
export const showProjectsLoading = () => {
    if (elements.projectsLoading) elements.projectsLoading.classList.remove('hidden');
    if (elements.projectsEmpty) elements.projectsEmpty.classList.add('hidden');
    if (elements.projectsGrid) elements.projectsGrid.innerHTML = '';
};

/**
 * Ocultar loading de proyectos
 */
export const hideProjectsLoading = () => {
    if (elements.projectsLoading) elements.projectsLoading.classList.add('hidden');
};

/**
 * Mostrar estado vacío de proyectos
 */
export const showProjectsEmpty = () => {
    hideProjectsLoading();
    if (elements.projectsEmpty) elements.projectsEmpty.classList.remove('hidden');
    if (elements.projectsGrid) elements.projectsGrid.innerHTML = '';
};

/**
 * Mostrar loading en tareas
 */
export const showTasksLoading = () => {
    if (elements.tasksLoading) elements.tasksLoading.classList.remove('hidden');
    if (elements.tasksEmpty) elements.tasksEmpty.classList.add('hidden');
    if (elements.tasksList) elements.tasksList.innerHTML = '';
};

/**
 * Ocultar loading de tareas
 */
export const hideTasksLoading = () => {
    if (elements.tasksLoading) elements.tasksLoading.classList.add('hidden');
};

/**
 * Mostrar estado vacío de tareas
 */
export const showTasksEmpty = () => {
    hideTasksLoading();
    if (elements.tasksEmpty) elements.tasksEmpty.classList.remove('hidden');
    if (elements.tasksList) elements.tasksList.innerHTML = '';
};

/**
 * Obtener elementos del DOM
 */
export const getElements = () => elements;

/**
 * Mostrar modal genérico
 */
export const showModal = (content) => {
    if (elements.modalContainer) {
        elements.modalContainer.innerHTML = content;
    }
};

/**
 * Cerrar modal
 */
export const closeModal = () => {
    if (elements.modalContainer) {
        elements.modalContainer.innerHTML = '';
    }
};

/**
 * Crear overlay de modal base
 */
export const createModalOverlay = (title, bodyContent, footerButtons = '') => {
    return `
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in" id="modal-overlay">
            <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto slide-in">
                <!-- Modal Header -->
                <div class="flex items-center justify-between p-6 border-b border-gray-200">
                    <h3 class="text-2xl font-bold text-gray-900">${title}</h3>
                    <button type="button" class="text-gray-400 hover:text-gray-600 transition-colors" onclick="window.closeModalHandler()">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>

                <!-- Modal Body -->
                <div class="p-6">
                    ${bodyContent}
                </div>

                <!-- Modal Footer -->
                ${footerButtons ? `
                    <div class="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
                        ${footerButtons}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
};

/**
 * Deshabilitar botón
 */
export const disableButton = (button, loadingText = 'Cargando...') => {
    if (button) {
        button.disabled = true;
        button.dataset.originalText = button.textContent;
        button.textContent = loadingText;
        button.classList.add('opacity-50', 'cursor-not-allowed');
    }
};

/**
 * Habilitar botón
 */
export const enableButton = (button) => {
    if (button) {
        button.disabled = false;
        if (button.dataset.originalText) {
            button.textContent = button.dataset.originalText;
        }
        button.classList.remove('opacity-50', 'cursor-not-allowed');
    }
};

/**
 * Scroll to top suave
 */
export const scrollToTop = () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
};
