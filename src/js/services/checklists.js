// src/js/services/checklists.js

/**
 * Servicio para gestionar ítems de checklist
 * Permite CRUD de checklist items (sub-tareas) dentro de tareas
 */

import supabase from './supabaseClient.js';

/**
 * Obtener todos los ítems de checklist de una tarea
 * @param {number} taskId - ID de la tarea
 * @returns {Promise<Array>} Array de checklist items ordenados por posición
 */
export const getChecklistItems = async (taskId) => {
    try {
        const { data, error } = await supabase
            .from('checklist_items')
            .select('*')
            .eq('task_id', taskId)
            .order('position', { ascending: true });

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error('Error al obtener ítems de checklist:', error);
        throw error;
    }
};

/**
 * Obtener un ítem de checklist por ID
 * @param {number} itemId - ID del ítem
 * @returns {Promise<Object>} Ítem encontrado
 */
export const getChecklistItemById = async (itemId) => {
    try {
        const { data, error } = await supabase
            .from('checklist_items')
            .select('*')
            .eq('id', itemId)
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al obtener ítem de checklist:', error);
        throw error;
    }
};

/**
 * Crear un nuevo ítem de checklist
 * @param {Object} itemData - Datos del ítem
 * @param {number} itemData.task_id - ID de la tarea (requerido)
 * @param {string} itemData.content - Contenido del ítem (requerido)
 * @param {number} itemData.position - Posición (opcional, se calcula automáticamente)
 * @param {boolean} itemData.is_completed - Estado de completado (default: false)
 * @returns {Promise<Object>} Ítem creado
 */
export const createChecklistItem = async (itemData) => {
    try {
        // Si no se proporciona posición, obtener la siguiente disponible
        let position = itemData.position;

        if (position === undefined || position === null) {
            const existingItems = await getChecklistItems(itemData.task_id);
            position = existingItems.length;
        }

        const newItem = {
            task_id: itemData.task_id,
            content: itemData.content,
            position: position,
            is_completed: itemData.is_completed || false
        };

        const { data, error } = await supabase
            .from('checklist_items')
            .insert([newItem])
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al crear ítem de checklist:', error);
        throw error;
    }
};

/**
 * Actualizar un ítem de checklist
 * @param {number} itemId - ID del ítem
 * @param {Object} updates - Campos a actualizar
 * @returns {Promise<Object>} Ítem actualizado
 */
export const updateChecklistItem = async (itemId, updates) => {
    try {
        const { data, error } = await supabase
            .from('checklist_items')
            .update(updates)
            .eq('id', itemId)
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al actualizar ítem de checklist:', error);
        throw error;
    }
};

/**
 * Eliminar un ítem de checklist
 * @param {number} itemId - ID del ítem
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export const deleteChecklistItem = async (itemId) => {
    try {
        // Obtener el ítem para saber su task_id y position
        const item = await getChecklistItemById(itemId);

        const { error } = await supabase
            .from('checklist_items')
            .delete()
            .eq('id', itemId);

        if (error) throw error;

        // Reordenar los ítems restantes
        await reorderChecklistItems(item.task_id);

        return true;
    } catch (error) {
        console.error('Error al eliminar ítem de checklist:', error);
        throw error;
    }
};

/**
 * Alternar el estado de completado de un ítem
 * @param {number} itemId - ID del ítem
 * @returns {Promise<Object>} Ítem actualizado
 */
export const toggleChecklistItem = async (itemId) => {
    try {
        const item = await getChecklistItemById(itemId);

        const { data, error } = await supabase
            .from('checklist_items')
            .update({ is_completed: !item.is_completed })
            .eq('id', itemId)
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al alternar ítem de checklist:', error);
        throw error;
    }
};

/**
 * Marcar un ítem como completado
 * @param {number} itemId - ID del ítem
 * @returns {Promise<Object>} Ítem actualizado
 */
export const completeChecklistItem = async (itemId) => {
    try {
        const { data, error } = await supabase
            .from('checklist_items')
            .update({ is_completed: true })
            .eq('id', itemId)
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al completar ítem de checklist:', error);
        throw error;
    }
};

/**
 * Marcar un ítem como no completado
 * @param {number} itemId - ID del ítem
 * @returns {Promise<Object>} Ítem actualizado
 */
export const uncompleteChecklistItem = async (itemId) => {
    try {
        const { data, error } = await supabase
            .from('checklist_items')
            .update({ is_completed: false })
            .eq('id', itemId)
            .select()
            .single();

        if (error) throw error;

        return data;
    } catch (error) {
        console.error('Error al descompletar ítem de checklist:', error);
        throw error;
    }
};

// ============================================
// BULK OPERATIONS
// ============================================

/**
 * Crear múltiples ítems de checklist a la vez
 * @param {number} taskId - ID de la tarea
 * @param {Array<string>} contents - Array de contenidos
 * @returns {Promise<Array>} Array de ítems creados
 */
export const createMultipleChecklistItems = async (taskId, contents) => {
    try {
        const existingItems = await getChecklistItems(taskId);
        let startPosition = existingItems.length;

        const newItems = contents.map((content, index) => ({
            task_id: taskId,
            content: content,
            position: startPosition + index,
            is_completed: false
        }));

        const { data, error } = await supabase
            .from('checklist_items')
            .insert(newItems)
            .select();

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error('Error al crear múltiples ítems de checklist:', error);
        throw error;
    }
};

/**
 * Completar todos los ítems de una tarea
 * @param {number} taskId - ID de la tarea
 * @returns {Promise<boolean>} true si se completaron todos
 */
export const completeAllChecklistItems = async (taskId) => {
    try {
        const { error } = await supabase
            .from('checklist_items')
            .update({ is_completed: true })
            .eq('task_id', taskId)
            .eq('is_completed', false);

        if (error) throw error;

        return true;
    } catch (error) {
        console.error('Error al completar todos los ítems:', error);
        throw error;
    }
};

/**
 * Descompletar todos los ítems de una tarea
 * @param {number} taskId - ID de la tarea
 * @returns {Promise<boolean>} true si se descompletaron todos
 */
export const uncompleteAllChecklistItems = async (taskId) => {
    try {
        const { error } = await supabase
            .from('checklist_items')
            .update({ is_completed: false })
            .eq('task_id', taskId)
            .eq('is_completed', true);

        if (error) throw error;

        return true;
    } catch (error) {
        console.error('Error al descompletar todos los ítems:', error);
        throw error;
    }
};

/**
 * Eliminar todos los ítems completados de una tarea
 * @param {number} taskId - ID de la tarea
 * @returns {Promise<boolean>} true si se eliminaron
 */
export const deleteCompletedChecklistItems = async (taskId) => {
    try {
        const { error } = await supabase
            .from('checklist_items')
            .delete()
            .eq('task_id', taskId)
            .eq('is_completed', true);

        if (error) throw error;

        // Reordenar los ítems restantes
        await reorderChecklistItems(taskId);

        return true;
    } catch (error) {
        console.error('Error al eliminar ítems completados:', error);
        throw error;
    }
};

// ============================================
// ORDERING & POSITIONING
// ============================================

/**
 * Reordenar automáticamente los ítems de una tarea
 * Normaliza las posiciones para que sean consecutivas (0, 1, 2, ...)
 * @param {number} taskId - ID de la tarea
 * @returns {Promise<boolean>} true si se reordenó correctamente
 */
export const reorderChecklistItems = async (taskId) => {
    try {
        const items = await getChecklistItems(taskId);

        // Actualizar posiciones consecutivas
        const updates = items.map((item, index) =>
            updateChecklistItem(item.id, { position: index })
        );

        await Promise.all(updates);

        return true;
    } catch (error) {
        console.error('Error al reordenar ítems de checklist:', error);
        throw error;
    }
};

/**
 * Mover un ítem a una nueva posición
 * @param {number} itemId - ID del ítem a mover
 * @param {number} newPosition - Nueva posición
 * @returns {Promise<boolean>} true si se movió correctamente
 */
export const moveChecklistItem = async (itemId, newPosition) => {
    try {
        const item = await getChecklistItemById(itemId);
        const allItems = await getChecklistItems(item.task_id);

        const oldPosition = item.position;

        if (oldPosition === newPosition) {
            return true; // No hay cambio
        }

        // Reordenar todos los ítems
        const updates = allItems.map(async (currentItem) => {
            if (currentItem.id === itemId) {
                // El ítem que se está moviendo
                return updateChecklistItem(itemId, { position: newPosition });
            } else if (oldPosition < newPosition) {
                // Moviendo hacia abajo: los ítems entre old y new se mueven hacia arriba
                if (currentItem.position > oldPosition && currentItem.position <= newPosition) {
                    return updateChecklistItem(currentItem.id, { position: currentItem.position - 1 });
                }
            } else {
                // Moviendo hacia arriba: los ítems entre new y old se mueven hacia abajo
                if (currentItem.position >= newPosition && currentItem.position < oldPosition) {
                    return updateChecklistItem(currentItem.id, { position: currentItem.position + 1 });
                }
            }
        });

        await Promise.all(updates.filter(Boolean));

        return true;
    } catch (error) {
        console.error('Error al mover ítem de checklist:', error);
        throw error;
    }
};

/**
 * Actualizar el orden de múltiples ítems
 * @param {Array<{id: number, position: number}>} itemsOrder - Array con id y nueva posición
 * @returns {Promise<boolean>} true si se actualizó correctamente
 */
export const updateChecklistOrder = async (itemsOrder) => {
    try {
        const updates = itemsOrder.map(item =>
            updateChecklistItem(item.id, { position: item.position })
        );

        await Promise.all(updates);

        return true;
    } catch (error) {
        console.error('Error al actualizar orden de checklist:', error);
        throw error;
    }
};

// ============================================
// STATISTICS & PROGRESS
// ============================================

/**
 * Obtener el progreso del checklist de una tarea
 * @param {number} taskId - ID de la tarea
 * @returns {Promise<Object>} Estadísticas de progreso
 */
export const getChecklistProgress = async (taskId) => {
    try {
        const items = await getChecklistItems(taskId);

        const total = items.length;
        const completed = items.filter(item => item.is_completed).length;
        const remaining = total - completed;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

        return {
            total,
            completed,
            remaining,
            percentage,
            is_complete: total > 0 && completed === total
        };
    } catch (error) {
        console.error('Error al obtener progreso del checklist:', error);
        throw error;
    }
};

/**
 * Verificar si el checklist está completo
 * @param {number} taskId - ID de la tarea
 * @returns {Promise<boolean>} true si todos los ítems están completados
 */
export const isChecklistComplete = async (taskId) => {
    try {
        const items = await getChecklistItems(taskId);

        if (items.length === 0) {
            return false;
        }

        return items.every(item => item.is_completed);
    } catch (error) {
        console.error('Error al verificar si checklist está completo:', error);
        throw error;
    }
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Copiar checklist de una tarea a otra
 * @param {number} sourceTaskId - ID de la tarea origen
 * @param {number} targetTaskId - ID de la tarea destino
 * @returns {Promise<Array>} Ítems creados en la tarea destino
 */
export const copyChecklistToTask = async (sourceTaskId, targetTaskId) => {
    try {
        const sourceItems = await getChecklistItems(sourceTaskId);

        const newItems = sourceItems.map(item => ({
            task_id: targetTaskId,
            content: item.content,
            position: item.position,
            is_completed: false
        }));

        const { data, error } = await supabase
            .from('checklist_items')
            .insert(newItems)
            .select();

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error('Error al copiar checklist a otra tarea:', error);
        throw error;
    }
};

/**
 * Obtener ítems completados recientemente
 * @param {number} taskId - ID de la tarea
 * @param {number} hours - Horas hacia atrás (default: 24)
 * @returns {Promise<Array>} Ítems completados recientemente
 */
export const getRecentlyCompletedItems = async (taskId, hours = 24) => {
    try {
        const cutoffTime = new Date();
        cutoffTime.setHours(cutoffTime.getHours() - hours);

        const { data, error } = await supabase
            .from('checklist_items')
            .select('*')
            .eq('task_id', taskId)
            .eq('is_completed', true)
            .gte('completed_at', cutoffTime.toISOString())
            .order('completed_at', { ascending: false });

        if (error) throw error;

        return data || [];
    } catch (error) {
        console.error('Error al obtener ítems completados recientemente:', error);
        throw error;
    }
};
