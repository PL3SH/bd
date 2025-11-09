// src/js/views/tagModal.js

/**
 * Modal de Gestión de Tags
 * Maneja la creación, edición y selección de tags
 */

import * as TagsService from '../services/tags.js';
import {
    renderTagForm,
    renderTagSelector,
    renderTagManagementList,
    isValidHexColor
} from '../components/tagComponent.js';
import * as UI from '../ui.js';
import { showToast } from '../utils/helpers.js';

/**
 * Mostrar modal para crear/editar un tag
 */
export const showTagFormModal = (tag = null) => {
    const isEditing = tag !== null;
    const title = isEditing ? 'Editar Etiqueta' : 'Nueva Etiqueta';

    const modalContent = UI.createModalOverlay(
        title,
        renderTagForm(tag, 'tag-form'),
        `
            <button
                type="button"
                class="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                onclick="window.closeModalHandler()"
            >
                Cancelar
            </button>
            <button
                type="submit"
                form="tag-form"
                class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                id="tag-submit-btn"
            >
                ${isEditing ? 'Guardar Cambios' : 'Crear Etiqueta'}
            </button>
        `
    );

    UI.showModal(modalContent);
    setupTagFormHandler(tag);
};

/**
 * Mostrar modal de gestión de tags (CRUD completo)
 */
export const showTagManagementModal = async () => {
    const title = 'Gestionar Etiquetas';

    const modalContent = UI.createModalOverlay(
        title,
        '<div id="tag-management-container"><div class="text-center py-8"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div></div></div>',
        `
            <button
                type="button"
                class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                id="create-new-tag-btn"
            >
                + Nueva Etiqueta
            </button>
            <button
                type="button"
                class="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                onclick="window.closeModalHandler()"
            >
                Cerrar
            </button>
        `
    );

    UI.showModal(modalContent);

    // Cargar tags
    await loadTagManagementList();

    // Setup event listeners
    document.getElementById('create-new-tag-btn')?.addEventListener('click', () => {
        UI.closeModal();
        setTimeout(() => showTagFormModal(), 300);
    });
};

/**
 * Cargar lista de tags en el modal de gestión
 */
const loadTagManagementList = async () => {
    const container = document.getElementById('tag-management-container');
    if (!container) return;

    const result = await TagsService.getUserTags();

    if (result && Array.isArray(result)) {
        container.innerHTML = renderTagManagementList(result, 'tag-management');
        setupTagManagementListeners();
    } else {
        container.innerHTML = '<p class="text-center text-gray-500 py-8">Error al cargar etiquetas</p>';
    }
};

/**
 * Setup event listeners para la lista de gestión de tags
 */
const setupTagManagementListeners = () => {
    // Edit buttons
    document.querySelectorAll('.edit-tag-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const tagId = parseInt(e.currentTarget.dataset.tagId);
            const tag = await TagsService.getTagById(tagId);
            if (tag) {
                UI.closeModal();
                setTimeout(() => showTagFormModal(tag), 300);
            }
        });
    });

    // Delete buttons
    document.querySelectorAll('.delete-tag-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const tagId = parseInt(e.currentTarget.dataset.tagId);
            await deleteTag(tagId);
        });
    });

    // Create first tag button
    document.getElementById('create-first-tag')?.addEventListener('click', () => {
        UI.closeModal();
        setTimeout(() => showTagFormModal(), 300);
    });
};

/**
 * Mostrar modal de selector de tags para proyecto/tarea
 */
export const showTagSelectorModal = async (context) => {
    const { type, id } = context; // type: 'project' | 'task', id: projectId | taskId
    const title = `Gestionar Etiquetas - ${type === 'project' ? 'Proyecto' : 'Tarea'}`;

    const modalContent = UI.createModalOverlay(
        title,
        '<div id="tag-selector-container"><div class="text-center py-8"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div></div></div>',
        `
            <button
                type="button"
                class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                id="save-tags-btn"
            >
                Guardar Cambios
            </button>
            <button
                type="button"
                class="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                onclick="window.closeModalHandler()"
            >
                Cancelar
            </button>
        `
    );

    UI.showModal(modalContent);

    // Cargar selector de tags
    await loadTagSelector(context);

    // Setup save handler
    document.getElementById('save-tags-btn')?.addEventListener('click', async () => {
        await saveTagSelection(context);
    });
};

/**
 * Cargar selector de tags
 */
const loadTagSelector = async (context) => {
    const container = document.getElementById('tag-selector-container');
    if (!container) return;

    try {
        // Obtener todos los tags del usuario
        const allTags = await TagsService.getUserTags();

        // Obtener tags ya asociados
        let selectedTags = [];
        if (context.type === 'project') {
            selectedTags = await TagsService.getProjectTags(context.id);
        } else {
            selectedTags = await TagsService.getTaskTags(context.id);
        }

        // Renderizar selector
        container.innerHTML = renderTagSelector(allTags, selectedTags, 'tag-selector');

        // Setup listeners
        setupTagSelectorListeners();

    } catch (error) {
        console.error('Error al cargar selector de tags:', error);
        container.innerHTML = '<p class="text-center text-gray-500 py-8">Error al cargar etiquetas</p>';
    }
};

/**
 * Setup listeners para el selector de tags
 */
const setupTagSelectorListeners = () => {
    const selectedContainer = document.getElementById('tag-selector-selected');
    const availableContainer = document.getElementById('tag-selector-available');

    // Click en tags disponibles (agregar a seleccionados)
    availableContainer?.querySelectorAll('[data-tag-id]').forEach(tagEl => {
        tagEl.addEventListener('click', (e) => {
            const tagId = e.currentTarget.dataset.tagId;
            const tagName = e.currentTarget.dataset.tagName;

            // Mover de disponibles a seleccionados
            e.currentTarget.remove();

            // Agregar a seleccionados (crear nuevo elemento con botón de remover)
            const selectedTag = createSelectedTagElement(tagId, tagName, e.currentTarget.outerHTML);
            selectedContainer.insertAdjacentHTML('beforeend', selectedTag);

            // Update empty state
            updateEmptyStates();

            // Setup remove listener para el nuevo tag
            setupRemoveTagListener(tagId);
        });
    });

    // Click en botón de remover de tags seleccionados
    selectedContainer?.querySelectorAll('[data-remove-tag]').forEach(btn => {
        const tagId = btn.dataset.removeTag;
        setupRemoveTagListener(tagId);
    });

    // Botón crear nueva etiqueta
    document.getElementById('tag-selector-create-new')?.addEventListener('click', () => {
        UI.closeModal();
        setTimeout(() => {
            showTagFormModal();
        }, 300);
    });
};

/**
 * Setup listener para remover tag
 */
const setupRemoveTagListener = (tagId) => {
    const btn = document.querySelector(`[data-remove-tag="${tagId}"]`);
    if (!btn) return;

    btn.addEventListener('click', (e) => {
        e.stopPropagation();

        const tagElement = e.currentTarget.closest('[data-tag-id]');
        const tagName = tagElement.dataset.tagName;

        // Remover de seleccionados
        tagElement.remove();

        // Agregar de vuelta a disponibles
        const availableContainer = document.getElementById('tag-selector-available');
        const newAvailableTag = createAvailableTagElement(tagId, tagName, tagElement.style.backgroundColor);
        availableContainer.insertAdjacentHTML('beforeend', newAvailableTag);

        // Update empty states
        updateEmptyStates();

        // Setup click listener para el tag que volvió a disponibles
        const reAddedTag = availableContainer.querySelector(`[data-tag-id="${tagId}"]`);
        if (reAddedTag) {
            reAddedTag.addEventListener('click', (e) => {
                setupTagSelectorListeners();
            });
        }
    });
};

/**
 * Crear elemento de tag seleccionado
 */
const createSelectedTagElement = (tagId, tagName, originalHtml) => {
    return originalHtml.replace('clickable', 'removable');
};

/**
 * Crear elemento de tag disponible
 */
const createAvailableTagElement = (tagId, tagName, color) => {
    return `<span data-tag-id="${tagId}" data-tag-name="${tagName}" class="cursor-pointer hover:opacity-80" style="background-color: ${color}">${tagName}</span>`;
};

/**
 * Actualizar estados vacíos del selector
 */
const updateEmptyStates = () => {
    const selectedContainer = document.getElementById('tag-selector-selected');
    const availableContainer = document.getElementById('tag-selector-available');

    // Verificar si hay tags seleccionados
    const hasSelectedTags = selectedContainer?.querySelectorAll('[data-tag-id]').length > 0;
    if (!hasSelectedTags) {
        selectedContainer.innerHTML = '<span class="text-gray-400 text-sm">No hay etiquetas seleccionadas</span>';
    }

    // Verificar si hay tags disponibles
    const hasAvailableTags = availableContainer?.querySelectorAll('[data-tag-id]').length > 0;
    if (!hasAvailableTags) {
        availableContainer.innerHTML = '<span class="text-gray-400 text-sm">No hay más etiquetas disponibles</span>';
    }
};

/**
 * Guardar selección de tags
 */
const saveTagSelection = async (context) => {
    const selectedContainer = document.getElementById('tag-selector-selected');
    const selectedTags = Array.from(selectedContainer?.querySelectorAll('[data-tag-id]') || [])
        .map(el => parseInt(el.dataset.tagId));

    const saveBtn = document.getElementById('save-tags-btn');
    UI.disableButton(saveBtn, 'Guardando...');

    try {
        if (context.type === 'project') {
            await TagsService.setProjectTags(context.id, selectedTags);
        } else {
            await TagsService.setTaskTags(context.id, selectedTags);
        }

        showToast('Etiquetas actualizadas exitosamente', 'success');
        UI.closeModal();

        // Recargar la vista actual
        if (context.type === 'project' && window.loadProjects) {
            await window.loadProjects();
        } else if (context.type === 'task' && window.viewProjectDetails) {
            await window.viewProjectDetails(context.projectId || context.id);
        }

    } catch (error) {
        console.error('Error al guardar tags:', error);
        showToast('Error al guardar etiquetas', 'error');
        UI.enableButton(saveBtn);
    }
};

/**
 * Setup handler del formulario de tag
 */
const setupTagFormHandler = (tag = null) => {
    const form = document.getElementById('tag-form');
    const submitBtn = document.getElementById('tag-submit-btn');
    const colorInput = document.getElementById('tag-form-color');
    const previewContainer = document.getElementById('tag-form-preview');
    const nameInput = document.getElementById('tag-form-name');

    if (!form) return;

    // Preview en tiempo real
    const updatePreview = () => {
        const name = nameInput?.value || 'Etiqueta de ejemplo';
        const color = colorInput?.value || '#3B82F6';

        if (previewContainer) {
            previewContainer.innerHTML = `
                <span class="inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium"
                      style="background-color: ${color}; color: ${getContrastColor(color)};">
                    ${escapeHtml(name)}
                </span>
            `;
        }
    };

    nameInput?.addEventListener('input', updatePreview);
    colorInput?.addEventListener('input', updatePreview);

    // Color preset buttons
    document.querySelectorAll('.color-preset-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const color = e.currentTarget.dataset.color;
            if (colorInput) {
                colorInput.value = color;
                updatePreview();
            }

            // Update selected state
            document.querySelectorAll('.color-preset-btn').forEach(b => {
                b.classList.remove('border-gray-900', 'ring-2', 'ring-blue-500');
                b.classList.add('border-gray-300');
            });
            e.currentTarget.classList.remove('border-gray-300');
            e.currentTarget.classList.add('border-gray-900', 'ring-2', 'ring-blue-500');
        });
    });

    // Form submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const tagData = {
            name: formData.get('name')?.trim(),
            color: formData.get('color'),
            description: formData.get('description')?.trim() || null
        };

        // Validaciones
        if (!tagData.name) {
            showToast('El nombre de la etiqueta es requerido', 'error');
            return;
        }

        if (!isValidHexColor(tagData.color)) {
            showToast('Color inválido', 'error');
            return;
        }

        UI.disableButton(submitBtn, 'Guardando...');

        try {
            if (tag) {
                await TagsService.updateTag(tag.id, tagData);
                showToast('Etiqueta actualizada exitosamente', 'success');
            } else {
                await TagsService.createTag(tagData);
                showToast('Etiqueta creada exitosamente', 'success');
            }

            UI.closeModal();

            // Recargar proyectos si estamos en dashboard
            if (window.loadProjects) {
                await window.loadProjects();
            }

        } catch (error) {
            console.error('Error al guardar tag:', error);
            showToast(error.message || 'Error al guardar etiqueta', 'error');
            UI.enableButton(submitBtn);
        }
    });

    // Cancel button
    document.getElementById('tag-form-cancel')?.addEventListener('click', () => {
        UI.closeModal();
    });
};

/**
 * Eliminar tag
 */
const deleteTag = async (tagId) => {
    const confirmed = confirm('¿Estás seguro de que quieres eliminar esta etiqueta? Se removerá de todos los proyectos y tareas.');

    if (!confirmed) return;

    try {
        await TagsService.deleteTag(tagId);
        showToast('Etiqueta eliminada exitosamente', 'success');
        await loadTagManagementList();

        // Recargar proyectos si estamos en dashboard
        if (window.loadProjects) {
            await window.loadProjects();
        }

    } catch (error) {
        console.error('Error al eliminar tag:', error);
        showToast('Error al eliminar etiqueta', 'error');
    }
};

/**
 * Obtener color de contraste
 */
const getContrastColor = (backgroundColor) => {
    const hex = backgroundColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
};

/**
 * Escapar HTML
 */
const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
};

// Exponer funciones globalmente
window.showTagFormModal = showTagFormModal;
window.showTagManagementModal = showTagManagementModal;
window.showTagSelectorModal = showTagSelectorModal;

console.log('✅ Módulo tagModal.js cargado');
