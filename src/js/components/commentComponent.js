// src/js/components/commentComponent.js

/**
 * Componente para renderizar comentarios
 * Permite mostrar comentarios con soporte para hilos de conversación
 */

/**
 * Renderizar un comentario individual
 * @param {Object} comment - Objeto de comentario
 * @param {number} comment.id - ID del comentario
 * @param {string} comment.content - Contenido del comentario
 * @param {string} comment.user_id - ID del usuario
 * @param {boolean} comment.is_edited - Si fue editado
 * @param {string} comment.created_at - Fecha de creación
 * @param {number} comment.parent_comment_id - ID del comentario padre (si es respuesta)
 * @param {Array} comment.replies - Respuestas anidadas
 * @param {Object} options - Opciones de renderizado
 * @param {boolean} options.editable - Si se puede editar (default: true)
 * @param {boolean} options.showReplies - Mostrar respuestas (default: true)
 * @param {boolean} options.allowReply - Permitir responder (default: true)
 * @param {number} options.depth - Nivel de anidación (default: 0)
 * @param {string} options.currentUserId - ID del usuario actual
 * @returns {string} HTML del comentario
 */
export const renderComment = (comment, options = {}) => {
    const {
        editable = true,
        showReplies = true,
        allowReply = true,
        depth = 0,
        currentUserId = null
    } = options;

    const isOwner = currentUserId && comment.user_id === currentUserId;
    const hasReplies = comment.replies && comment.replies.length > 0;
    const isNested = depth > 0;
    const maxDepth = 3; // Máximo nivel de anidación

    // Estilos según profundidad
    const marginClass = depth > 0 ? 'ml-8' : '';
    const borderClass = isNested ? 'border-l-2 border-gray-200 pl-4' : '';

    return `
        <div
            class="comment-item ${marginClass} ${borderClass}"
            data-comment-id="${comment.id}"
            data-depth="${depth}"
        >
            <div class="comment-content bg-white rounded-lg p-4 ${isNested ? '' : 'border border-gray-200'}">
                <!-- Header -->
                <div class="flex items-start justify-between mb-3">
                    <div class="flex items-center gap-3">
                        <!-- Avatar -->
                        <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm">
                            ${getInitials(comment.user_email || 'U')}
                        </div>

                        <div>
                            <div class="flex items-center gap-2">
                                <span class="font-medium text-gray-900 text-sm">
                                    ${escapeHtml(comment.user_email || 'Usuario')}
                                </span>
                                ${isOwner ? `
                                    <span class="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                        Tú
                                    </span>
                                ` : ''}
                            </div>
                            <div class="flex items-center gap-2 text-xs text-gray-500">
                                <span title="${new Date(comment.created_at).toLocaleString('es-ES')}">
                                    ${formatRelativeTime(comment.created_at)}
                                </span>
                                ${comment.is_edited ? `
                                    <span class="italic">(editado)</span>
                                ` : ''}
                            </div>
                        </div>
                    </div>

                    <!-- Actions Menu -->
                    ${editable && isOwner ? `
                        <div class="comment-actions flex items-center gap-1">
                            <button
                                class="edit-comment-btn p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                data-comment-id="${comment.id}"
                                title="Editar comentario"
                            >
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                                </svg>
                            </button>
                            <button
                                class="delete-comment-btn p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                data-comment-id="${comment.id}"
                                title="Eliminar comentario"
                            >
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                </svg>
                            </button>
                        </div>
                    ` : ''}
                </div>

                <!-- Content -->
                <div class="comment-text text-gray-700 text-sm mb-3 whitespace-pre-wrap break-words">
                    ${escapeHtml(comment.content)}
                </div>

                <!-- Footer Actions -->
                <div class="flex items-center gap-4">
                    ${allowReply && depth < maxDepth ? `
                        <button
                            class="reply-comment-btn text-xs text-gray-600 hover:text-blue-600 font-medium transition-colors flex items-center gap-1"
                            data-comment-id="${comment.id}"
                        >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"></path>
                            </svg>
                            Responder
                        </button>
                    ` : ''}

                    ${hasReplies ? `
                        <span class="text-xs text-gray-500">
                            ${comment.replies.length} ${comment.replies.length === 1 ? 'respuesta' : 'respuestas'}
                        </span>
                    ` : ''}
                </div>
            </div>

            <!-- Reply Form Placeholder -->
            <div class="reply-form-container mt-2" id="reply-form-${comment.id}" style="display: none;"></div>

            <!-- Replies -->
            ${showReplies && hasReplies ? `
                <div class="comment-replies mt-3 space-y-3">
                    ${comment.replies.map(reply =>
                        renderComment(reply, {
                            ...options,
                            depth: depth + 1
                        })
                    ).join('')}
                </div>
            ` : ''}
        </div>
    `;
};

/**
 * Renderizar lista de comentarios (sin threading)
 * @param {Array} comments - Array de comentarios
 * @param {Object} options - Opciones de renderizado
 * @returns {string} HTML de la lista de comentarios
 */
export const renderCommentList = (comments, options = {}) => {
    const {
        emptyMessage = 'No hay comentarios todavía',
        emptyIcon = true
    } = options;

    if (!comments || comments.length === 0) {
        return `
            <div class="text-center py-12 text-gray-400">
                ${emptyIcon ? `
                    <svg class="w-16 h-16 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                    </svg>
                ` : ''}
                <p class="text-sm">${emptyMessage}</p>
                <p class="text-xs mt-1">Sé el primero en comentar</p>
            </div>
        `;
    }

    return `
        <div class="comment-list space-y-4">
            ${comments.map(comment => renderComment(comment, options)).join('')}
        </div>
    `;
};

/**
 * Renderizar comentarios con estructura de hilos
 * @param {Array} comments - Array de comentarios con replies anidadas
 * @param {Object} options - Opciones de renderizado
 * @returns {string} HTML de comentarios con hilos
 */
export const renderThreadedComments = (comments, options = {}) => {
    return renderCommentList(comments, { ...options, showReplies: true });
};

/**
 * Renderizar formulario para crear/editar comentario
 * @param {Object} comment - Comentario existente (null para crear nuevo)
 * @param {string} formId - ID del formulario
 * @param {Object} options - Opciones del formulario
 * @returns {string} HTML del formulario
 */
export const renderCommentForm = (comment = null, formId = 'comment-form', options = {}) => {
    const {
        isReply = false,
        parentId = null,
        placeholder = 'Escribe tu comentario...',
        submitText = null,
        showCancel = true,
        compact = false
    } = options;

    const isEditing = comment !== null;
    const defaultSubmitText = isEditing ? 'Guardar Cambios' : (isReply ? 'Responder' : 'Comentar');
    const buttonText = submitText || defaultSubmitText;

    const formClass = compact ? 'bg-gray-50 rounded-lg p-3' : 'bg-white rounded-lg p-4 border border-gray-200';
    const textareaRows = compact ? 2 : 3;

    return `
        <form id="${formId}" class="comment-form ${formClass}" data-parent-id="${parentId || ''}">
            ${!compact && !isReply ? `
                <h4 class="text-base font-semibold text-gray-900 mb-3">
                    ${isEditing ? 'Editar Comentario' : 'Nuevo Comentario'}
                </h4>
            ` : ''}

            ${isReply ? `
                <div class="flex items-center gap-2 mb-2 text-sm text-gray-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"></path>
                    </svg>
                    <span>Respondiendo...</span>
                </div>
            ` : ''}

            <!-- Textarea -->
            <div class="mb-3">
                <textarea
                    id="${formId}-content"
                    name="content"
                    rows="${textareaRows}"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    placeholder="${placeholder}"
                    required
                    maxlength="2000"
                >${comment ? escapeHtml(comment.content) : ''}</textarea>
                <p class="text-xs text-gray-500 mt-1">Máximo 2000 caracteres</p>
            </div>

            <!-- Buttons -->
            <div class="flex gap-2 ${compact ? 'justify-end' : ''}">
                <button
                    type="submit"
                    class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
                >
                    ${buttonText}
                </button>
                ${showCancel ? `
                    <button
                        type="button"
                        class="comment-form-cancel px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm"
                    >
                        Cancelar
                    </button>
                ` : ''}
            </div>
        </form>
    `;
};

/**
 * Renderizar sección completa de comentarios con formulario
 * @param {Array} comments - Array de comentarios
 * @param {Object} context - Contexto (projectId o taskId)
 * @param {Object} options - Opciones de renderizado
 * @returns {string} HTML de la sección de comentarios
 */
export const renderCommentsSection = (comments, context, options = {}) => {
    const {
        currentUserId = null,
        editable = true,
        sortOrder = 'desc', // 'desc' (más recientes primero) o 'asc'
        showCount = true,
        collapsible = false
    } = options;

    const commentCount = comments ? comments.length : 0;
    const hasComments = commentCount > 0;

    // Ordenar comentarios
    let sortedComments = comments || [];
    if (sortOrder === 'desc') {
        sortedComments = [...sortedComments].reverse();
    }

    return `
        <div class="comments-section" data-project-id="${context.projectId || ''}" data-task-id="${context.taskId || ''}">
            <!-- Header -->
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                    <svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                    </svg>
                    <h3 class="text-lg font-semibold text-gray-900">Comentarios</h3>
                    ${showCount ? `<span class="text-sm text-gray-500">(${commentCount})</span>` : ''}
                </div>

                ${collapsible ? `
                    <button
                        class="comments-collapse-btn text-gray-400 hover:text-gray-600 transition-colors"
                        data-collapsed="false"
                        title="Colapsar/Expandir"
                    >
                        <svg class="w-5 h-5 transform transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                    </button>
                ` : ''}
            </div>

            <div class="comments-content">
                <!-- New Comment Form -->
                ${editable ? `
                    <div class="new-comment-form-container mb-6">
                        ${renderCommentForm(null, 'new-comment-form', { compact: false, showCancel: false })}
                    </div>
                ` : ''}

                <!-- Comments List -->
                <div class="comments-list-container">
                    ${hasComments ?
                        renderThreadedComments(sortedComments, {
                            editable,
                            currentUserId,
                            showReplies: true,
                            allowReply: true
                        }) :
                        `<div class="text-center py-8 text-gray-400">
                            <svg class="w-12 h-12 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                            </svg>
                            <p class="text-sm">No hay comentarios todavía</p>
                            ${editable ? '<p class="text-xs mt-1">Sé el primero en comentar arriba</p>' : ''}
                        </div>`
                    }
                </div>
            </div>
        </div>
    `;
};

/**
 * Renderizar contador compacto de comentarios (para tarjetas)
 * @param {number} count - Cantidad de comentarios
 * @param {Object} options - Opciones de renderizado
 * @returns {string} HTML del contador
 */
export const renderCommentCount = (count, options = {}) => {
    const {
        clickable = true,
        showIcon = true
    } = options;

    if (count === 0) return '';

    const classes = clickable ? 'cursor-pointer hover:text-blue-600 transition-colors' : '';

    return `
        <div class="comment-count flex items-center gap-1 text-gray-600 ${classes}">
            ${showIcon ? `
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                </svg>
            ` : ''}
            <span class="text-xs font-medium">${count}</span>
        </div>
    `;
};

/**
 * Renderizar badge de comentarios para notificaciones
 * @param {number} count - Cantidad de comentarios nuevos
 * @returns {string} HTML del badge
 */
export const renderCommentBadge = (count) => {
    if (count === 0) return '';

    return `
        <span class="comment-badge inline-flex items-center justify-center w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full">
            ${count > 9 ? '9+' : count}
        </span>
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
 * Obtener iniciales de un nombre o email
 * @param {string} text - Nombre o email
 * @returns {string} Iniciales (máximo 2 caracteres)
 */
function getInitials(text) {
    if (!text) return 'U';

    // Si es email, tomar la parte antes del @
    if (text.includes('@')) {
        text = text.split('@')[0];
    }

    // Tomar las primeras letras
    const words = text.split(/[\s._-]+/);
    if (words.length >= 2) {
        return (words[0][0] + words[1][0]).toUpperCase();
    }

    return text.substring(0, 2).toUpperCase();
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
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffSecs < 10) return 'justo ahora';
    if (diffSecs < 60) return `hace ${diffSecs}s`;
    if (diffMins < 60) return `hace ${diffMins} min`;
    if (diffHours < 24) return `hace ${diffHours}h`;
    if (diffDays < 7) return `hace ${diffDays}d`;
    if (diffDays < 30) return `hace ${Math.floor(diffDays / 7)} sem`;
    if (diffDays < 365) return `hace ${Math.floor(diffDays / 30)} mes`;

    return `hace ${Math.floor(diffDays / 365)} año${Math.floor(diffDays / 365) > 1 ? 's' : ''}`;
}

/**
 * Contar total de comentarios incluyendo respuestas
 * @param {Array} comments - Array de comentarios con replies
 * @returns {number} Total de comentarios
 */
export const countAllComments = (comments) => {
    if (!comments || comments.length === 0) return 0;

    let count = comments.length;

    comments.forEach(comment => {
        if (comment.replies && comment.replies.length > 0) {
            count += countAllComments(comment.replies);
        }
    });

    return count;
};

/**
 * Organizar comentarios en estructura de árbol
 * @param {Array} flatComments - Array plano de comentarios
 * @returns {Array} Array de comentarios con replies anidadas
 */
export const buildCommentTree = (flatComments) => {
    if (!flatComments || flatComments.length === 0) return [];

    const commentMap = {};
    const rootComments = [];

    // Crear mapa de comentarios
    flatComments.forEach(comment => {
        commentMap[comment.id] = { ...comment, replies: [] };
    });

    // Construir árbol
    flatComments.forEach(comment => {
        if (comment.parent_comment_id === null) {
            // Es comentario raíz
            rootComments.push(commentMap[comment.id]);
        } else {
            // Es respuesta, agregarlo al padre
            const parent = commentMap[comment.parent_comment_id];
            if (parent) {
                parent.replies.push(commentMap[comment.id]);
            }
        }
    });

    return rootComments;
};
