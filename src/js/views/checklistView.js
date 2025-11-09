// src/js/views/checklistView.js

/**
 * Vista de Checklist
 * Maneja la lógica de checklists dentro de tareas
 */

import * as ChecklistService from '../services/checklists.js';
import {
    renderChecklistWidget,
    renderChecklistForm,
    renderQuickAddForm,
    calculateProgress
} from '../components/checklistComponent.js';
import * as UI from '../ui.js';
import { showToast } from '../utils/helpers.js';

/**
 * Renderizar checklist widget en una tarea
 * @param {number} taskId - ID de la tarea
 * @param {HTMLElement} container - Contenedor donde renderizar
 */
export const renderTaskChecklist = async (taskId, container) => {
    if (!container) return;

    try {
        // Mostrar loading
        container.innerHTML = '<div class="text-center py-4"><div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div></div>';

        // Obtener ítems del checklist
        const items = await ChecklistService.getChecklistItems(taskId);

        // Calcular progreso
        const progress = calculateProgress(items);

        // Renderizar widget completo
        const html = renderChecklistWidget(taskId, items, progress, {
            editable: true,
            collapsible: true,
            showActions: true
        });

        container.innerHTML = html;

        // Setup event listeners
        setupChecklistEventListeners(taskId, container);

    } catch (error) {
        console.error('Error al renderizar checklist:', error);
        container.innerHTML = '<p class="text-center text-gray-500 py-4">Error al cargar checklist</p>';
    }
};

/**
 * Setup event listeners para el checklist widget
 */
const setupChecklistEventListeners = (taskId, container) => {
    // Botón agregar ítem
    container.querySelector('.add-checklist-item-btn')?.addEventListener('click', () => {
        showAddItemModal(taskId);
    });

    // Botón agregar múltiples (quick add)
    container.querySelector('.quick-add-btn')?.addEventListener('click', () => {
        showQuickAddModal(taskId);
    });

    // Toggle checkboxes
    container.querySelectorAll('.checklist-toggle').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const itemId = parseInt(e.currentTarget.dataset.checklistId);
            await toggleChecklistItem(itemId, taskId);
        });
    });

    // Botones editar
    container.querySelectorAll('.edit-checklist-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const itemId = parseInt(e.currentTarget.dataset.checklistId);
            await showEditItemModal(itemId, taskId);
        });
    });

    // Botones eliminar
    container.querySelectorAll('.delete-checklist-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const itemId = parseInt(e.currentTarget.dataset.checklistId);
            await deleteChecklistItem(itemId, taskId);
        });
    });

    // Botón completar todos
    container.querySelector('.complete-all-btn')?.addEventListener('click', async () => {
        await completeAllItems(taskId);
    });

    // Botón descompletar todos
    container.querySelector('.uncomplete-all-btn')?.addEventListener('click', async () => {
        await uncompleteAllItems(taskId);
    });

    // Botón eliminar completados
    container.querySelector('.delete-completed-btn')?.addEventListener('click', async () => {
        await deleteCompletedItems(taskId);
    });

    // Botón colapsar/expandir
    container.querySelector('.checklist-collapse-btn')?.addEventListener('click', (e) => {
        toggleChecklistCollapse(e.currentTarget, container);
    });

    // Drag and drop (preparado para futuro)
    setupDragAndDrop(container);
};

/**
 * Mostrar modal para agregar ítem
 */
const showAddItemModal = (taskId) => {
    const modalContent = UI.createModalOverlay(
        'Nuevo Ítem de Checklist',
        renderChecklistForm(null, 'checklist-item-form'),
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
                form="checklist-item-form"
                class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                id="checklist-submit-btn"
            >
                Agregar Ítem
            </button>
        `
    );

    UI.showModal(modalContent);
    setupChecklistFormHandler(taskId, null);
};

/**
 * Mostrar modal para editar ítem
 */
const showEditItemModal = async (itemId, taskId) => {
    try {
        const item = await ChecklistService.getChecklistItemById(itemId);

        const modalContent = UI.createModalOverlay(
            'Editar Ítem de Checklist',
            renderChecklistForm(item, 'checklist-item-form'),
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
                    form="checklist-item-form"
                    class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    id="checklist-submit-btn"
                >
                    Guardar Cambios
                </button>
            `
        );

        UI.showModal(modalContent);
        setupChecklistFormHandler(taskId, item);

    } catch (error) {
        console.error('Error al cargar ítem:', error);
        showToast('Error al cargar ítem', 'error');
    }
};

/**
 * Mostrar modal de quick add (múltiples ítems)
 */
const showQuickAddModal = (taskId) => {
    const modalContent = UI.createModalOverlay(
        'Agregar Múltiples Ítems',
        renderQuickAddForm('quick-add-checklist-form'),
        '' // Sin botones adicionales, el formulario tiene sus propios botones
    );

    UI.showModal(modalContent);
    setupQuickAddHandler(taskId);
};

/**
 * Setup handler del formulario de ítem individual
 */
const setupChecklistFormHandler = (taskId, item = null) => {
    const form = document.getElementById('checklist-item-form');
    const submitBtn = document.getElementById('checklist-submit-btn');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const content = formData.get('content')?.trim();

        if (!content) {
            showToast('El contenido es requerido', 'error');
            return;
        }

        UI.disableButton(submitBtn, 'Guardando...');

        try {
            if (item) {
                // Actualizar ítem existente
                await ChecklistService.updateChecklistItem(item.id, { content });
                showToast('Ítem actualizado exitosamente', 'success');
            } else {
                // Crear nuevo ítem
                await ChecklistService.createChecklistItem({
                    task_id: taskId,
                    content
                });
                showToast('Ítem agregado exitosamente', 'success');
            }

            UI.closeModal();
            await refreshChecklist(taskId);

        } catch (error) {
            console.error('Error al guardar ítem:', error);
            showToast('Error al guardar ítem', 'error');
            UI.enableButton(submitBtn);
        }
    });

    // Cancel button
    document.getElementById('checklist-item-form-cancel')?.addEventListener('click', () => {
        UI.closeModal();
    });
};

/**
 * Setup handler para quick add (múltiples ítems)
 */
const setupQuickAddHandler = (taskId) => {
    const addBtn = document.getElementById('quick-add-checklist-form-add');
    const cancelBtn = document.getElementById('quick-add-checklist-form-cancel');
    const textarea = document.getElementById('quick-add-checklist-form-input');

    addBtn?.addEventListener('click', async () => {
        const text = textarea?.value?.trim();

        if (!text) {
            showToast('Escribe al menos un ítem', 'error');
            return;
        }

        // Separar por líneas y limpiar
        const lines = text.split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0)
            .map(line => line.replace(/^[•\-\*]\s*/, '')); // Remover bullets

        if (lines.length === 0) {
            showToast('No hay ítems válidos', 'error');
            return;
        }

        UI.disableButton(addBtn, 'Agregando...');

        try {
            await ChecklistService.createMultipleChecklistItems(taskId, lines);
            showToast(`${lines.length} ítem(s) agregado(s) exitosamente`, 'success');
            UI.closeModal();
            await refreshChecklist(taskId);

        } catch (error) {
            console.error('Error al agregar ítems:', error);
            showToast('Error al agregar ítems', 'error');
            UI.enableButton(addBtn);
        }
    });

    cancelBtn?.addEventListener('click', () => {
        UI.closeModal();
    });
};

/**
 * Toggle estado de completado de un ítem
 */
const toggleChecklistItem = async (itemId, taskId) => {
    try {
        await ChecklistService.toggleChecklistItem(itemId);
        await refreshChecklist(taskId);
    } catch (error) {
        console.error('Error al cambiar estado:', error);
        showToast('Error al cambiar estado', 'error');
    }
};

/**
 * Eliminar ítem de checklist
 */
const deleteChecklistItem = async (itemId, taskId) => {
    const confirmed = confirm('¿Estás seguro de que quieres eliminar este ítem?');
    if (!confirmed) return;

    try {
        await ChecklistService.deleteChecklistItem(itemId);
        showToast('Ítem eliminado exitosamente', 'success');
        await refreshChecklist(taskId);
    } catch (error) {
        console.error('Error al eliminar ítem:', error);
        showToast('Error al eliminar ítem', 'error');
    }
};

/**
 * Completar todos los ítems
 */
const completeAllItems = async (taskId) => {
    try {
        await ChecklistService.completeAllChecklistItems(taskId);
        showToast('Todos los ítems marcados como completados', 'success');
        await refreshChecklist(taskId);
    } catch (error) {
        console.error('Error al completar todos:', error);
        showToast('Error al completar todos los ítems', 'error');
    }
};

/**
 * Descompletar todos los ítems
 */
const uncompleteAllItems = async (taskId) => {
    try {
        await ChecklistService.uncompleteAllChecklistItems(taskId);
        showToast('Todos los ítems marcados como no completados', 'success');
        await refreshChecklist(taskId);
    } catch (error) {
        console.error('Error al descompletar todos:', error);
        showToast('Error al descompletar todos los ítems', 'error');
    }
};

/**
 * Eliminar ítems completados
 */
const deleteCompletedItems = async (taskId) => {
    const confirmed = confirm('¿Estás seguro de que quieres eliminar todos los ítems completados?');
    if (!confirmed) return;

    try {
        await ChecklistService.deleteCompletedChecklistItems(taskId);
        showToast('Ítems completados eliminados', 'success');
        await refreshChecklist(taskId);
    } catch (error) {
        console.error('Error al eliminar completados:', error);
        showToast('Error al eliminar ítems completados', 'error');
    }
};

/**
 * Toggle colapsar/expandir checklist
 */
const toggleChecklistCollapse = (button, container) => {
    const content = container.querySelector('.checklist-content');
    const icon = button.querySelector('svg');
    const isCollapsed = button.dataset.collapsed === 'true';

    if (isCollapsed) {
        // Expandir
        content.style.display = 'block';
        icon.style.transform = 'rotate(0deg)';
        button.dataset.collapsed = 'false';
    } else {
        // Colapsar
        content.style.display = 'none';
        icon.style.transform = 'rotate(-90deg)';
        button.dataset.collapsed = 'true';
    }
};

/**
 * Refrescar checklist después de cambios
 */
const refreshChecklist = async (taskId) => {
    const container = document.querySelector(`[data-task-id="${taskId}"]`);
    if (container) {
        await renderTaskChecklist(taskId, container);
    }
};

/**
 * Setup drag and drop para reordenar (preparado para futuro)
 */
const setupDragAndDrop = (container) => {
    const items = container.querySelectorAll('.checklist-item[draggable="true"]');

    items.forEach(item => {
        item.addEventListener('dragstart', (e) => {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/html', e.target.innerHTML);
            e.target.classList.add('opacity-50');
        });

        item.addEventListener('dragend', (e) => {
            e.target.classList.remove('opacity-50');
        });

        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        });

        item.addEventListener('drop', async (e) => {
            e.preventDefault();
            // Implementar lógica de reordenamiento
            // Por ahora solo preparando la estructura
        });
    });
};

/**
 * Obtener progreso del checklist
 */
export const getChecklistProgressForTask = async (taskId) => {
    try {
        return await ChecklistService.getChecklistProgress(taskId);
    } catch (error) {
        console.error('Error al obtener progreso:', error);
        return { total: 0, completed: 0, percentage: 0 };
    }
};

// Exponer funciones globalmente
window.renderTaskChecklist = renderTaskChecklist;
window.getChecklistProgressForTask = getChecklistProgressForTask;

console.log('✅ Módulo checklistView.js cargado');
