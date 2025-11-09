// force-buttons.js - Script para forzar creación de botones
// Copia y pega este archivo COMPLETO en la consola del navegador (F12)

console.log('🔧 Forzando creación de botones...');

// ============================================
// 1. BOTÓN DE TAGS EN DASHBOARD
// ============================================
function createTagButtonInDashboard() {
    const dashboardHeader = document.querySelector('#dashboard-view .flex.items-center.justify-between');

    if (!dashboardHeader) {
        console.log('❌ Dashboard header no encontrado');
        return;
    }

    // Verificar si ya existe
    let tagButton = dashboardHeader.querySelector('.manage-all-tags-btn');

    if (tagButton) {
        console.log('✅ Botón de tags ya existe en dashboard');
        return;
    }

    // Crear botón
    tagButton = document.createElement('button');
    tagButton.className = 'manage-all-tags-btn px-6 py-3 bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white transition-all flex items-center gap-2 font-bold uppercase tracking-wider text-sm';
    tagButton.style.borderRadius = '0';
    tagButton.innerHTML = `
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
        </svg>
        <span>ETIQUETAS</span>
    `;

    tagButton.addEventListener('click', () => {
        if (window.showTagManagementModal) {
            window.showTagManagementModal();
        } else {
            console.error('showTagManagementModal no está definida');
        }
    });

    // Insertar antes del botón "Nuevo Proyecto"
    const createProjectBtn = dashboardHeader.querySelector('#create-project-btn');
    if (createProjectBtn) {
        dashboardHeader.insertBefore(tagButton, createProjectBtn);
        console.log('✅ Botón de tags creado en dashboard');
    } else {
        dashboardHeader.appendChild(tagButton);
        console.log('✅ Botón de tags creado en dashboard (al final)');
    }
}

// ============================================
// 2. BOTÓN DE TAGS EN DETALLE DE PROYECTO
// ============================================
function createTagButtonInProjectDetail() {
    const projectHeader = document.querySelector('#project-header');

    if (!projectHeader) {
        console.log('⚠️ Project header no encontrado (estás en la vista de proyecto?)');
        return;
    }

    // Verificar si ya existe
    let tagButton = projectHeader.querySelector('.manage-project-tags-btn');

    if (tagButton) {
        console.log('✅ Botón de tags ya existe en proyecto');
        return;
    }

    // Buscar contenedor de botones
    let buttonContainer = projectHeader.querySelector('.flex.items-center.gap-2');

    if (!buttonContainer) {
        buttonContainer = document.createElement('div');
        buttonContainer.className = 'flex items-center gap-2 mt-4';
        projectHeader.appendChild(buttonContainer);
    }

    // Crear botón
    tagButton = document.createElement('button');
    tagButton.className = 'manage-project-tags-btn px-4 py-2 bg-white border-2 border-gray-300 hover:bg-gray-50 hover:border-blue-500 transition-all flex items-center gap-2 font-bold text-sm';
    tagButton.style.borderRadius = '0';
    tagButton.innerHTML = `
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
        </svg>
        <span>Gestionar Etiquetas</span>
    `;

    tagButton.addEventListener('click', () => {
        // Necesitamos el projectId, lo extraemos del estado o del DOM
        const projectId = window.appState?.currentProject?.id;

        if (window.showTagSelectorModal && projectId) {
            window.showTagSelectorModal({ type: 'project', id: projectId });
        } else {
            console.error('showTagSelectorModal no está definida o no hay projectId');
        }
    });

    buttonContainer.appendChild(tagButton);
    console.log('✅ Botón de tags creado en detalle de proyecto');
}

// ============================================
// 3. WIDGETS DE CHECKLIST Y COMENTARIOS
// ============================================
function ensureWidgetsVisible() {
    // Verificar que existan las tarjetas de tarea
    const taskCards = document.querySelectorAll('[data-task-id]');

    if (taskCards.length === 0) {
        console.log('⚠️ No hay tareas para mostrar widgets');
        return;
    }

    console.log(`📊 Encontradas ${taskCards.length} tareas`);

    taskCards.forEach((taskCard, index) => {
        const taskId = taskCard.getAttribute('data-task-id');

        // Verificar checklist
        let checklistContainer = taskCard.querySelector('.task-checklist-container');
        if (!checklistContainer) {
            console.log(`⚠️ Tarea ${taskId}: No tiene contenedor de checklist`);
        } else {
            console.log(`✅ Tarea ${taskId}: Tiene checklist`);
        }
    });

    // Verificar comentarios del proyecto
    const commentsSection = document.getElementById('project-comments-section');
    if (!commentsSection) {
        console.log('⚠️ No hay sección de comentarios del proyecto');
    } else {
        console.log('✅ Sección de comentarios existe');
    }
}

// ============================================
// 4. VERIFICAR FUNCIONES GLOBALES
// ============================================
function verifyGlobalFunctions() {
    console.log('\n📦 Verificando funciones globales...');

    const functions = [
        'showTagManagementModal',
        'showTagSelectorModal',
        'renderChecklistWidget',
        'renderCommentsWidget',
        'addChecklistItem',
        'addComment'
    ];

    functions.forEach(funcName => {
        if (typeof window[funcName] === 'function') {
            console.log(`✅ window.${funcName} existe`);
        } else {
            console.log(`❌ window.${funcName} NO EXISTE`);
        }
    });
}

// ============================================
// EJECUTAR TODO
// ============================================
console.log('\n🚀 Iniciando creación forzada de botones...\n');

// Esperar un momento para que el DOM esté listo
setTimeout(() => {
    createTagButtonInDashboard();
    createTagButtonInProjectDetail();
    ensureWidgetsVisible();
    verifyGlobalFunctions();

    console.log('\n✨ Proceso completado!');
    console.log('\n📝 Instrucciones:');
    console.log('1. Si estás en el Dashboard, deberías ver el botón "ETIQUETAS"');
    console.log('2. Click en "ETIQUETAS" para abrir el modal de gestión');
    console.log('3. Desde ahí puedes crear nuevas etiquetas');
    console.log('4. En detalle de proyecto, verás widgets de checklist y comentarios');
    console.log('\n💡 Si no ves los botones, recarga la página (F5) y ejecuta este script de nuevo');
}, 500);
