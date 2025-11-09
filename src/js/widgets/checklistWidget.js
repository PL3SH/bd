// src/js/widgets/checklistWidget.js
import * as ChecklistService from '../services/checklists.js';
import { showToast } from '../utils/helpers.js';

/**
 * Renderizar widget de checklist para una tarea
 */
export const renderChecklistWidget = async (taskId, container) => {
    if (!container) return;

    const items = await ChecklistService.getChecklistItems(taskId);
    const completed = items.filter(item => item.is_completed).length;
    const total = items.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    container.innerHTML = `
        <div class="checklist-widget bg-white border-2 border-gray-200 p-4" style="border-radius: 0;">
            <!-- Header -->
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                    <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
                    </svg>
                    <h3 class="text-lg font-bold uppercase tracking-wider">Checklist</h3>
                    <span class="text-sm font-bold text-gray-600">${completed}/${total}</span>
                </div>
            </div>

            <!-- Progress Bar -->
            <div class="mb-4">
                <div class="h-2 bg-gray-200 overflow-hidden" style="border-radius: 0;">
                    <div class="h-full transition-all duration-300 ${percentage === 100 ? 'bg-green-500' : 'bg-blue-600'}"
                         style="width: ${percentage}%"></div>
                </div>
                <p class="text-xs text-gray-600 mt-1">${percentage}% completado</p>
            </div>

            <!-- Add New Item Form -->
            <div class="mb-4">
                <div class="flex gap-2">
                    <input
                        type="text"
                        id="new-checklist-item-${taskId}"
                        placeholder="Agregar nuevo item..."
                        class="flex-1 px-3 py-2 border-2 border-gray-300 focus:border-blue-500 focus:outline-none text-sm"
                        style="border-radius: 0;"
                    >
                    <button
                        onclick="window.addChecklistItem(${taskId})"
                        class="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 font-bold text-sm uppercase tracking-wider"
                        style="border-radius: 0;"
                    >
                        Agregar
                    </button>
                </div>
            </div>

            <!-- Items List -->
            <div id="checklist-items-${taskId}" class="space-y-2">
                ${items.length === 0 ? `
                    <p class="text-gray-400 text-sm text-center py-4">No hay items en el checklist</p>
                ` : items.map(item => renderChecklistItem(item, taskId)).join('')}
            </div>
        </div>
    `;

    setupChecklistListeners(taskId);
};

/**
 * Renderizar un item individual
 */
const renderChecklistItem = (item, taskId) => {
    return `
        <div class="checklist-item flex items-start gap-3 p-3 bg-gray-50 hover:bg-gray-100 border-2 border-gray-200 group"
             data-item-id="${item.id}" style="border-radius: 0;">
            <!-- Checkbox -->
            <input
                type="checkbox"
                ${item.is_completed ? 'checked' : ''}
                onchange="window.toggleChecklistItem(${item.id}, ${taskId})"
                class="mt-1 w-5 h-5 cursor-pointer"
                style="border-radius: 0;"
            >

            <!-- Content -->
            <div class="flex-1">
                <p class="text-sm font-medium ${item.is_completed ? 'line-through text-gray-400' : 'text-gray-900'}">
                    ${escapeHtml(item.content)}
                </p>
            </div>

            <!-- Actions -->
            <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                    onclick="window.editChecklistItem(${item.id}, ${taskId})"
                    class="p-1 text-gray-400 hover:text-blue-600"
                    title="Editar"
                >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                </button>
                <button
                    onclick="window.deleteChecklistItem(${item.id}, ${taskId})"
                    class="p-1 text-gray-400 hover:text-red-600"
                    title="Eliminar"
                >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
            </div>
        </div>
    `;
};

/**
 * Setup event listeners
 */
const setupChecklistListeners = (taskId) => {
    const input = document.getElementById(`new-checklist-item-${taskId}`);
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                window.addChecklistItem(taskId);
            }
        });
    }
};

/**
 * Agregar nuevo item
 */
window.addChecklistItem = async (taskId) => {
    const input = document.getElementById(`new-checklist-item-${taskId}`);
    const content = input.value.trim();

    if (!content) {
        showToast('Escribe algo para agregar', 'warning');
        return;
    }

    try {
        const items = await ChecklistService.getChecklistItems(taskId);
        const position = items.length + 1;

        const result = await ChecklistService.createChecklistItem({
            task_id: taskId,
            content: content,
            position: position
        });

        if (result) {
            input.value = '';
            const container = document.querySelector(`[data-task-id="${taskId}"] .task-checklist-container`);
            if (container) {
                await renderChecklistWidget(taskId, container);
            }
            showToast('Item agregado', 'success');
        }
    } catch (error) {
        console.error('Error al agregar item:', error);
        showToast('Error al agregar item', 'error');
    }
};

/**
 * Toggle item completado
 */
window.toggleChecklistItem = async (itemId, taskId) => {
    try {
        const item = await ChecklistService.getChecklistItemById(itemId);
        const result = await ChecklistService.updateChecklistItem(itemId, {
            is_completed: !item.is_completed
        });

        if (result) {
            const container = document.querySelector(`[data-task-id="${taskId}"] .task-checklist-container`);
            if (container) {
                await renderChecklistWidget(taskId, container);
            }
        }
    } catch (error) {
        console.error('Error al actualizar item:', error);
        showToast('Error al actualizar item', 'error');
    }
};

/**
 * Editar item
 */
window.editChecklistItem = async (itemId, taskId) => {
    const item = await ChecklistService.getChecklistItemById(itemId);
    const newContent = prompt('Editar item:', item.content);

    if (newContent && newContent.trim() !== item.content) {
        try {
            const result = await ChecklistService.updateChecklistItem(itemId, {
                content: newContent.trim()
            });

            if (result) {
                const container = document.querySelector(`[data-task-id="${taskId}"] .task-checklist-container`);
                if (container) {
                    await renderChecklistWidget(taskId, container);
                }
                showToast('Item actualizado', 'success');
            }
        } catch (error) {
            console.error('Error al editar item:', error);
            showToast('Error al editar item', 'error');
        }
    }
};

/**
 * Eliminar item
 */
window.deleteChecklistItem = async (itemId, taskId) => {
    if (!confirm('¿Eliminar este item?')) return;

    try {
        const result = await ChecklistService.deleteChecklistItem(itemId);

        if (result) {
            const container = document.querySelector(`[data-task-id="${taskId}"] .task-checklist-container`);
            if (container) {
                await renderChecklistWidget(taskId, container);
            }
            showToast('Item eliminado', 'success');
        }
    } catch (error) {
        console.error('Error al eliminar item:', error);
        showToast('Error al eliminar item', 'error');
    }
};

/**
 * Escape HTML
 */
const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
};
