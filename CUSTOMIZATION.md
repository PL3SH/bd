# 🎨 Guía de Personalización - Project Manager

Esta guía te ayudará a personalizar la aplicación según tus necesidades.

---

## 📋 Tabla de Contenidos

- [Colores y Tema](#colores-y-tema)
- [Estilos y Diseño](#estilos-y-diseño)
- [Estados y Prioridades](#estados-y-prioridades)
- [Textos e Idioma](#textos-e-idioma)
- [Funcionalidades Adicionales](#funcionalidades-adicionales)

---

## 🎨 Colores y Tema

### Cambiar Colores Principales

Los colores se definen en `src/index.html` en la configuración de Tailwind:

```javascript
// Ubicación: src/index.html (líneas 12-31)
tailwind.config = {
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#eff6ff',   // Más claro
                    100: '#dbeafe',
                    200: '#bfdbfe',
                    300: '#93c5fd',
                    400: '#60a5fa',
                    500: '#3b82f6',  // Color base
                    600: '#2563eb',  // Color principal (botones)
                    700: '#1d4ed8',  // Hover
                    800: '#1e40af',
                    900: '#1e3a8a',  // Más oscuro
                },
            },
        }
    }
}
```

### Ejemplos de Paletas de Colores

#### Verde (Tema Profesional)
```javascript
primary: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',  // ← Color principal
    700: '#15803d',
    800: '#166534',
    900: '#14532d',
}
```

#### Morado (Tema Creativo)
```javascript
primary: {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    300: '#d8b4fe',
    400: '#c084fc',
    500: '#a855f7',
    600: '#9333ea',  // ← Color principal
    700: '#7e22ce',
    800: '#6b21a8',
    900: '#581c87',
}
```

#### Naranja (Tema Energético)
```javascript
primary: {
    50: '#fff7ed',
    100: '#ffedd5',
    200: '#fed7aa',
    300: '#fdba74',
    400: '#fb923c',
    500: '#f97316',
    600: '#ea580c',  // ← Color principal
    700: '#c2410c',
    800: '#9a3412',
    900: '#7c2d12',
}
```

---

## 🎨 Estilos y Diseño

### Cambiar Fuente

En `src/index.html`, modifica el enlace de Google Fonts:

```html
<!-- Línea 38 - Cambiar fuente -->
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">

<!-- Luego actualiza el style (línea 41) -->
<style>
    body {
        font-family: 'Poppins', sans-serif;
    }
</style>
```

Fuentes recomendadas:
- **Roboto**: Moderna y legible
- **Poppins**: Redondeada y amigable
- **Montserrat**: Elegante y profesional
- **Open Sans**: Clásica y versátil
- **Raleway**: Minimalista

### Personalizar Componentes

#### Cambiar bordes de las tarjetas

En `src/js/components/projectCard.js` (línea 31):

```javascript
// Original: rounded-lg
return `
    <div class="bg-white rounded-xl shadow-md ...">
    </div>
`;

// Opciones:
// rounded-none   - Sin bordes redondeados
// rounded-sm     - Poco redondeado
// rounded        - Normal
// rounded-lg     - Redondeado (default)
// rounded-xl     - Muy redondeado
// rounded-2xl    - Extra redondeado
// rounded-full   - Completamente redondeado
```

#### Cambiar sombras

```javascript
// Sombras disponibles:
shadow-sm    // Sombra pequeña
shadow       // Sombra normal
shadow-md    // Sombra media (default)
shadow-lg    // Sombra grande
shadow-xl    // Sombra extra grande
shadow-2xl   // Sombra máxima
```

### Cambiar espaciado

En `src/index.html` y componentes:

```javascript
// Padding (p-X)
p-4   // Padding pequeño
p-6   // Padding medio (default en tarjetas)
p-8   // Padding grande

// Margin (m-X, mb-X, mt-X, etc.)
mb-4  // Margin bottom pequeño
mb-6  // Margin bottom medio
mb-8  // Margin bottom grande

// Gap (espacio entre elementos)
gap-4  // Gap pequeño
gap-6  // Gap medio (default)
gap-8  // Gap grande
```

---

## 🏷️ Estados y Prioridades

### Agregar Nuevos Estados

1. **En Supabase**, modifica el ENUM:

```sql
-- Agregar nuevo estado al tipo ENUM
ALTER TYPE public.status_enum ADD VALUE 'archived';
ALTER TYPE public.status_enum ADD VALUE 'on_hold';
```

2. **En el código**, actualiza `src/js/utils/helpers.js`:

```javascript
// Línea 59 - Agregar etiquetas
export const getStatusLabel = (status) => {
    const statusLabels = {
        'active': 'Activo',
        'in_progress': 'En Progreso',
        'paused': 'Pausado',
        'under_review': 'En Revisión',
        'cancelled': 'Cancelado',
        'completed': 'Completado',
        'archived': 'Archivado',      // ← Nuevo
        'on_hold': 'En Espera'         // ← Nuevo
    };
    return statusLabels[status] || status;
};

// Línea 76 - Agregar colores
export const getStatusBadgeClass = (status) => {
    const statusClasses = {
        'active': 'bg-green-100 text-green-800',
        'in_progress': 'bg-blue-100 text-blue-800',
        'paused': 'bg-yellow-100 text-yellow-800',
        'under_review': 'bg-purple-100 text-purple-800',
        'cancelled': 'bg-gray-100 text-gray-800',
        'completed': 'bg-green-100 text-green-800',
        'archived': 'bg-gray-100 text-gray-600',    // ← Nuevo
        'on_hold': 'bg-orange-100 text-orange-800'  // ← Nuevo
    };
    return statusClasses[status] || 'bg-gray-100 text-gray-800';
};
```

3. **Actualizar formularios** en `src/js/views/projectModal.js` y `taskModal.js`:

```javascript
// Agregar opciones en el select (línea 120+)
<select id="project-status" name="status">
    <option value="active">Activo</option>
    <option value="in_progress">En Progreso</option>
    <option value="paused">Pausado</option>
    <option value="under_review">En Revisión</option>
    <option value="completed">Completado</option>
    <option value="cancelled">Cancelado</option>
    <option value="archived">Archivado</option>      <!-- Nuevo -->
    <option value="on_hold">En Espera</option>       <!-- Nuevo -->
</select>
```

### Cambiar Prioridades

Similar a los estados, modifica:

1. `ALTER TYPE public.priority_enum ADD VALUE 'urgent';` en Supabase
2. `getPriorityLabel()` en `helpers.js`
3. `getPriorityBadgeClass()` en `helpers.js`
4. Formularios de tareas

---

## 🌐 Textos e Idioma

### Cambiar Títulos y Mensajes

#### Títulos principales

En `src/index.html`:

```html
<!-- Línea 7 - Título de la página -->
<title>Mi Gestor de Proyectos</title>

<!-- Línea 51 - Título del navbar -->
<h1 class="text-xl font-bold text-primary-600">Mi App</h1>

<!-- Línea 194 - Título del dashboard -->
<h2 class="text-3xl font-bold text-gray-900">Mis Proyectos</h2>
```

#### Mensajes de éxito/error

En cada servicio (`auth.js`, `projects.js`, `tasks.js`):

```javascript
// Cambiar mensajes en español
return {
    success: false,
    error: 'No se pudo crear el proyecto'  // ← Personalizar
};
```

#### Botones

Buscar y reemplazar textos de botones en:
- `src/index.html`
- `src/js/views/projectModal.js`
- `src/js/views/taskModal.js`
- `src/js/components/projectCard.js`
- `src/js/components/taskCard.js`

### Traducir a Inglés

Ejemplo en `src/js/utils/helpers.js`:

```javascript
export const getStatusLabel = (status) => {
    const statusLabels = {
        'active': 'Active',
        'in_progress': 'In Progress',
        'paused': 'Paused',
        'under_review': 'Under Review',
        'cancelled': 'Cancelled',
        'completed': 'Completed'
    };
    return statusLabels[status] || status;
};
```

---

## 🔧 Funcionalidades Adicionales

### Agregar Logo

1. Coloca tu logo en `src/assets/logo.svg` o `logo.png`

2. Modifica el navbar en `src/index.html`:

```html
<!-- Línea 50-52 -->
<div class="flex items-center">
    <img src="./assets/logo.svg" alt="Logo" class="h-8 w-8 mr-3">
    <h1 class="text-xl font-bold text-primary-600">Project Manager</h1>
</div>
```

### Agregar Filtros en Dashboard

En `src/index.html`, después de la línea 194:

```html
<div class="flex items-center justify-between mb-8">
    <h2 class="text-3xl font-bold text-gray-900">Mis Proyectos</h2>
    
    <!-- Filtros -->
    <div class="flex items-center gap-4">
        <select id="status-filter" class="px-4 py-2 border border-gray-300 rounded-lg">
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="in_progress">En Progreso</option>
            <option value="completed">Completados</option>
        </select>
        
        <button id="create-project-btn" class="px-6 py-3 bg-primary-600...">
            Nuevo Proyecto
        </button>
    </div>
</div>
```

Luego en `src/js/main.js`, agrega el event listener:

```javascript
// Después de setupEventListeners()
const statusFilter = document.getElementById('status-filter');
statusFilter?.addEventListener('change', async (e) => {
    const status = e.target.value;
    if (status === 'all') {
        await loadDashboard();
    } else {
        const result = await ProjectsService.getProjectsByStatus(status);
        if (result.success) {
            const elements = UI.getElements();
            renderProjects(result.data, elements.projectsGrid);
        }
    }
});
```

### Agregar Búsqueda

```html
<!-- En src/index.html, después del título -->
<div class="mb-6">
    <input
        type="text"
        id="search-projects"
        placeholder="Buscar proyectos..."
        class="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg"
    >
</div>
```

JavaScript:

```javascript
import { debounce } from './utils/helpers.js';

const searchInput = document.getElementById('search-projects');
searchInput?.addEventListener('input', debounce(async (e) => {
    const searchTerm = e.target.value;
    if (searchTerm.trim()) {
        const result = await ProjectsService.searchProjects(searchTerm);
        if (result.success) {
            const elements = UI.getElements();
            renderProjects(result.data, elements.projectsGrid);
        }
    } else {
        await loadDashboard();
    }
}, 500));
```

### Agregar Estadísticas

En `src/index.html`, antes de los proyectos:

```html
<!-- Dashboard Stats -->
<div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
    <div class="bg-white rounded-lg shadow-md p-6">
        <div class="text-3xl font-bold text-primary-600" id="total-projects">0</div>
        <div class="text-gray-600 mt-2">Total Proyectos</div>
    </div>
    
    <div class="bg-white rounded-lg shadow-md p-6">
        <div class="text-3xl font-bold text-blue-600" id="active-projects">0</div>
        <div class="text-gray-600 mt-2">Activos</div>
    </div>
    
    <div class="bg-white rounded-lg shadow-md p-6">
        <div class="text-3xl font-bold text-yellow-600" id="progress-projects">0</div>
        <div class="text-gray-600 mt-2">En Progreso</div>
    </div>
    
    <div class="bg-white rounded-lg shadow-md p-6">
        <div class="text-3xl font-bold text-green-600" id="completed-projects">0</div>
        <div class="text-gray-600 mt-2">Completados</div>
    </div>
</div>
```

JavaScript para actualizar stats:

```javascript
const updateStats = (projects) => {
    document.getElementById('total-projects').textContent = projects.length;
    document.getElementById('active-projects').textContent = 
        projects.filter(p => p.status === 'active').length;
    document.getElementById('progress-projects').textContent = 
        projects.filter(p => p.status === 'in_progress').length;
    document.getElementById('completed-projects').textContent = 
        projects.filter(p => p.status === 'completed').length;
};

// Llamar después de cargar proyectos
updateStats(appState.projects);
```

### Modo Oscuro

Agregar toggle en navbar:

```html
<button id="dark-mode-toggle" class="p-2 rounded-lg hover:bg-gray-100">
    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
              d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
    </svg>
</button>
```

JavaScript:

```javascript
const darkModeToggle = document.getElementById('dark-mode-toggle');
darkModeToggle?.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('darkMode', 
        document.documentElement.classList.contains('dark'));
});

// Cargar preferencia
if (localStorage.getItem('darkMode') === 'true') {
    document.documentElement.classList.add('dark');
}
```

---

## 🎯 Tips de Personalización

1. **Usa las Developer Tools**: F12 para experimentar con CSS en tiempo real
2. **Guarda cambios incrementalmente**: Haz commits pequeños
3. **Prueba en diferentes dispositivos**: Asegúrate de que sea responsivo
4. **Mantén consistencia**: Usa los mismos estilos en toda la app
5. **Documenta cambios**: Anota qué personalizaste y dónde

---

## 📚 Recursos Adicionales

- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Tailwind Color Generator](https://uicolors.app/)
- [Google Fonts](https://fonts.google.com/)
- [Heroicons](https://heroicons.com/) - Iconos SVG
- [Coolors](https://coolors.co/) - Paletas de colores

---

¡Personaliza la aplicación y hazla tuya! 🎨