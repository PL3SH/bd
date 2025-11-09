// src/js/components/checklistComponent.js

/**
 * Componente para renderizar checklists
 * Permite mostrar ítems de checklist con progreso y gestión completa
 */

/**
 * Renderizar un ítem individual de checklist
 * @param {Object} item - Objeto de checklist item
 * @param {number} item.id - ID del ítem
 * @param {string} item.content - Contenido del ítem
 * @param {boolean} item.is_completed - Estado de completado
 * @param {number} item.position - Posición en la lista
 * @param {Object} options - Opciones de renderizado
 * @param {boolean} options.editable - Si se puede editar (default: true)
 * @param {boolean} options.draggable - Si se puede arrastrar (default: false)
 * @param {boolean} options.showPosition - Mostrar número de posición (default: false)
 * @returns {string} HTML del ítem de checklist
 */
export const renderChecklistItem = (item, options = {}) => {
    const {
        editable = true,
        draggable = false,
        showPosition = false
    } = options;

    const completedClass = item.is_completed ? 'line-through text-gray-400' : 'text-gray-900';
    const checkboxClass = item.is_completed ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300';

    return `
        <div
            class="checklist-item group flex items-start gap-3 p-3 bg-white hover:bg-gray-50 rounded-lg border border-gray-200 transition-colors"
            data-checklist-id="${item.id}"
            data-position="${item.position}"
            ${draggable ? 'draggable="true"' : ''}
        >
            ${draggable ? `
                <button
                    class="drag-handle cursor-move text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity mt-1"
                    title="Arrastrar para reordenar"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8h16M4 16h16"></path>
                    </svg>
                </button>
            ` : ''}

            ${showPosition ? `
                <span class="text-sm text-gray-400 font-medium min-w-[24px]">
                    ${item.position + 1}.
                </span>
            ` : ''}

            <!-- Checkbox -->
            <button
                class="checklist-toggle flex-shrink-0 w-5 h-5 rounded border-2 transition-all mt-0.5 ${checkboxClass}"
                data-checklist-id="${item.id}"
                data-completed="${item.is_completed}"
                title="${item.is_completed ? 'Marcar como no completado' : 'Marcar como completado'}"
            >
                ${item.is_completed ? `
                    <svg class="w-full h-full text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
                    </svg>
                ` : ''}
            </button>

            <!-- Content -->
            <div class="flex-1 min-w-0">
                <p class="text-sm ${completedClass} break-words">
                    ${escapeHtml(item.content)}
                </p>
                ${item.completed_at ? `
                    <p class="text-xs text-gray-400 mt-1">
                        Completado ${formatRelativeTime(item.completed_at)}
                    </p>
                ` : ''}
            </div>

            <!-- Actions -->
            ${editable ? `
                <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        class="edit-checklist-btn p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        data-checklist-id="${item.id}"
                        title="Editar"
                    >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                    <button
                        class="delete-checklist-btn p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        data-checklist-id="${item.id}"
                        title="Eliminar"
                    >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                </div>
            ` : ''}
        </div>
    `;
};

/**
 * Renderizar lista completa de checklist
 * @param {Array} items - Array de checklist items
 * @param {Object} options - Opciones de renderizado
 * @returns {string} HTML de la lista de checklist
 */
export const renderChecklistList = (items, options = {}) => {
    const {
        editable = true,
        draggable = false,
        showPosition = false,
        emptyMessage = 'No hay ítems en este checklist'
    } = options;

    if (!items || items.length === 0) {
        return `
            <div class="text-center py-8 text-gray-400">
                <svg class="w-12 h-12 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                </svg>
                <p class="text-sm">${emptyMessage}</p>
            </div>
        `;
    }

    const itemsHtml = items.map(item =>
        renderChecklistItem(item, { editable, draggable, showPosition })
    ).join('');

    return `
        <div class="checklist-list space-y-2">
            ${itemsHtml}
        </div>
    `;
};

/**
 * Renderizar barra de progreso del checklist
 * @param {Object} progress - Objeto de progreso
 * @param {number} progress.total - Total de ítems
 * @param {number} progress.completed - Ítems completados
 * @param {number} progress.percentage - Porcentaje completado
 * @param {Object} options - Opciones de visualización
 * @returns {string} HTML de la barra de progreso
 */
export const renderChecklistProgress = (progress, options = {}) => {
    const {
        showPercentage = true,
        showNumbers = true,
        size = 'md', // 'sm', 'md', 'lg'
        color = 'blue' // 'blue', 'green', 'indigo'
    } = options;

    const { total, completed, percentage } = progress;

    const heightClasses = {
        sm: 'h-1.5',
        md: 'h-2.5',
        lg: 'h-4'
    };

    const colorClasses = {
        blue: 'bg-blue-600',
        green: 'bg-green-600',
        indigo: 'bg-indigo-600'
    };

    const heightClass = heightClasses[size] || heightClasses.md;
    const colorClass = colorClasses[color] || colorClasses.blue;
    const isComplete = total > 0 && completed === total;

    return `
        <div class="checklist-progress">
            <!-- Header con números/porcentaje -->
            ${(showNumbers || showPercentage) ? `
                <div class="flex items-center justify-between mb-2">
                    ${showNumbers ? `
                        <span class="text-sm font-medium ${isComplete ? 'text-green-600' : 'text-gray-700'}">
                            ${completed} de ${total} completados
                        </span>
                    ` : '<span></span>'}
                    ${showPercentage ? `
                        <span class="text-sm font-semibold ${isComplete ? 'text-green-600' : 'text-gray-600'}">
                            ${percentage}%
                        </span>
                    ` : ''}
                </div>
            ` : ''}

            <!-- Barra de progreso -->
            <div class="w-full bg-gray-200 rounded-full overflow-hidden ${heightClass}">
                <div
                    class="progress-bar ${colorClass} ${heightClass} rounded-full transition-all duration-500 ease-out"
                    style="width: ${percentage}%"
                    role="progressbar"
                    aria-valuenow="${percentage}"
                    aria-valuemin="0"
                    aria-valuemax="100"
                ></div>
            </div>

            ${isComplete ? `
                <div class="flex items-center gap-1 mt-2 text-green-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <span class="text-xs font-medium">¡Checklist completado!</span>
                </div>
            ` : ''}
        </div>
    `;
};

/**
 * Renderizar formulario para crear/editar ítem de checklist
 * @param {Object} item - Ítem existente (null para crear nuevo)
 * @param {string} formId - ID del formulario
 * @returns {string} HTML del formulario
 */
export const renderChecklistForm = (item = null, formId = 'checklist-form') => {
    const isEditing = item !== null;
    const title = isEditing ? 'Editar Ítem' : 'Nuevo Ítem';
    const submitText = isEditing ? 'Guardar Cambios' : 'Agregar Ítem';

    return `
        <form id="${formId}" class="checklist-form space-y-4">
            <h4 class="text-base font-semibold text-gray-900">${title}</h4>

            <!-- Content -->
            <div>
                <label for="${formId}-content" class="block text-sm font-medium text-gray-700 mb-1">
                    Contenido <span class="text-red-500">*</span>
                </label>
                <textarea
                    id="${formId}-content"
                    name="content"
                    rows="2"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    placeholder="Describe el ítem del checklist..."
                    required
                    maxlength="500"
                >${item ? escapeHtml(item.content) : ''}</textarea>
                <p class="text-xs text-gray-500 mt-1">Máximo 500 caracteres</p>
            </div>

            <!-- Buttons -->
            <div class="flex gap-3 pt-3 border-t border-gray-200">
                <button
                    type="submit"
                    class="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                >
                    ${submitText}
                </button>
                <button
                    type="button"
                    id="${formId}-cancel"
                    class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm"
                >
                    Cancelar
                </button>
            </div>
        </form>
    `;
};

/**
 * Renderizar formulario rápido para agregar múltiples ítems
 * @param {string} formId - ID del formulario
 * @returns {string} HTML del formulario
 */
export const renderQuickAddForm = (formId = 'quick-add-form') => {
    return `
        <div id="${formId}" class="quick-add-form bg-gray-50 rounded-lg p-4 border-2 border-dashed border-gray-300">
            <label for="${formId}-input" class="block text-sm font-medium text-gray-700 mb-2">
                Agregar ítems rápidamente
            </label>
            <p class="text-xs text-gray-500 mb-3">
                Escribe cada ítem en una línea nueva. Presiona Enter para agregar.
            </p>
            <textarea
                id="${formId}-input"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                rows="5"
                placeholder="• Primer ítem&#10;• Segundo ítem&#10;• Tercer ítem"
            ></textarea>
            <div class="flex gap-2 mt-3">
                <button
                    type="button"
                    id="${formId}-add"
                    class="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                >
                    Agregar Ítems
                </button>
                <button
                    type="button"
                    id="${formId}-cancel"
                    class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm"
                >
                    Cancelar
                </button>
            </div>
        </div>
    `;
};

/**
 * Renderizar checklist completo con progreso y controles
 * @param {number} taskId - ID de la tarea
 * @param {Array} items - Array de checklist items
 * @param {Object} progress - Objeto de progreso
 * @param {Object} options - Opciones de renderizado
 * @returns {string} HTML del checklist completo
 */
export const renderChecklistWidget = (taskId, items, progress, options = {}) => {
    const {
        editable = true,
        collapsible = true,
        showActions = true
    } = options;

    const hasItems = items && items.length > 0;

    return `
        <div class="checklist-widget bg-white rounded-lg border border-gray-200 p-4" data-task-id="${taskId}">
            <!-- Header -->
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                    <svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
                    </svg>
                    <h3 class="text-base font-semibold text-gray-900">Checklist</h3>
                    ${hasItems ? `<span class="text-sm text-gray-500">(${items.length})</span>` : ''}
                </div>

                ${collapsible ? `
                    <button
                        class="checklist-collapse-btn text-gray-400 hover:text-gray-600 transition-colors"
                        data-collapsed="false"
                        title="Colapsar/Expandir"
                    >
                        <svg class="w-5 h-5 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                    </button>
                ` : ''}
            </div>

            <div class="checklist-content">
                <!-- Progress -->
                ${hasItems ? `
                    <div class="mb-4">
                        ${renderChecklistProgress(progress, { showNumbers: true, showPercentage: true })}
                    </div>
                ` : ''}

                <!-- Actions -->
                ${showActions && editable ? `
                    <div class="flex gap-2 mb-4">
                        <button
                            class="add-checklist-item-btn flex-1 text-sm bg-blue-50 text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                            data-task-id="${taskId}"
                        >
                            + Agregar Ítem
                        </button>
                        ${hasItems ? `
                            <button
                                class="quick-add-btn text-sm border border-gray-300 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                                title="Agregar múltiples ítems"
                            >
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                                </svg>
                            </button>
                        ` : ''}
                    </div>
                ` : ''}

                <!-- List -->
                <div class="checklist-items-container">
                    ${hasItems ?
                        renderChecklistList(items, { editable, draggable: editable }) :
                        `<div class="text-center py-6 text-gray-400">
                            <p class="text-sm">No hay ítems en el checklist</p>
                            ${editable ? '<p class="text-xs mt-1">Click en "Agregar Ítem" para empezar</p>' : ''}
                        </div>`
                    }
                </div>

                <!-- Bulk Actions -->
                ${hasItems && editable ? `
                    <div class="flex gap-2 mt-4 pt-4 border-t border-gray-200">
                        <button
                            class="complete-all-btn text-xs text-gray-600 hover:text-green-600 transition-colors"
                            data-task-id="${taskId}"
                        >
                            ✓ Completar todos
                        </button>
                        <button
                            class="uncomplete-all-btn text-xs text-gray-600 hover:text-blue-600 transition-colors"
                            data-task-id="${taskId}"
                        >
                            ○ Descompletar todos
                        </button>
                        <button
                            class="delete-completed-btn text-xs text-gray-600 hover:text-red-600 transition-colors"
                            data-task-id="${taskId}"
                        >
                            × Eliminar completados
                        </button>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
};

/**
 * Renderizar indicador compacto de progreso (para tarjetas)
 * @param {Object} progress - Objeto de progreso
 * @returns {string} HTML del indicador compacto
 */
export const renderCompactProgress = (progress) => {
    const { total, completed, percentage } = progress;

    if (total === 0) return '';

    const isComplete = completed === total;
    const color = isComplete ? 'text-green-600' : 'text-gray-600';

    return `
        <div class="compact-progress flex items-center gap-2">
            <svg class="w-4 h-4 ${color}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
            </svg>
            <span class="text-xs ${color} font-medium">
                ${completed}/${total}
            </span>
            <div class="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden max-w-[60px]">
                <div
                    class="h-full ${isComplete ? 'bg-green-500' : 'bg-blue-500'} rounded-full transition-all"
                    style="width: ${percentage}%"
                ></div>
            </div>
        </div>
    `;
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Escapar HTML para prevenir XSS
 * @param {string} text - Texto a escapar
 * @returns {string} Texto escapado
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Formatear tiempo relativo
 * @param {string} timestamp - Timestamp ISO
 * @returns {string} Tiempo formateado
 */
function formatRelativeTime(timestamp) {
    if (!timestamp) return '';

    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'justo ahora';
    if (diffMins < 60) return `hace ${diffMins} min`;
    if (diffHours < 24) return `hace ${diffHours}h`;
    if (diffDays < 7) return `hace ${diffDays}d`;

    return date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
}

/**
 * Calcular progreso desde array de ítems
 * @param {Array} items - Array de checklist items
 * @returns {Object} Objeto de progreso
 */
export const calculateProgress = (items) => {
    if (!items || items.length === 0) {
        return {
            total: 0,
            completed: 0,
            remaining: 0,
            percentage: 0,
            is_complete: false
        };
    }

    const total = items.length;
    const completed = items.filter(item => item.is_completed).length;
    const remaining = total - completed;
    const percentage = Math.round((completed / total) * 100);

    return {
        total,
        completed,
        remaining,
        percentage,
        is_complete: completed === total
    };
};
