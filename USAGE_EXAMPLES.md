# 📚 Ejemplos Prácticos de Uso - Project Manager

Esta guía contiene ejemplos reales de cómo usar la aplicación basados en las API docs de Supabase.

---

## 🎯 Ejemplos Básicos

### 1. Registro e Inicio de Sesión

```javascript
// Registrar nuevo usuario
const result = await register('usuario@example.com', 'password123');

if (result.success) {
    console.log('Usuario registrado:', result.user);
    // result.user contiene: { id, email, created_at, ... }
} else {
    console.error('Error:', result.error);
}

// Iniciar sesión
const loginResult = await login('usuario@example.com', 'password123');

if (loginResult.success) {
    console.log('Sesión iniciada:', loginResult.user);
    console.log('Token JWT:', loginResult.session.access_token);
    // El token se guarda automáticamente en localStorage
}
```

---

## 📁 Ejemplos con Proyectos

### Crear un Proyecto

```javascript
import { createProject } from './services/projects.js';

// Proyecto básico
const nuevoProyecto = {
    name: 'Desarrollo de App Móvil',
    description: 'Aplicación para iOS y Android',
    start_date: '2024-01-15',
    end_date: '2024-06-30',
    status: 'active'
};

const result = await createProject(nuevoProyecto);

if (result.success) {
    console.log('Proyecto creado con ID:', result.data.id);
    // result.data contiene el proyecto completo con todos los campos
}
```

### Obtener Todos los Proyectos

```javascript
import { getAllProjects } from './services/projects.js';

const result = await getAllProjects();

if (result.success) {
    console.log(`Se encontraron ${result.data.length} proyectos`);
    
    result.data.forEach(project => {
        console.log(`- ${project.name} (${project.status})`);
    });
}

// Ejemplo de resultado:
// [
//   {
//     id: 1,
//     user_id: 'uuid-del-usuario',
//     name: 'Proyecto A',
//     description: 'Descripción',
//     start_date: '2024-01-01',
//     end_date: '2024-12-31',
//     status: 'active',
//     created_at: '2024-01-01T10:00:00Z',
//     updated_at: '2024-01-01T10:00:00Z'
//   },
//   { ... }
// ]
```

### Obtener un Proyecto Específico

```javascript
import { getProjectById } from './services/projects.js';

const projectId = 1;
const result = await getProjectById(projectId);

if (result.success) {
    const project = result.data;
    console.log(`Proyecto: ${project.name}`);
    console.log(`Estado: ${project.status}`);
    console.log(`Creado: ${project.created_at}`);
}
```

### Actualizar un Proyecto

```javascript
import { updateProject } from './services/projects.js';

const projectId = 1;
const cambios = {
    status: 'in_progress',
    description: 'Descripción actualizada'
};

const result = await updateProject(projectId, cambios);

if (result.success) {
    console.log('Proyecto actualizado:', result.data);
    // El campo updated_at se actualiza automáticamente
}
```

### Eliminar un Proyecto

```javascript
import { deleteProject } from './services/projects.js';

const projectId = 1;
const result = await deleteProject(projectId);

if (result.success) {
    console.log('Proyecto eliminado exitosamente');
    // NOTA: Las tareas asociadas también se eliminan (CASCADE)
}
```

### Filtrar Proyectos por Estado

```javascript
import { getProjectsByStatus } from './services/projects.js';

// Obtener solo proyectos activos
const result = await getProjectsByStatus('active');

if (result.success) {
    console.log(`Proyectos activos: ${result.data.length}`);
}

// Estados disponibles:
// 'active', 'in_progress', 'paused', 'under_review', 'cancelled', 'completed'
```

### Buscar Proyectos

```javascript
import { searchProjects } from './services/projects.js';

const termino = 'app';
const result = await searchProjects(termino);

if (result.success) {
    console.log(`Se encontraron ${result.data.length} proyectos con "${termino}"`);
    // Busca en el campo 'name' (case-insensitive)
}
```

---

## ✅ Ejemplos con Tareas

### Crear una Tarea

```javascript
import { createTask } from './services/tasks.js';

const nuevaTarea = {
    project_id: 1,                      // ID del proyecto (requerido)
    name: 'Diseñar interfaz de usuario', // Requerido
    description: 'Crear mockups en Figma y prototipos interactivos', // Requerido
    due_date: '2024-02-15',             // Opcional
    priority: 'important',              // 'normal' | 'irrelevant' | 'important' | 'critical'
    status: 'active'                    // 'active' | 'in_progress' | 'paused' | etc.
};

const result = await createTask(nuevaTarea);

if (result.success) {
    console.log('Tarea creada con ID:', result.data.id);
}
```

### Obtener Tareas de un Proyecto

```javascript
import { getTasksByProject } from './services/tasks.js';

const projectId = 1;
const result = await getTasksByProject(projectId);

if (result.success) {
    console.log(`El proyecto tiene ${result.data.length} tareas`);
    
    result.data.forEach(task => {
        console.log(`- [${task.priority}] ${task.name} (${task.status})`);
    });
}

// Ejemplo de resultado:
// [
//   {
//     id: 1,
//     project_id: 1,
//     name: 'Tarea A',
//     description: 'Descripción detallada',
//     due_date: '2024-02-15',
//     priority: 'important',
//     status: 'active',
//     created_at: '2024-01-05T10:00:00Z',
//     updated_at: '2024-01-05T10:00:00Z'
//   },
//   { ... }
// ]
```

### Obtener una Tarea Específica

```javascript
import { getTaskById } from './services/tasks.js';

const taskId = 1;
const result = await getTaskById(taskId);

if (result.success) {
    const task = result.data;
    console.log(`Tarea: ${task.name}`);
    console.log(`Prioridad: ${task.priority}`);
    console.log(`Vence: ${task.due_date}`);
}
```

### Actualizar una Tarea

```javascript
import { updateTask } from './services/tasks.js';

const taskId = 1;
const cambios = {
    status: 'completed',
    description: 'Tarea completada exitosamente'
};

const result = await updateTask(taskId, cambios);

if (result.success) {
    console.log('Tarea actualizada:', result.data);
}
```

### Marcar Tarea como Completada

```javascript
import { updateTask } from './services/tasks.js';

const taskId = 1;
const result = await updateTask(taskId, { status: 'completed' });

if (result.success) {
    console.log('¡Tarea completada! 🎉');
}
```

### Eliminar una Tarea

```javascript
import { deleteTask } from './services/tasks.js';

const taskId = 1;
const result = await deleteTask(taskId);

if (result.success) {
    console.log('Tarea eliminada');
}
```

### Filtrar Tareas por Estado

```javascript
import { getTasksByStatus } from './services/tasks.js';

const projectId = 1;
const estado = 'completed';

const result = await getTasksByStatus(projectId, estado);

if (result.success) {
    console.log(`Tareas completadas: ${result.data.length}`);
}
```

### Filtrar Tareas por Prioridad

```javascript
import { getTasksByPriority } from './services/tasks.js';

const projectId = 1;
const prioridad = 'critical';

const result = await getTasksByPriority(projectId, prioridad);

if (result.success) {
    console.log(`Tareas críticas: ${result.data.length}`);
}

// Prioridades disponibles:
// 'irrelevant', 'normal', 'important', 'critical'
```

### Buscar Tareas

```javascript
import { searchTasks } from './services/tasks.js';

const projectId = 1;
const termino = 'diseño';

const result = await searchTasks(projectId, termino);

if (result.success) {
    console.log(`Se encontraron ${result.data.length} tareas`);
}
```

### Obtener Tareas Vencidas

```javascript
import { getOverdueTasks } from './services/tasks.js';

const projectId = 1;
const result = await getOverdueTasks(projectId);

if (result.success) {
    console.log(`Tareas vencidas: ${result.data.length}`);
    
    result.data.forEach(task => {
        console.log(`⚠️ ${task.name} - Vencía: ${task.due_date}`);
    });
}

// Devuelve tareas con due_date < hoy y status != 'completed'
```

### Obtener Tareas Próximas

```javascript
import { getUpcomingTasks } from './services/tasks.js';

const projectId = 1;
const dias = 7; // Próximos 7 días

const result = await getUpcomingTasks(projectId, dias);

if (result.success) {
    console.log(`Tareas en los próximos ${dias} días: ${result.data.length}`);
    
    result.data.forEach(task => {
        console.log(`📅 ${task.name} - Vence: ${task.due_date}`);
    });
}
```

---

## 📊 Ejemplos Avanzados

### Contar Tareas por Estado

```javascript
import { getTasksCountByStatus } from './services/tasks.js';

const projectId = 1;
const result = await getTasksCountByStatus(projectId);

if (result.success) {
    const counts = result.data;
    console.log('Estadísticas del proyecto:');
    console.log(`- Activas: ${counts.active || 0}`);
    console.log(`- En progreso: ${counts.in_progress || 0}`);
    console.log(`- Completadas: ${counts.completed || 0}`);
}

// Ejemplo de resultado:
// {
//   active: 5,
//   in_progress: 3,
//   completed: 10,
//   paused: 1
// }
```

### Contar Tareas por Prioridad

```javascript
import { getTasksCountByPriority } from './services/tasks.js';

const projectId = 1;
const result = await getTasksCountByPriority(projectId);

if (result.success) {
    const counts = result.data;
    console.log('Distribución de prioridades:');
    console.log(`- Críticas: ${counts.critical || 0}`);
    console.log(`- Importantes: ${counts.important || 0}`);
    console.log(`- Normales: ${counts.normal || 0}`);
    console.log(`- Irrelevantes: ${counts.irrelevant || 0}`);
}
```

### Crear Proyecto con Tareas

```javascript
import { createProject } from './services/projects.js';
import { createTask } from './services/tasks.js';

// Paso 1: Crear proyecto
const proyecto = {
    name: 'Nuevo Sitio Web',
    description: 'Rediseño completo del sitio corporativo',
    start_date: '2024-02-01',
    end_date: '2024-05-31',
    status: 'active'
};

const resultProyecto = await createProject(proyecto);

if (resultProyecto.success) {
    const projectId = resultProyecto.data.id;
    console.log(`Proyecto creado con ID: ${projectId}`);
    
    // Paso 2: Crear tareas asociadas
    const tareas = [
        {
            project_id: projectId,
            name: 'Análisis de requisitos',
            description: 'Reunir y documentar todos los requisitos',
            due_date: '2024-02-15',
            priority: 'critical',
            status: 'active'
        },
        {
            project_id: projectId,
            name: 'Diseño de wireframes',
            description: 'Crear bocetos de las páginas principales',
            due_date: '2024-02-28',
            priority: 'important',
            status: 'active'
        },
        {
            project_id: projectId,
            name: 'Desarrollo frontend',
            description: 'Implementar HTML, CSS y JavaScript',
            due_date: '2024-04-15',
            priority: 'important',
            status: 'active'
        }
    ];
    
    // Crear todas las tareas
    for (const tarea of tareas) {
        const resultTarea = await createTask(tarea);
        if (resultTarea.success) {
            console.log(`✓ Tarea creada: ${tarea.name}`);
        }
    }
    
    console.log('¡Proyecto y tareas creados exitosamente!');
}
```

### Actualizar Múltiples Tareas

```javascript
import { getTasksByProject, updateTask } from './services/tasks.js';

// Marcar todas las tareas de un proyecto como "en progreso"
const projectId = 1;

const result = await getTasksByProject(projectId);

if (result.success) {
    for (const task of result.data) {
        if (task.status === 'active') {
            await updateTask(task.id, { status: 'in_progress' });
            console.log(`✓ ${task.name} → en progreso`);
        }
    }
}
```

### Dashboard con Estadísticas

```javascript
import { getAllProjects } from './services/projects.js';
import { getTasksByProject } from './services/tasks.js';

async function obtenerEstadisticas() {
    const resultProyectos = await getAllProjects();
    
    if (!resultProyectos.success) {
        console.error('Error al cargar proyectos');
        return;
    }
    
    const proyectos = resultProyectos.data;
    
    console.log('=== DASHBOARD ===');
    console.log(`Total de proyectos: ${proyectos.length}`);
    
    // Contar proyectos por estado
    const estadosProyectos = {};
    proyectos.forEach(p => {
        estadosProyectos[p.status] = (estadosProyectos[p.status] || 0) + 1;
    });
    
    console.log('\nProyectos por estado:');
    Object.entries(estadosProyectos).forEach(([estado, count]) => {
        console.log(`  ${estado}: ${count}`);
    });
    
    // Obtener total de tareas
    let totalTareas = 0;
    let tareasCompletadas = 0;
    
    for (const proyecto of proyectos) {
        const resultTareas = await getTasksByProject(proyecto.id);
        if (resultTareas.success) {
            totalTareas += resultTareas.data.length;
            tareasCompletadas += resultTareas.data.filter(t => t.status === 'completed').length;
        }
    }
    
    console.log(`\nTotal de tareas: ${totalTareas}`);
    console.log(`Tareas completadas: ${tareasCompletadas}`);
    console.log(`Progreso global: ${Math.round((tareasCompletadas / totalTareas) * 100)}%`);
}

// Ejecutar
obtenerEstadisticas();
```

---

## 🎯 Ejemplos de Uso en la UI

### Renderizar Lista de Proyectos

```javascript
import { getAllProjects } from './services/projects.js';
import { renderProjects } from './components/projectCard.js';

async function cargarProyectos() {
    const projectsGrid = document.getElementById('projects-grid');
    
    // Mostrar loading
    projectsGrid.innerHTML = '<div>Cargando...</div>';
    
    const result = await getAllProjects();
    
    if (result.success) {
        renderProjects(result.data, projectsGrid);
    } else {
        projectsGrid.innerHTML = '<div>Error al cargar proyectos</div>';
    }
}

cargarProyectos();
```

### Crear Proyecto desde Formulario

```javascript
import { createProject } from './services/projects.js';

document.getElementById('project-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    
    const proyecto = {
        name: formData.get('name'),
        description: formData.get('description'),
        start_date: formData.get('start_date') || null,
        end_date: formData.get('end_date') || null,
        status: formData.get('status')
    };
    
    const result = await createProject(proyecto);
    
    if (result.success) {
        alert('¡Proyecto creado!');
        window.location.reload(); // Recargar para ver el nuevo proyecto
    } else {
        alert(`Error: ${result.error}`);
    }
});
```

---

## 🔒 Ejemplos de Seguridad

### Verificar Autenticación

```javascript
import { isAuthenticated, getCurrentUser } from './services/auth.js';

async function verificarAcceso() {
    const autenticado = await isAuthenticated();
    
    if (!autenticado) {
        // Redirigir a login
        window.location.href = '/login.html';
        return false;
    }
    
    const user = await getCurrentUser();
    console.log('Usuario actual:', user.email);
    
    return true;
}

// Usar al cargar la página
verificarAcceso();
```

### Proteger Operaciones

```javascript
import { isAuthenticated } from './services/auth.js';
import { deleteProject } from './services/projects.js';

async function eliminarProyectoSeguro(projectId) {
    // Verificar autenticación
    if (!await isAuthenticated()) {
        alert('Debes iniciar sesión');
        return;
    }
    
    // Confirmar acción
    if (!confirm('¿Seguro que quieres eliminar este proyecto?')) {
        return;
    }
    
    // Realizar operación
    const result = await deleteProject(projectId);
    
    if (result.success) {
        alert('Proyecto eliminado');
    } else {
        alert(`Error: ${result.error}`);
    }
}
```

---

## 💡 Tips y Mejores Prácticas

### 1. Siempre Verificar Errores

```javascript
const result = await getAllProjects();

if (!result.success) {
    console.error('Error:', result.error);
    // Mostrar mensaje al usuario
    return;
}

// Continuar con result.data
```

### 2. Usar Try-Catch para Seguridad Extra

```javascript
try {
    const result = await createProject(projectData);
    
    if (result.success) {
        console.log('Éxito:', result.data);
    } else {
        console.error('Error controlado:', result.error);
    }
} catch (error) {
    console.error('Error inesperado:', error);
}
```

### 3. Validar Datos Antes de Enviar

```javascript
function validarProyecto(proyecto) {
    if (!proyecto.name || proyecto.name.trim() === '') {
        return { valido: false, error: 'El nombre es requerido' };
    }
    
    if (proyecto.start_date && proyecto.end_date) {
        if (new Date(proyecto.end_date) < new Date(proyecto.start_date)) {
            return { valido: false, error: 'La fecha de fin debe ser posterior a la de inicio' };
        }
    }
    
    return { valido: true };
}

// Usar antes de crear
const validacion = validarProyecto(nuevoProyecto);
if (!validacion.valido) {
    alert(validacion.error);
    return;
}

const result = await createProject(nuevoProyecto);
```

---

## 🚀 ¡Listo para Usar!

Estos ejemplos cubren todos los casos de uso comunes. El código está listo y funcional.

**Siguiente paso:** Abre la aplicación y empieza a crear proyectos y tareas.

---

*Última actualización: Diciembre 2024*