// src/js/views/commentsView.js

/**
 * Vista de Comentarios
 * Maneja la lógica de comentarios en proyectos y tareas
 */

import * as CommentsService from '../services/comments.js';
import {
    renderCommentsSection,
    renderCommentForm,
    buildCommentTree
} from '../components/commentComponent.js';
import * as UI from '../ui.js';
import { showToast } from '../utils/helpers.js';

/**
 * Renderizar sección de comentarios
 * @param {Object} context - Contexto (projectId o taskId)
 * @param {HTMLElement} container - Contenedor donde renderizar
 * @param {string} currentUserId - ID del usuario actual
 */
export const renderComments = async (context, container, currentUserId) => {
    if (!container) return;

    try {
        // Mostrar loading
        container.innerHTML = '<div class="text-center py-8"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div></div>';

        // Obtener comentarios
        let comments = [];
        if (context.projectId) {
            comments = await CommentsService.getProjectComments(context.projectId, true);
        } else if (context.taskId) {
            comments = await CommentsService.getTaskComments(context.taskId, true);
        }

        // Construir estructura de árbol (hilos)
        const threadedComments = buildCommentTree(comments);

        // Renderizar sección completa
        const html = renderCommentsSection(threadedComments, context, {
            currentUserId,
            editable: true,
            sortOrder: 'desc',
            showCount: true
        });

        container.innerHTML = html;

        // Setup event listeners
        setupCommentsEventListeners(context, currentUserId);

    } catch (error) {
        console.error('Error al renderizar comentarios:', error);
        container.innerHTML = '<p class="text-center text-gray-500 py-8">Error al cargar comentarios</p>';
    }
};

/**
 * Setup event listeners para los comentarios
 */
const setupCommentsEventListeners = (context, currentUserId) => {
    // Formulario de nuevo comentario
    const newCommentForm = document.getElementById('new-comment-form');
    if (newCommentForm) {
        setupCommentFormHandler(newCommentForm, context, null, currentUserId);
    }

    // Botones de responder
    document.querySelectorAll('.reply-comment-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const commentId = parseInt(e.currentTarget.dataset.commentId);
            showReplyForm(commentId, context, currentUserId);
        });
    });

    // Botones de editar
    document.querySelectorAll('.edit-comment-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const commentId = parseInt(e.currentTarget.dataset.commentId);
            await showEditCommentModal(commentId, context, currentUserId);
        });
    });

    // Botones de eliminar
    document.querySelectorAll('.delete-comment-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const commentId = parseInt(e.currentTarget.dataset.commentId);
            await deleteComment(commentId, context, currentUserId);
        });
    });

    // Botón colapsar/expandir
    document.querySelector('.comments-collapse-btn')?.addEventListener('click', (e) => {
        toggleCommentsCollapse(e.currentTarget);
    });
};

/**
 * Setup handler para formulario de comentario
 */
const setupCommentFormHandler = (form, context, parentCommentId, currentUserId) => {
    if (!form) return;

    const formId = form.id;
    const textarea = form.querySelector('textarea');
    const submitBtn = form.querySelector('button[type="submit"]');

    // Prevenir múltiples listeners
    const newForm = form.cloneNode(true);
    form.parentNode.replaceChild(newForm, form);

    newForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const content = newForm.querySelector('textarea').value.trim();

        if (!content) {
            showToast('El comentario no puede estar vacío', 'error');
            return;
        }

        const btn = newForm.querySelector('button[type="submit"]');
        UI.disableButton(btn, 'Enviando...');

        try {
            if (context.projectId) {
                await CommentsService.createProjectComment(
                    context.projectId,
                    content,
                    parentCommentId
                );
            } else if (context.taskId) {
                await CommentsService.createTaskComment(
                    context.taskId,
                    content,
                    parentCommentId
                );
            }

            showToast('Comentario publicado exitosamente', 'success');

            // Limpiar formulario
            newForm.querySelector('textarea').value = '';

            // Si es un formulario de respuesta, ocultarlo
            if (parentCommentId) {
                const replyContainer = document.getElementById(`reply-form-${parentCommentId}`);
                if (replyContainer) {
                    replyContainer.style.display = 'none';
                    replyContainer.innerHTML = '';
                }
            }

            // Recargar comentarios
            await refreshComments(context, currentUserId);

        } catch (error) {
            console.error('Error al crear comentario:', error);
            showToast('Error al publicar comentario', 'error');
            UI.enableButton(btn);
        }
    });

    // Botón cancelar (si existe)
    newForm.querySelector('.comment-form-cancel')?.addEventListener('click', () => {
        if (parentCommentId) {
            const replyContainer = document.getElementById(`reply-form-${parentCommentId}`);
            if (replyContainer) {
                replyContainer.style.display = 'none';
                replyContainer.innerHTML = '';
            }
        }
    });
};

/**
 * Mostrar formulario de respuesta inline
 */
const showReplyForm = (parentCommentId, context, currentUserId) => {
    const replyContainer = document.getElementById(`reply-form-${parentCommentId}`);
    if (!replyContainer) return;

    // Si ya está visible, ocultarlo
    if (replyContainer.style.display === 'block') {
        replyContainer.style.display = 'none';
        replyContainer.innerHTML = '';
        return;
    }

    // Renderizar formulario de respuesta
    const formHtml = renderCommentForm(null, `reply-form-${parentCommentId}`, {
        isReply: true,
        parentId: parentCommentId,
        placeholder: 'Escribe tu respuesta...',
        submitText: 'Responder',
        showCancel: true,
        compact: true
    });

    replyContainer.innerHTML = formHtml;
    replyContainer.style.display = 'block';

    // Setup handler para el formulario de respuesta
    const replyForm = document.getElementById(`reply-form-${parentCommentId}`);
    if (replyForm) {
        setupCommentFormHandler(replyForm, context, parentCommentId, currentUserId);
    }

    // Focus en textarea
    const textarea = replyForm.querySelector('textarea');
    if (textarea) {
        textarea.focus();
    }
};

/**
 * Mostrar modal para editar comentario
 */
const showEditCommentModal = async (commentId, context, currentUserId) => {
    try {
        const comment = await CommentsService.getCommentById(commentId);

        const modalContent = UI.createModalOverlay(
            'Editar Comentario',
            renderCommentForm(comment, 'edit-comment-form', {
                isReply: false,
                placeholder: 'Escribe tu comentario...',
                submitText: 'Guardar Cambios',
                showCancel: true,
                compact: false
            }),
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
                    form="edit-comment-form"
                    class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    id="edit-comment-submit-btn"
                >
                    Guardar Cambios
                </button>
            `
        );

        UI.showModal(modalContent);

        // Setup handler para edición
        const form = document.getElementById('edit-comment-form');
        const submitBtn = document.getElementById('edit-comment-submit-btn');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const content = form.querySelector('textarea').value.trim();

            if (!content) {
                showToast('El comentario no puede estar vacío', 'error');
                return;
            }

            UI.disableButton(submitBtn, 'Guardando...');

            try {
                await CommentsService.updateComment(commentId, content);
                showToast('Comentario actualizado exitosamente', 'success');
                UI.closeModal();
                await refreshComments(context, currentUserId);

            } catch (error) {
                console.error('Error al actualizar comentario:', error);
                showToast('Error al actualizar comentario', 'error');
                UI.enableButton(submitBtn);
            }
        });

    } catch (error) {
        console.error('Error al cargar comentario:', error);
        showToast('Error al cargar comentario', 'error');
    }
};

/**
 * Eliminar comentario
 */
const deleteComment = async (commentId, context, currentUserId) => {
    const confirmed = confirm('¿Estás seguro de que quieres eliminar este comentario? Esta acción no se puede deshacer.');
    if (!confirmed) return;

    try {
        await CommentsService.deleteComment(commentId);
        showToast('Comentario eliminado exitosamente', 'success');
        await refreshComments(context, currentUserId);

    } catch (error) {
        console.error('Error al eliminar comentario:', error);
        showToast('Error al eliminar comentario', 'error');
    }
};

/**
 * Toggle colapsar/expandir sección de comentarios
 */
const toggleCommentsCollapse = (button) => {
    const content = document.querySelector('.comments-content');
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
 * Refrescar comentarios después de cambios
 */
const refreshComments = async (context, currentUserId) => {
    const container = document.querySelector('.comments-section');
    if (container) {
        await renderComments(context, container, currentUserId);
    }
};

/**
 * Obtener conteo de comentarios
 */
export const getCommentCount = async (context) => {
    try {
        if (context.projectId) {
            return await CommentsService.countProjectComments(context.projectId);
        } else if (context.taskId) {
            return await CommentsService.countTaskComments(context.taskId);
        }
        return 0;
    } catch (error) {
        console.error('Error al obtener conteo de comentarios:', error);
        return 0;
    }
};

/**
 * Renderizar comentarios en modal (para vista rápida)
 */
export const showCommentsModal = async (context, currentUserId) => {
    const title = context.projectId ? 'Comentarios del Proyecto' : 'Comentarios de la Tarea';

    const modalContent = UI.createModalOverlay(
        title,
        '<div id="comments-modal-container" class="min-h-[400px]"></div>',
        `
            <button
                type="button"
                class="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                onclick="window.closeModalHandler()"
            >
                Cerrar
            </button>
        `
    );

    UI.showModal(modalContent);

    // Renderizar comentarios en el modal
    const container = document.getElementById('comments-modal-container');
    await renderComments(context, container, currentUserId);
};

// Exponer funciones globalmente
window.renderComments = renderComments;
window.getCommentCount = getCommentCount;
window.showCommentsModal = showCommentsModal;

console.log('✅ Módulo commentsView.js cargado');
