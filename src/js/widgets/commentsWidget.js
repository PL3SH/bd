// src/js/widgets/commentsWidget.js
import * as CommentsService from '../services/comments.js';
import { showToast } from '../utils/helpers.js';
import supabase from '../services/supabaseClient.js';

/**
 * Renderizar widget de comentarios
 */
export const renderCommentsWidget = async (context, container) => {
    if (!container) return;

    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id;

    let comments = [];
    try {
        if (context.projectId) {
            comments = await CommentsService.getProjectComments(context.projectId, true);
        } else if (context.taskId) {
            comments = await CommentsService.getTaskComments(context.taskId, true);
        }
    } catch (error) {
        console.error('Error al cargar comentarios:', error);
    }

    const threaded = buildCommentTree(comments);

    container.innerHTML = `
        <div class="comments-widget bg-white border-2 border-gray-200 p-4" style="border-radius: 0;">
            <!-- Header -->
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                    <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                    </svg>
                    <h3 class="text-lg font-bold uppercase tracking-wider">Comentarios</h3>
                    <span class="text-sm font-bold text-gray-600">(${comments.length})</span>
                </div>
            </div>

            <!-- Add Comment Form -->
            <div class="mb-6">
                <textarea
                    id="new-comment-content-${context.projectId || context.taskId}"
                    placeholder="Escribe un comentario..."
                    rows="3"
                    class="w-full px-3 py-2 border-2 border-gray-300 focus:border-blue-500 focus:outline-none text-sm resize-none"
                    style="border-radius: 0;"
                ></textarea>
                <div class="flex justify-end mt-2">
                    <button
                        onclick="window.addComment(${context.projectId || 'null'}, ${context.taskId || 'null'})"
                        class="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 font-bold text-sm uppercase tracking-wider"
                        style="border-radius: 0;"
                    >
                        Comentar
                    </button>
                </div>
            </div>

            <!-- Comments List -->
            <div id="comments-list-${context.projectId || context.taskId}" class="space-y-4">
                ${comments.length === 0 ? `
                    <p class="text-gray-400 text-sm text-center py-8">No hay comentarios aún</p>
                ` : threaded.map(comment => renderComment(comment, userId, 0, context)).join('')}
            </div>
        </div>
    `;
};

/**
 * Renderizar comentario individual
 */
const renderComment = (comment, currentUserId, depth = 0, context) => {
    const isOwner = currentUserId === comment.user_id;
    const marginClass = depth > 0 ? 'ml-8' : '';
    const hasReplies = comment.replies && comment.replies.length > 0;

    return `
        <div class="${marginClass}" data-comment-id="${comment.id}">
            <div class="bg-gray-50 border-2 border-gray-200 p-4 group" style="border-radius: 0;">
                <!-- Header -->
                <div class="flex items-start justify-between mb-3">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 bg-blue-600 flex items-center justify-center text-white font-bold text-sm" style="border-radius: 50%;">
                            ${getInitials(comment.user_email || 'U')}
                        </div>
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="text-sm font-bold text-gray-900">
                                    ${escapeHtml(comment.user_email || 'Usuario')}
                                </span>
                                ${isOwner ? '<span class="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 font-bold">TÚ</span>' : ''}
                            </div>
                            <span class="text-xs text-gray-500">
                                ${formatRelativeTime(comment.created_at)}
                                ${comment.is_edited ? '(editado)' : ''}
                            </span>
                        </div>
                    </div>

                    ${isOwner ? `
                    <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            onclick="window.editComment(${comment.id}, ${context.projectId || 'null'}, ${context.taskId || 'null'})"
                            class="p-1 text-gray-400 hover:text-blue-600"
                            title="Editar"
                        >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                        </button>
                        <button
                            onclick="window.deleteComment(${comment.id}, ${context.projectId || 'null'}, ${context.taskId || 'null'})"
                            class="p-1 text-gray-400 hover:text-red-600"
                            title="Eliminar"
                        >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                        </button>
                    </div>
                    ` : ''}
                </div>

                <!-- Content -->
                <div class="text-sm text-gray-700 mb-3 whitespace-pre-wrap">
                    ${escapeHtml(comment.content)}
                </div>

                <!-- Reply Button -->
                ${depth < 3 ? `
                <button
                    onclick="window.toggleReplyForm(${comment.id})"
                    class="text-xs text-blue-600 hover:text-blue-700 font-bold uppercase tracking-wider"
                >
                    Responder
                </button>
                ` : ''}

                <!-- Reply Form (hidden by default) -->
                <div id="reply-form-${comment.id}" class="hidden mt-3">
                    <textarea
                        id="reply-content-${comment.id}"
                        placeholder="Escribe una respuesta..."
                        rows="2"
                        class="w-full px-3 py-2 border-2 border-gray-300 focus:border-blue-500 focus:outline-none text-sm resize-none"
                        style="border-radius: 0;"
                    ></textarea>
                    <div class="flex justify-end gap-2 mt-2">
                        <button
                            onclick="window.toggleReplyForm(${comment.id})"
                            class="px-3 py-1 bg-gray-200 text-gray-700 hover:bg-gray-300 text-xs font-bold uppercase"
                            style="border-radius: 0;"
                        >
                            Cancelar
                        </button>
                        <button
                            onclick="window.submitReply(${comment.id}, ${context.projectId || 'null'}, ${context.taskId || 'null'})"
                            class="px-3 py-1 bg-blue-600 text-white hover:bg-blue-700 text-xs font-bold uppercase"
                            style="border-radius: 0;"
                        >
                            Responder
                        </button>
                    </div>
                </div>
            </div>

            <!-- Replies -->
            ${hasReplies ? `
                <div class="mt-2 space-y-2">
                    ${comment.replies.map(reply => renderComment(reply, currentUserId, depth + 1, context)).join('')}
                </div>
            ` : ''}
        </div>
    `;
};

/**
 * Agregar nuevo comentario
 */
window.addComment = async (projectId, taskId) => {
    const textarea = document.getElementById(`new-comment-content-${projectId || taskId}`);
    const content = textarea.value.trim();

    if (!content) {
        showToast('Escribe algo para comentar', 'warning');
        return;
    }

    try {
        const commentData = {
            content: content,
            project_id: projectId,
            task_id: taskId
        };

        const result = projectId
            ? await CommentsService.createProjectComment(projectId, content)
            : await CommentsService.createTaskComment(taskId, content);

        if (result) {
            textarea.value = '';
            const container = projectId
                ? document.getElementById('project-comments-section')
                : document.querySelector(`[data-task-id="${taskId}"] .task-comments-container`);

            if (container) {
                await renderCommentsWidget({ projectId, taskId }, container);
            }
            showToast('Comentario agregado', 'success');
        }
    } catch (error) {
        console.error('Error al agregar comentario:', error);
        showToast('Error al agregar comentario', 'error');
    }
};

/**
 * Toggle reply form
 */
window.toggleReplyForm = (commentId) => {
    const form = document.getElementById(`reply-form-${commentId}`);
    if (form) {
        form.classList.toggle('hidden');
    }
};

/**
 * Submit reply
 */
window.submitReply = async (parentId, projectId, taskId) => {
    const textarea = document.getElementById(`reply-content-${parentId}`);
    const content = textarea.value.trim();

    if (!content) {
        showToast('Escribe algo para responder', 'warning');
        return;
    }

    try {
        const result = await CommentsService.createCommentReply(parentId, content, projectId, taskId);

        if (result) {
            textarea.value = '';
            window.toggleReplyForm(parentId);

            const container = projectId
                ? document.getElementById('project-comments-section')
                : document.querySelector(`[data-task-id="${taskId}"] .task-comments-container`);

            if (container) {
                await renderCommentsWidget({ projectId, taskId }, container);
            }
            showToast('Respuesta agregada', 'success');
        }
    } catch (error) {
        console.error('Error al responder:', error);
        showToast('Error al responder', 'error');
    }
};

/**
 * Editar comentario
 */
window.editComment = async (commentId, projectId, taskId) => {
    const comment = await CommentsService.getCommentById(commentId);
    const newContent = prompt('Editar comentario:', comment.content);

    if (newContent && newContent.trim() !== comment.content) {
        try {
            const result = await CommentsService.updateComment(commentId, {
                content: newContent.trim()
            });

            if (result) {
                const container = projectId
                    ? document.getElementById('project-comments-section')
                    : document.querySelector(`[data-task-id="${taskId}"] .task-comments-container`);

                if (container) {
                    await renderCommentsWidget({ projectId, taskId }, container);
                }
                showToast('Comentario actualizado', 'success');
            }
        } catch (error) {
            console.error('Error al editar comentario:', error);
            showToast('Error al editar comentario', 'error');
        }
    }
};

/**
 * Eliminar comentario
 */
window.deleteComment = async (commentId, projectId, taskId) => {
    if (!confirm('¿Eliminar este comentario?')) return;

    try {
        const result = await CommentsService.deleteComment(commentId);

        if (result) {
            const container = projectId
                ? document.getElementById('project-comments-section')
                : document.querySelector(`[data-task-id="${taskId}"] .task-comments-container`);

            if (container) {
                await renderCommentsWidget({ projectId, taskId }, container);
            }
            showToast('Comentario eliminado', 'success');
        }
    } catch (error) {
        console.error('Error al eliminar comentario:', error);
        showToast('Error al eliminar comentario', 'error');
    }
};

/**
 * Build comment tree
 */
const buildCommentTree = (comments) => {
    const commentMap = {};
    const roots = [];

    comments.forEach(comment => {
        commentMap[comment.id] = { ...comment, replies: [] };
    });

    comments.forEach(comment => {
        if (comment.parent_comment_id) {
            const parent = commentMap[comment.parent_comment_id];
            if (parent) {
                parent.replies.push(commentMap[comment.id]);
            }
        } else {
            roots.push(commentMap[comment.id]);
        }
    });

    return roots;
};

/**
 * Get initials from email
 */
const getInitials = (email) => {
    if (!email) return 'U';
    const parts = email.split('@')[0].split('.');
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return email.substring(0, 2).toUpperCase();
};

/**
 * Format relative time
 */
const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Ahora';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffHours < 24) return `Hace ${diffHours}h`;
    if (diffDays < 7) return `Hace ${diffDays}d`;

    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
};

/**
 * Escape HTML
 */
const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
};
