// src/js/components/tagComponent.js

/**
 * Componente para renderizar etiquetas (tags)
 * Permite mostrar tags individuales o listas de tags
 */

/**
 * Renderizar una etiqueta individual
 * @param {Object} tag - Objeto de etiqueta
 * @param {number} tag.id - ID de la etiqueta
 * @param {string} tag.name - Nombre de la etiqueta
 * @param {string} tag.color - Color hex de la etiqueta
 * @param {Object} options - Opciones de renderizado
 * @param {boolean} options.removable - Si se puede remover (default: false)
 * @param {boolean} options.clickable - Si es clickeable (default: false)
 * @param {string} options.size - Tamaño: 'sm', 'md', 'lg' (default: 'md')
 * @param {Function} options.onRemove - Callback al remover
 * @param {Function} options.onClick - Callback al hacer click
 * @returns {string} HTML de la etiqueta
 */
export const renderTag = (tag, options = {}) => {
    const {
        removable = false,
        clickable = false,
        size = 'md',
        onRemove = null,
        onClick = null
    } = options;

    // Determinar clases de tamaño
    const sizeClasses = {
        sm: 'text-xs px-2 py-0.5',
        md: 'text-sm px-2.5 py-1',
        lg: 'text-base px-3 py-1.5'
    };

    const sizeClass = sizeClasses[size] || sizeClasses.md;

    // Determinar si es interactivo
    const interactiveClass = clickable ? 'cursor-pointer hover:opacity-80 transition-opacity' : '';

    // Calcular color de texto basado en el brillo del color de fondo
    const textColor = getContrastColor(tag.color);

    // ID único para el tag en el DOM
    const tagElementId = `tag-${tag.id}-${Date.now()}`;

    return `
        <span
            id="${tagElementId}"
            class="inline-flex items-center gap-1.5 rounded-full font-medium ${sizeClass} ${interactiveClass}"
            style="background-color: ${tag.color}; color: ${textColor};"
            data-tag-id="${tag.id}"
            data-tag-name="${tag.name}"
            ${clickable ? 'role="button" tabindex="0"' : ''}
            title="${tag.description || tag.name}"
        >
            <span class="tag-name">${escapeHtml(tag.name)}</span>
            ${removable ? `
                <button
                    type="button"
                    class="tag-remove-btn hover:bg-black hover:bg-opacity-20 rounded-full p-0.5 transition-colors"
                    aria-label="Remover ${escapeHtml(tag.name)}"
                    data-remove-tag="${tag.id}"
                >
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            ` : ''}
        </span>
    `;
};

/**
 * Renderizar una lista de etiquetas
 * @param {Array} tags - Array de etiquetas
 * @param {Object} options - Opciones de renderizado (igual que renderTag)
 * @returns {string} HTML de la lista de etiquetas
 */
export const renderTagList = (tags, options = {}) => {
    if (!tags || tags.length === 0) {
        return '<span class="text-gray-400 text-sm italic">Sin etiquetas</span>';
    }

    const tagsHtml = tags.map(tag => renderTag(tag, options)).join('');

    return `
        <div class="flex flex-wrap gap-2 items-center">
            ${tagsHtml}
        </div>
    `;
};

/**
 * Renderizar selector de etiquetas (para agregar tags)
 * @param {Array} availableTags - Todas las etiquetas disponibles
 * @param {Array} selectedTags - Etiquetas ya seleccionadas
 * @param {string} containerId - ID del contenedor donde renderizar
 * @returns {string} HTML del selector
 */
export const renderTagSelector = (availableTags, selectedTags = [], containerId = 'tag-selector') => {
    const selectedIds = selectedTags.map(t => t.id);
    const unselectedTags = availableTags.filter(tag => !selectedIds.includes(tag.id));

    return `
        <div id="${containerId}" class="tag-selector">
            <!-- Tags seleccionados -->
            <div class="selected-tags mb-3">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                    Etiquetas seleccionadas
                </label>
                <div id="${containerId}-selected" class="min-h-[40px] p-2 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                    ${selectedTags.length > 0 ? renderTagList(selectedTags, { removable: true, size: 'sm' }) : '<span class="text-gray-400 text-sm">No hay etiquetas seleccionadas</span>'}
                </div>
            </div>

            <!-- Tags disponibles -->
            <div class="available-tags">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                    Etiquetas disponibles (click para agregar)
                </label>
                <div id="${containerId}-available" class="flex flex-wrap gap-2">
                    ${unselectedTags.length > 0 ?
                        unselectedTags.map(tag =>
                            renderTag(tag, { clickable: true, size: 'sm' })
                        ).join('') :
                        '<span class="text-gray-400 text-sm">No hay más etiquetas disponibles</span>'
                    }
                </div>
            </div>

            <!-- Botón para crear nueva etiqueta -->
            <div class="mt-3 pt-3 border-t border-gray-200">
                <button
                    type="button"
                    id="${containerId}-create-new"
                    class="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                    </svg>
                    Crear nueva etiqueta
                </button>
            </div>
        </div>
    `;
};

/**
 * Renderizar formulario para crear/editar etiqueta
 * @param {Object} tag - Etiqueta existente (null para crear nueva)
 * @param {string} formId - ID del formulario
 * @returns {string} HTML del formulario
 */
export const renderTagForm = (tag = null, formId = 'tag-form') => {
    const isEditing = tag !== null;
    const title = isEditing ? 'Editar Etiqueta' : 'Nueva Etiqueta';
    const submitText = isEditing ? 'Guardar Cambios' : 'Crear Etiqueta';

    // Colores predefinidos
    const predefinedColors = [
        { name: 'Azul', value: '#3B82F6' },
        { name: 'Verde', value: '#10B981' },
        { name: 'Amarillo', value: '#F59E0B' },
        { name: 'Rojo', value: '#EF4444' },
        { name: 'Morado', value: '#8B5CF6' },
        { name: 'Rosa', value: '#EC4899' },
        { name: 'Índigo', value: '#6366F1' },
        { name: 'Turquesa', value: '#14B8A6' },
        { name: 'Naranja', value: '#F97316' },
        { name: 'Gris', value: '#6B7280' }
    ];

    return `
        <form id="${formId}" class="tag-form space-y-4">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">${title}</h3>

            <!-- Nombre de la etiqueta -->
            <div>
                <label for="${formId}-name" class="block text-sm font-medium text-gray-700 mb-1">
                    Nombre <span class="text-red-500">*</span>
                </label>
                <input
                    type="text"
                    id="${formId}-name"
                    name="name"
                    value="${tag ? escapeHtml(tag.name) : ''}"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: Frontend, Bug, Urgente"
                    required
                    maxlength="50"
                />
            </div>

            <!-- Descripción -->
            <div>
                <label for="${formId}-description" class="block text-sm font-medium text-gray-700 mb-1">
                    Descripción (opcional)
                </label>
                <textarea
                    id="${formId}-description"
                    name="description"
                    rows="2"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Descripción breve de la etiqueta"
                    maxlength="200"
                >${tag && tag.description ? escapeHtml(tag.description) : ''}</textarea>
            </div>

            <!-- Color -->
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                    Color <span class="text-red-500">*</span>
                </label>

                <!-- Colores predefinidos -->
                <div class="grid grid-cols-5 gap-2 mb-3">
                    ${predefinedColors.map(color => `
                        <button
                            type="button"
                            class="color-preset-btn w-full aspect-square rounded-lg border-2 hover:scale-110 transition-transform ${tag && tag.color === color.value ? 'border-gray-900 ring-2 ring-blue-500' : 'border-gray-300'}"
                            style="background-color: ${color.value};"
                            data-color="${color.value}"
                            title="${color.name}"
                        >
                            ${tag && tag.color === color.value ? `
                                <svg class="w-4 h-4 mx-auto text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                            ` : ''}
                        </button>
                    `).join('')}
                </div>

                <!-- Selector de color personalizado -->
                <div class="flex gap-2 items-center">
                    <input
                        type="color"
                        id="${formId}-color"
                        name="color"
                        value="${tag ? tag.color : '#3B82F6'}"
                        class="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                    />
                    <span class="text-sm text-gray-600">Color personalizado</span>
                </div>
            </div>

            <!-- Vista previa -->
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                    Vista previa
                </label>
                <div id="${formId}-preview" class="p-3 bg-gray-50 rounded-lg">
                    ${renderTag(
                        {
                            id: 0,
                            name: tag ? tag.name : 'Etiqueta de ejemplo',
                            color: tag ? tag.color : '#3B82F6'
                        },
                        { size: 'md' }
                    )}
                </div>
            </div>

            <!-- Botones -->
            <div class="flex gap-3 pt-4 border-t border-gray-200">
                <button
                    type="submit"
                    class="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                    ${submitText}
                </button>
                <button
                    type="button"
                    id="${formId}-cancel"
                    class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                    Cancelar
                </button>
            </div>
        </form>
    `;
};

/**
 * Renderizar lista de gestión de etiquetas (CRUD completo)
 * @param {Array} tags - Array de etiquetas
 * @param {string} containerId - ID del contenedor
 * @returns {string} HTML de la lista de gestión
 */
export const renderTagManagementList = (tags, containerId = 'tag-management') => {
    if (!tags || tags.length === 0) {
        return `
            <div class="text-center py-8">
                <svg class="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                </svg>
                <p class="text-gray-500 mb-4">No tienes etiquetas creadas</p>
                <button
                    id="create-first-tag"
                    class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                    Crear primera etiqueta
                </button>
            </div>
        `;
    }

    return `
        <div id="${containerId}" class="space-y-2">
            ${tags.map(tag => `
                <div
                    class="tag-management-item flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                    data-tag-id="${tag.id}"
                >
                    <div class="flex items-center gap-3 flex-1">
                        <div
                            class="w-4 h-4 rounded-full"
                            style="background-color: ${tag.color};"
                        ></div>
                        <div class="flex-1">
                            <h4 class="font-medium text-gray-900">${escapeHtml(tag.name)}</h4>
                            ${tag.description ? `
                                <p class="text-sm text-gray-500">${escapeHtml(tag.description)}</p>
                            ` : ''}
                        </div>
                    </div>

                    <div class="flex items-center gap-2">
                        <!-- Botón editar -->
                        <button
                            class="edit-tag-btn p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            data-tag-id="${tag.id}"
                            title="Editar etiqueta"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                        </button>

                        <!-- Botón eliminar -->
                        <button
                            class="delete-tag-btn p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            data-tag-id="${tag.id}"
                            title="Eliminar etiqueta"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Calcular color de texto con buen contraste basado en el color de fondo
 * @param {string} backgroundColor - Color hex de fondo
 * @returns {string} Color de texto ('#000000' o '#FFFFFF')
 */
function getContrastColor(backgroundColor) {
    // Remover el # si existe
    const hex = backgroundColor.replace('#', '');

    // Convertir a RGB
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    // Calcular luminancia
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    // Retornar color con buen contraste
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
}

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
 * Generar color aleatorio
 * @returns {string} Color hex aleatorio
 */
export const generateRandomColor = () => {
    const colors = [
        '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
        '#EC4899', '#6366F1', '#14B8A6', '#F97316', '#6B7280'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
};

/**
 * Validar color hex
 * @param {string} color - Color hex a validar
 * @returns {boolean} true si es válido
 */
export const isValidHexColor = (color) => {
    return /^#[0-9A-F]{6}$/i.test(color);
};
