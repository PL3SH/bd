// src/js/utils/helpers.js

/**
 * Utilidades y funciones auxiliares
 * Funciones reutilizables para formateo, validación y manipulación de datos
 */

/**
 * Formatear fecha en formato legible (DD/MM/YYYY)
 * @param {string} dateString - Fecha en formato ISO (YYYY-MM-DD)
 * @returns {string} Fecha formateada
 */
export const formatDate = (dateString) => {
    if (!dateString) return 'Sin fecha';

    const date = new Date(dateString + 'T00:00:00');
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
};

/**
 * Formatear fecha y hora en formato legible
 * @param {string} dateString - Fecha en formato ISO
 * @returns {string} Fecha y hora formateada
 */
export const formatDateTime = (dateString) => {
    if (!dateString) return 'Sin fecha';

    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}`;
};

/**
 * Obtener fecha actual en formato YYYY-MM-DD
 * @returns {string} Fecha actual
 */
export const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

/**
 * Convertir texto de estado a etiqueta legible
 * @param {string} status - Estado ('active', 'in_progress', etc.)
 * @returns {string} Texto legible del estado
 */
export const getStatusLabel = (status) => {
    const statusLabels = {
        'active': 'Activo',
        'in_progress': 'En Progreso',
        'paused': 'Pausado',
        'under_review': 'En Revisión',
        'cancelled': 'Cancelado',
        'completed': 'Completado'
    };

    return statusLabels[status] || status;
};

/**
 * Obtener clase CSS para badge de estado
 * @param {string} status - Estado del proyecto/tarea
 * @returns {string} Clases CSS para el badge
 */
export const getStatusBadgeClass = (status) => {
    const statusClasses = {
        'active': 'bg-green-100 text-green-800',
        'in_progress': 'bg-blue-100 text-blue-800',
        'paused': 'bg-yellow-100 text-yellow-800',
        'under_review': 'bg-purple-100 text-purple-800',
        'cancelled': 'bg-gray-100 text-gray-800',
        'completed': 'bg-green-100 text-green-800'
    };

    return statusClasses[status] || 'bg-gray-100 text-gray-800';
};

/**
 * Convertir texto de prioridad a etiqueta legible
 * @param {string} priority - Prioridad ('normal', 'important', etc.)
 * @returns {string} Texto legible de la prioridad
 */
export const getPriorityLabel = (priority) => {
    const priorityLabels = {
        'normal': 'Normal',
        'irrelevant': 'Irrelevante',
        'important': 'Importante',
        'critical': 'Crítica'
    };

    return priorityLabels[priority] || priority;
};

/**
 * Obtener clase CSS para badge de prioridad
 * @param {string} priority - Prioridad de la tarea
 * @returns {string} Clases CSS para el badge
 */
export const getPriorityBadgeClass = (priority) => {
    const priorityClasses = {
        'normal': 'bg-gray-100 text-gray-800',
        'irrelevant': 'bg-gray-100 text-gray-500',
        'important': 'bg-orange-100 text-orange-800',
        'critical': 'bg-red-100 text-red-800'
    };

    return priorityClasses[priority] || 'bg-gray-100 text-gray-800';
};

/**
 * Truncar texto a una longitud máxima
 * @param {string} text - Texto a truncar
 * @param {number} maxLength - Longitud máxima (default: 100)
 * @returns {string} Texto truncado
 */
export const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;

    return text.substring(0, maxLength) + '...';
};

/**
 * Validar email
 * @param {string} email - Email a validar
 * @returns {boolean} true si es válido
 */
export const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validar que una fecha sea válida
 * @param {string} dateString - Fecha en formato YYYY-MM-DD
 * @returns {boolean} true si es válida
 */
export const isValidDate = (dateString) => {
    if (!dateString) return false;

    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
};

/**
 * Validar que la fecha de fin sea posterior a la fecha de inicio
 * @param {string} startDate - Fecha de inicio
 * @param {string} endDate - Fecha de fin
 * @returns {boolean} true si es válida
 */
export const isValidDateRange = (startDate, endDate) => {
    if (!startDate || !endDate) return true; // Si no hay fechas, no validamos

    const start = new Date(startDate);
    const end = new Date(endDate);

    return end >= start;
};

/**
 * Calcular días restantes hasta una fecha
 * @param {string} dateString - Fecha objetivo
 * @returns {number} Días restantes (negativo si ya pasó)
 */
export const getDaysRemaining = (dateString) => {
    if (!dateString) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const targetDate = new Date(dateString + 'T00:00:00');
    targetDate.setHours(0, 0, 0, 0);

    const diffTime = targetDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
};

/**
 * Obtener texto de días restantes de forma legible
 * @param {string} dateString - Fecha objetivo
 * @returns {string} Texto descriptivo
 */
export const getDaysRemainingText = (dateString) => {
    const days = getDaysRemaining(dateString);

    if (days === null) return 'Sin fecha';
    if (days < 0) return `Venció hace ${Math.abs(days)} día${Math.abs(days) !== 1 ? 's' : ''}`;
    if (days === 0) return 'Vence hoy';
    if (days === 1) return 'Vence mañana';

    return `${days} días restantes`;
};

/**
 * Escapar caracteres HTML para prevenir XSS
 * @param {string} text - Texto a escapar
 * @returns {string} Texto escapado
 */
export const escapeHtml = (text) => {
    if (!text) return '';

    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
};

/**
 * Mostrar notificación toast (simple)
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - Tipo de notificación ('success', 'error', 'info')
 */
export const showToast = (message, type = 'info') => {
    // Crear elemento toast
    const toast = document.createElement('div');
    toast.className = `fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg z-50 transition-opacity duration-300 ${
        type === 'success' ? 'bg-green-500 text-white' :
        type === 'error' ? 'bg-red-500 text-white' :
        'bg-blue-500 text-white'
    }`;
    toast.textContent = message;

    document.body.appendChild(toast);

    // Remover después de 3 segundos
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
};

/**
 * Debounce function - retrasar ejecución de función
 * @param {Function} func - Función a ejecutar
 * @param {number} delay - Delay en milisegundos
 * @returns {Function} Función debounced
 */
export const debounce = (func, delay = 300) => {
    let timeoutId;

    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
};

/**
 * Ordenar array por campo
 * @param {Array} array - Array a ordenar
 * @param {string} field - Campo por el que ordenar
 * @param {string} order - Orden ('asc' o 'desc')
 * @returns {Array} Array ordenado
 */
export const sortBy = (array, field, order = 'asc') => {
    return [...array].sort((a, b) => {
        const aVal = a[field];
        const bVal = b[field];

        if (aVal < bVal) return order === 'asc' ? -1 : 1;
        if (aVal > bVal) return order === 'asc' ? 1 : -1;
        return 0;
    });
};

/**
 * Generar ID único simple
 * @returns {string} ID único
 */
export const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

/**
 * Storage helpers - Wrapper para localStorage con manejo de errores
 */
export const storage = {
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error al guardar en localStorage:', error);
            return false;
        }
    },

    get: (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error al leer de localStorage:', error);
            return defaultValue;
        }
    },

    remove: (key) => {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error al eliminar de localStorage:', error);
            return false;
        }
    },

    clear: () => {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error al limpiar localStorage:', error);
            return false;
        }
    }
};
