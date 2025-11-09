// force-widgets.js - Forzar renderizado de widgets de checklist y comentarios
// Copia y pega este archivo COMPLETO en la consola del navegador (F12)

console.log('🔧 Forzando renderizado de widgets...');

// ============================================
// 1. RENDERIZAR CHECKLISTS EN TAREAS
// ============================================
async function renderChecklistsInTasks() {
    console.log('\n📋 Buscando tareas para agregar checklist...');

    const taskCards = document.querySelectorAll('[data-task-id]');

    if (taskCards.length === 0) {
        console.log('⚠️ No hay tareas en esta vista');
        return;
    }

    console.log(`📊 Encontradas ${taskCards.length} tareas`);

    for (const taskCard of taskCards) {
        const taskId = parseInt(taskCard.getAttribute('data-task-id'));

        // Buscar o crear contenedor de checklist
        let checklistContainer = taskCard.querySelector('.task-checklist-container');

        if (!checklistContainer) {
            checklistContainer = document.createElement('div');
            checklistContainer.className = 'task-checklist-container mt-4 pt-4 border-t-2 border-gray-200';
            taskCard.appendChild(checklistContainer);
            console.log(`✅ Contenedor de checklist creado para tarea ${taskId}`);
        }

        // Renderizar widget de checklist
        if (window.renderChecklistWidget) {
            try {
                await window.renderChecklistWidget(taskId, checklistContainer);
                console.log(`✅ Widget de checklist renderizado para tarea ${taskId}`);
            } catch (error) {
                console.error(`❌ Error al renderizar checklist para tarea ${taskId}:`, error);
            }
        } else {
            console.error('❌ window.renderChecklistWidget no está disponible');
        }
    }
}

// ============================================
// 2. RENDERIZAR COMENTARIOS DEL PROYECTO
// ============================================
async function renderProjectComments() {
    console.log('\n💬 Agregando sección de comentarios del proyecto...');

    // Verificar que estamos en la vista de detalle del proyecto
    const projectDetailView = document.getElementById('project-detail-view');

    if (!projectDetailView || projectDetailView.classList.contains('hidden')) {
        console.log('⚠️ No estás en la vista de detalle del proyecto');
        return;
    }

    // Obtener projectId del estado
    const projectId = window.appState?.currentProject?.id;

    if (!projectId) {
        console.log('❌ No se pudo obtener el ID del proyecto');
        return;
    }

    console.log(`📊 Proyecto ID: ${projectId}`);

    // Buscar o crear contenedor de comentarios
    let commentsSection = document.getElementById('project-comments-section');

    if (!commentsSection) {
        // Buscar el contenedor principal
        const mainContainer = projectDetailView.querySelector('.max-w-7xl') || projectDetailView;

        // Crear sección de comentarios
        commentsSection = document.createElement('div');
        commentsSection.id = 'project-comments-section';
        commentsSection.className = 'project-comments-section mt-8 pt-8 border-t-2 border-gray-200';
        mainContainer.appendChild(commentsSection);
        console.log('✅ Contenedor de comentarios creado');
    }

    // Renderizar widget de comentarios
    if (window.renderCommentsWidget) {
        try {
            await window.renderCommentsWidget({ projectId }, commentsSection);
            console.log('✅ Widget de comentarios renderizado');
        } catch (error) {
            console.error('❌ Error al renderizar comentarios:', error);
        }
    } else {
        console.error('❌ window.renderCommentsWidget no está disponible');
    }
}

// ============================================
// 3. VERIFICAR ESTADO
// ============================================
function verifyState() {
    console.log('\n🔍 Verificando estado...');

    // Verificar vista actual
    const dashboardView = document.getElementById('dashboard-view');
    const projectDetailView = document.getElementById('project-detail-view');

    if (!dashboardView.classList.contains('hidden')) {
        console.log('📍 Estás en: DASHBOARD');
        console.log('💡 Navega a un proyecto para ver checklist y comentarios');
        return 'dashboard';
    } else if (!projectDetailView.classList.contains('hidden')) {
        console.log('📍 Estás en: DETALLE DE PROYECTO');

        // Verificar appState
        if (window.appState?.currentProject) {
            console.log('✅ Proyecto actual:', window.appState.currentProject.name);
            console.log('✅ Proyecto ID:', window.appState.currentProject.id);
        } else {
            console.log('⚠️ appState.currentProject no está definido');
        }

        return 'project-detail';
    } else {
        console.log('⚠️ Vista no identificada');
        return 'unknown';
    }
}

// ============================================
// 4. EJECUTAR TODO
// ============================================
async function main() {
    console.log('\n🚀 Iniciando renderizado forzado de widgets...\n');

    const currentView = verifyState();

    if (currentView === 'project-detail') {
        // Esperar un momento para que el DOM esté listo
        await new Promise(resolve => setTimeout(resolve, 500));

        // Renderizar checklists
        await renderChecklistsInTasks();

        // Renderizar comentarios
        await renderProjectComments();

        console.log('\n✨ Proceso completado!');
        console.log('\n📝 Instrucciones:');
        console.log('1. Deberías ver widgets de checklist en cada tarjeta de tarea');
        console.log('2. Deberías ver el widget de comentarios al final de la página');
        console.log('3. Si no los ves, haz scroll hacia abajo');
        console.log('4. Puedes agregar items al checklist escribiendo y presionando Enter');
        console.log('5. Puedes agregar comentarios en el textarea al final');

    } else if (currentView === 'dashboard') {
        console.log('\n💡 Para ver checklist y comentarios:');
        console.log('1. Abre un proyecto (click en "Ver" en cualquier tarjeta)');
        console.log('2. Ejecuta este script de nuevo en la vista de detalle');

    } else {
        console.log('\n❌ No se pudo determinar la vista actual');
        console.log('💡 Recarga la página y vuelve a intentar');
    }
}

// ============================================
// 5. AUTO-EJECUTAR
// ============================================
main().catch(error => {
    console.error('❌ Error crítico:', error);
});
