/**
 * Script de Verificación de Integración - Fase 1
 * Ejecuta este script en la consola del navegador para verificar que todo funciona
 */

console.log('🔍 Iniciando verificación de integración...\n');

// ============================================
// 1. VERIFICAR FUNCIONES GLOBALES
// ============================================
console.log('📦 1. Verificando funciones globales...');

const globalFunctions = [
    'showTagManagementModal',
    'showTagSelectorModal',
    'renderTaskChecklist',
    'renderComments',
    'viewProjectDetails',
    'backToProjects',
    'loadDashboard',
    'closeModalHandler'
];

let globalFunctionsOK = 0;
globalFunctions.forEach(funcName => {
    if (typeof window[funcName] === 'function') {
        console.log(`   ✅ window.${funcName} existe`);
        globalFunctionsOK++;
    } else {
        console.error(`   ❌ window.${funcName} NO EXISTE`);
    }
});

console.log(`   Resultado: ${globalFunctionsOK}/${globalFunctions.length} funciones globales OK\n`);

// ============================================
// 2. VERIFICAR MÓDULOS DE SERVICIOS
// ============================================
console.log('📡 2. Verificando módulos de servicios...');

const testModules = async () => {
    const modules = {
        tags: './js/services/tags.js',
        checklists: './js/services/checklists.js',
        comments: './js/services/comments.js'
    };

    let modulesOK = 0;

    for (const [name, path] of Object.entries(modules)) {
        try {
            const module = await import(path);
            console.log(`   ✅ Módulo ${name} cargado correctamente`);
            console.log(`      Funciones disponibles:`, Object.keys(module).join(', '));
            modulesOK++;
        } catch (error) {
            console.error(`   ❌ Error al cargar módulo ${name}:`, error.message);
        }
    }

    console.log(`   Resultado: ${modulesOK}/${Object.keys(modules).length} módulos OK\n`);

    return modulesOK === Object.keys(modules).length;
};

// ============================================
// 3. VERIFICAR COMPONENTES
// ============================================
console.log('🎨 3. Verificando componentes UI...');

const testComponents = async () => {
    const components = {
        tagComponent: './js/components/tagComponent.js',
        checklistComponent: './js/components/checklistComponent.js',
        commentComponent: './js/components/commentComponent.js',
        taskCard: './js/components/taskCard.js',
        projectCard: './js/components/projectCard.js'
    };

    let componentsOK = 0;

    for (const [name, path] of Object.entries(components)) {
        try {
            const component = await import(path);
            console.log(`   ✅ Componente ${name} cargado`);
            componentsOK++;
        } catch (error) {
            console.error(`   ❌ Error al cargar componente ${name}:`, error.message);
        }
    }

    console.log(`   Resultado: ${componentsOK}/${Object.keys(components).length} componentes OK\n`);

    return componentsOK === Object.keys(components).length;
};

// ============================================
// 4. VERIFICAR VISTAS
// ============================================
console.log('📄 4. Verificando vistas...');

const testViews = async () => {
    const views = {
        tagModal: './js/views/tagModal.js',
        checklistView: './js/views/checklistView.js',
        commentsView: './js/views/commentsView.js',
        dashboardView: './js/views/dashboardView.js',
        projectDetailView: './js/views/projectDetailView.js'
    };

    let viewsOK = 0;

    for (const [name, path] of Object.entries(views)) {
        try {
            const view = await import(path);
            console.log(`   ✅ Vista ${name} cargada`);
            viewsOK++;
        } catch (error) {
            console.error(`   ❌ Error al cargar vista ${name}:`, error.message);
        }
    }

    console.log(`   Resultado: ${viewsOK}/${Object.keys(views).length} vistas OK\n`);

    return viewsOK === Object.keys(views).length;
};

// ============================================
// 5. VERIFICAR ELEMENTOS DEL DOM
// ============================================
console.log('🌐 5. Verificando elementos del DOM...');

const domElements = [
    { selector: '.dashboard-view', name: 'Dashboard View' },
    { selector: '.project-detail-view', name: 'Project Detail View' },
    { selector: '#projectsGrid', name: 'Projects Grid' },
    { selector: '#tasksList', name: 'Tasks List' },
    { selector: '.manage-all-tags-btn', name: 'Botón Gestionar Etiquetas' }
];

let domOK = 0;
domElements.forEach(({ selector, name }) => {
    const element = document.querySelector(selector);
    if (element) {
        console.log(`   ✅ ${name} encontrado`);
        domOK++;
    } else {
        console.log(`   ⚠️  ${name} no encontrado (puede estar oculto)`);
    }
});

console.log(`   Resultado: ${domOK}/${domElements.length} elementos encontrados\n`);

// ============================================
// 6. VERIFICAR DATOS DE PRUEBA (Opcional)
// ============================================
console.log('📊 6. Verificando datos de prueba...');

const testData = async () => {
    try {
        // Verificar si hay módulo de tags disponible
        const tagsModule = await import('./js/services/tags.js');

        if (tagsModule && tagsModule.getUserTags) {
            try {
                const tags = await tagsModule.getUserTags();
                console.log(`   ℹ️  Tags disponibles: ${tags.length}`);
                if (tags.length > 0) {
                    console.log(`      Ejemplo:`, tags[0]);
                }
            } catch (error) {
                console.log(`   ⚠️  No se pudieron cargar tags (puede que no estés autenticado)`);
            }
        }

        // Verificar si hay módulo de checklists disponible
        const checklistsModule = await import('./js/services/checklists.js');
        console.log(`   ✅ Módulo de checklists disponible`);

        // Verificar si hay módulo de comentarios disponible
        const commentsModule = await import('./js/services/comments.js');
        console.log(`   ✅ Módulo de comentarios disponible`);

    } catch (error) {
        console.log(`   ⚠️  No se pudieron verificar los datos:`, error.message);
    }
};

// ============================================
// 7. VERIFICAR FUNCIONES ESPECÍFICAS
// ============================================
console.log('🔧 7. Verificando funciones específicas de renderizado...');

const testRenderFunctions = async () => {
    try {
        // Verificar tagComponent
        const tagComp = await import('./js/components/tagComponent.js');
        const tagFunctions = ['renderTag', 'renderTagList'];
        let tagOK = 0;

        tagFunctions.forEach(funcName => {
            if (typeof tagComp[funcName] === 'function') {
                console.log(`   ✅ tagComponent.${funcName} existe`);
                tagOK++;
            } else {
                console.error(`   ❌ tagComponent.${funcName} NO EXISTE`);
            }
        });

        // Verificar checklistComponent
        const checklistComp = await import('./js/components/checklistComponent.js');
        const checklistFunctions = ['renderCompactProgress', 'calculateProgress', 'renderChecklistItem'];
        let checklistOK = 0;

        checklistFunctions.forEach(funcName => {
            if (typeof checklistComp[funcName] === 'function') {
                console.log(`   ✅ checklistComponent.${funcName} existe`);
                checklistOK++;
            } else {
                console.error(`   ❌ checklistComponent.${funcName} NO EXISTE`);
            }
        });

        // Verificar commentComponent
        const commentComp = await import('./js/components/commentComponent.js');
        const commentFunctions = ['renderCommentCount', 'renderComment'];
        let commentOK = 0;

        commentFunctions.forEach(funcName => {
            if (typeof commentComp[funcName] === 'function') {
                console.log(`   ✅ commentComponent.${funcName} existe`);
                commentOK++;
            } else {
                console.error(`   ❌ commentComponent.${funcName} NO EXISTE`);
            }
        });

        const total = tagFunctions.length + checklistFunctions.length + commentFunctions.length;
        const ok = tagOK + checklistOK + commentOK;

        console.log(`   Resultado: ${ok}/${total} funciones de renderizado OK\n`);

        return ok === total;

    } catch (error) {
        console.error(`   ❌ Error al verificar funciones:`, error.message);
        return false;
    }
};

// ============================================
// 8. VERIFICAR TARJETAS (CARDS)
// ============================================
console.log('🎴 8. Verificando componentes de tarjetas...');

const testCards = async () => {
    try {
        // Verificar TaskCard
        const taskCard = await import('./js/components/taskCard.js');
        if (taskCard.createTaskCard && taskCard.renderTasks) {
            console.log(`   ✅ TaskCard - createTaskCard y renderTasks existen`);

            // Verificar que sea asíncrona
            if (taskCard.createTaskCard.constructor.name === 'AsyncFunction') {
                console.log(`   ✅ TaskCard - createTaskCard es asíncrona`);
            } else {
                console.error(`   ❌ TaskCard - createTaskCard NO es asíncrona`);
            }
        }

        // Verificar ProjectCard
        const projectCard = await import('./js/components/projectCard.js');
        if (projectCard.createProjectCard && projectCard.renderProjects) {
            console.log(`   ✅ ProjectCard - createProjectCard y renderProjects existen`);

            // Verificar que sea asíncrona
            if (projectCard.createProjectCard.constructor.name === 'AsyncFunction') {
                console.log(`   ✅ ProjectCard - createProjectCard es asíncrona`);
            } else {
                console.error(`   ❌ ProjectCard - createProjectCard NO es asíncrona`);
            }
        }

        console.log(`   ✅ Tarjetas verificadas\n`);

    } catch (error) {
        console.error(`   ❌ Error al verificar tarjetas:`, error.message);
    }
};

// ============================================
// EJECUTAR TODAS LAS VERIFICACIONES
// ============================================
const runAllTests = async () => {
    console.log('═══════════════════════════════════════════════════════');
    console.log('🚀 VERIFICACIÓN DE INTEGRACIÓN - FASE 1');
    console.log('═══════════════════════════════════════════════════════\n');

    // Tests síncronos
    const globalOK = globalFunctionsOK === globalFunctions.length;

    // Tests asíncronos
    const modulesOK = await testModules();
    const componentsOK = await testComponents();
    const viewsOK = await testViews();
    await testData();
    const renderOK = await testRenderFunctions();
    await testCards();

    // Resumen final
    console.log('═══════════════════════════════════════════════════════');
    console.log('📊 RESUMEN DE VERIFICACIÓN\n');

    console.log(`   Funciones Globales: ${globalOK ? '✅' : '❌'}`);
    console.log(`   Servicios: ${modulesOK ? '✅' : '❌'}`);
    console.log(`   Componentes: ${componentsOK ? '✅' : '❌'}`);
    console.log(`   Vistas: ${viewsOK ? '✅' : '❌'}`);
    console.log(`   Funciones de Renderizado: ${renderOK ? '✅' : '❌'}`);

    const allOK = globalOK && modulesOK && componentsOK && viewsOK && renderOK;

    console.log('\n═══════════════════════════════════════════════════════');

    if (allOK) {
        console.log('🎉 TODAS LAS VERIFICACIONES PASARON');
        console.log('✅ La integración está completa y funcionando correctamente');
    } else {
        console.warn('⚠️  ALGUNAS VERIFICACIONES FALLARON');
        console.log('Revisa los errores arriba para más detalles');
    }

    console.log('═══════════════════════════════════════════════════════\n');

    // Instrucciones adicionales
    console.log('📝 Próximos pasos:');
    console.log('   1. Si todo está OK, crea datos de prueba (tags, checklists, comentarios)');
    console.log('   2. Navega por la aplicación y verifica visualmente las tarjetas');
    console.log('   3. Verifica que las integraciones aparezcan en el dashboard y en detalle de proyecto');
    console.log('   4. Prueba crear/editar/eliminar tags, checklist items y comentarios\n');

    return allOK;
};

// Ejecutar automáticamente
runAllTests().catch(error => {
    console.error('❌ Error crítico durante la verificación:', error);
});
