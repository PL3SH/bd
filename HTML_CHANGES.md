# 🔧 CAMBIOS ESPECÍFICOS EN EL HTML

## 📝 Instrucciones

Abre `src/index.html` y realiza los siguientes cambios:

---

## CAMBIO 1: Añadir el CSS Bauhaus (Línea ~39)

**DESPUÉS DE:**
```html
<link href="https://fonts.googleapis.com/css2?family=Work+Sans:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

**AÑADIR:**
```html
<!-- Bauhaus Retro Stylesheet -->
<link rel="stylesheet" href="./css/bauhaus-retro.css">
```

---

## CAMBIO 2: Actualizar Body Tag (Línea ~75)

**CAMBIAR DE:**
```html
<body class="bg-gray-50 text-gray-900">
```

**A:**
```html
<body class="text-apple-800">
```

---

## CAMBIO 3: Navbar Completo (Líneas ~77-92)

**REEMPLAZAR TODO EL <nav> POR:**
```html
<!-- Navbar - Bauhaus Style -->
<nav id="navbar" class="navbar-bauhaus hidden">
    <div class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div class="flex items-center justify-between h-20">
            <div class="flex items-center gap-4">
                <!-- Bauhaus Geometric Logo -->
                <div class="flex items-center gap-3">
                    <div class="relative w-10 h-10">
                        <div class="absolute inset-0 bg-bauhaus-red bauhaus-circle"></div>
                        <div class="absolute inset-0 bg-bauhaus-blue" style="clip-path: polygon(50% 0%, 100% 100%, 0% 100%);"></div>
                    </div>
                    <h1 class="text-2xl font-black text-apple-900 tracking-tight">
                        PROJECT<span class="text-bauhaus-red">.</span>STUDIO
                    </h1>
                </div>
            </div>
            <div class="flex items-center gap-6">
                <div class="flex items-center gap-3">
                    <div class="w-2 h-2 bg-bauhaus-yellow bauhaus-circle"></div>
                    <span id="user-email" class="text-sm font-medium text-apple-600"></span>
                </div>
                <button id="logout-btn" class="btn-bauhaus btn-bauhaus-dark">
                    Cerrar Sesión
                </button>
            </div>
        </div>
    </div>
</nav>
```

---

## CAMBIO 4: Login Container (Línea ~100)

**CAMBIAR:**
```html
<div id="login-container" class="bg-white rounded-lg shadow-xl p-8">
```

**A:**
```html
<div id="login-container" class="card-bauhaus p-10 bauhaus-shadow-lg max-w-md w-full">
```

---

## CAMBIO 5: Login Header (Líneas ~101-104)

**CAMBIAR:**
```html
<div class="text-center mb-8">
    <h2 class="text-3xl font-bold text-gray-900">Iniciar Sesión</h2>
    <p class="text-gray-600 mt-2">Gestiona tus proyectos de manera eficiente</p>
</div>
```

**A:**
```html
<div class="text-center mb-10">
    <div class="flex justify-center gap-2 mb-4">
        <div class="w-3 h-3 bg-bauhaus-red bauhaus-circle"></div>
        <div class="w-3 h-3 bg-bauhaus-blue bauhaus-square"></div>
        <div class="w-3 h-3 bg-bauhaus-yellow bauhaus-circle"></div>
    </div>
    <h2 class="text-4xl font-black text-apple-900 tracking-tight uppercase mb-3">Iniciar<span class="text-bauhaus-red">.</span>Sesión</h2>
    <p class="text-apple-600 font-medium">Gestiona tus proyectos de manera eficiente</p>
</div>
```

---

## CAMBIO 6: Login Form (Líneas ~106-130)

**REEMPLAZAR COMPLETAMENTE EL FORM POR:**
```html
<form id="login-form" class="form-bauhaus space-y-6">
    <div class="accent-line-blue">
        <label for="login-email">Email</label>
        <input
            type="email"
            id="login-email"
            name="email"
            required
            placeholder="tu@email.com"
        >
    </div>

    <div class="accent-line-red">
        <label for="login-password">Contraseña</label>
        <input
            type="password"
            id="login-password"
            name="password"
            required
            placeholder="••••••••"
        >
    </div>

    <div id="login-error" class="hidden text-bauhaus-red text-sm text-center p-4 bg-red-50 border-l-4 border-bauhaus-red bauhaus-square font-bold uppercase tracking-wider"></div>

    <button type="submit" class="btn-bauhaus btn-bauhaus-primary w-full">
        <span>Iniciar Sesión</span>
    </button>
</form>
```

---

## CAMBIO 7: Show Register Button (Líneas ~132-138)

**CAMBIAR:**
```html
<div class="mt-6 text-center">
    <p class="text-sm text-gray-600">
        ¿No tienes cuenta?
        <button id="show-register" class="text-primary-600 hover:text-primary-700 font-medium">
            Regístrate aquí
        </button>
    </p>
</div>
```

**A:**
```html
<div class="mt-8 text-center">
    <p class="text-sm text-apple-600 font-medium">
        ¿No tienes cuenta?
        <button id="show-register" class="text-bauhaus-blue hover:text-bauhaus-red font-bold uppercase tracking-wider transition-colors">
            Regístrate aquí
        </button>
    </p>
</div>
```

---

## CAMBIO 8: Register Container (Línea ~143)

**CAMBIAR:**
```html
<div id="register-container" class="bg-white rounded-lg shadow-xl p-8 hidden">
```

**A:**
```html
<div id="register-container" class="card-bauhaus p-10 bauhaus-shadow-lg max-w-md w-full hidden">
```

---

## CAMBIO 9: Register Form (Similar al Login)

**REEMPLAZAR EL FORM DE REGISTRO CON:**
```html
<form id="register-form" class="form-bauhaus space-y-6">
    <div class="accent-line-yellow">
        <label for="register-email">Email</label>
        <input
            type="email"
            id="register-email"
            name="email"
            required
            placeholder="tu@email.com"
        >
    </div>

    <div class="accent-line-blue">
        <label for="register-password">Contraseña</label>
        <input
            type="password"
            id="register-password"
            name="password"
            required
            minlength="6"
            placeholder="••••••••"
        >
        <p class="text-xs text-apple-500 mt-2 font-medium">Mínimo 6 caracteres</p>
    </div>

    <div class="accent-line-red">
        <label for="register-password-confirm">Confirmar Contraseña</label>
        <input
            type="password"
            id="register-password-confirm"
            name="password-confirm"
            required
            minlength="6"
            placeholder="••••••••"
        >
    </div>

    <div id="register-error" class="hidden text-bauhaus-red text-sm text-center p-4 bg-red-50 border-l-4 border-bauhaus-red bauhaus-square font-bold uppercase tracking-wider"></div>

    <button type="submit" class="btn-bauhaus btn-bauhaus-primary w-full">
        <span>Crear Cuenta</span>
    </button>
</form>
```

---

## CAMBIO 10: Dashboard Container (Línea ~191)

**CAMBIAR:**
```html
<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
```

**A:**
```html
<div class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12">
```

---

## CAMBIO 11: Dashboard Header (Líneas ~192-201)

**REEMPLAZAR:**
```html
<div class="flex items-center justify-between mb-8">
    <h2 class="text-3xl font-bold text-gray-900">Mis Proyectos</h2>
    <button id="create-project-btn" class="px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
        </svg>
        Nuevo Proyecto
    </button>
</div>
```

**POR:**
```html
<div class="flex items-center justify-between mb-12 relative">
    <div class="flex items-center gap-4">
        <div class="flex gap-2">
            <div class="w-3 h-3 bg-bauhaus-red bauhaus-circle"></div>
            <div class="w-3 h-3 bg-bauhaus-blue bauhaus-square"></div>
            <div class="w-3 h-3 bg-bauhaus-yellow bauhaus-circle"></div>
        </div>
        <h2 class="text-5xl font-black text-apple-900 tracking-tight">
            MIS<span class="text-bauhaus-red">.</span>PROYECTOS
        </h2>
    </div>
    <button id="create-project-btn" class="btn-bauhaus btn-bauhaus-primary bauhaus-shadow-sm flex items-center gap-3">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="3">
            <path stroke-linecap="square" stroke-linejoin="miter" d="M12 4v16m8-8H4"></path>
        </svg>
        <span>Nuevo Proyecto</span>
    </button>
</div>
```

---

## CAMBIO 12: Projects Loading (Líneas ~203-206)

**CAMBIAR:**
```html
<div id="projects-loading" class="text-center py-12">
    <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-primary-600"></div>
    <p class="text-gray-600 mt-4">Cargando proyectos...</p>
</div>
```

**A:**
```html
<div id="projects-loading" class="text-center py-20">
    <div class="loading-bauhaus mx-auto"></div>
    <p class="text-apple-600 mt-6 font-bold uppercase tracking-wider text-sm">Cargando proyectos...</p>
</div>
```

---

## CAMBIO 13: Projects Empty State (Líneas ~208-213)

**CAMBIAR:**
```html
<div id="projects-empty" class="hidden text-center py-12">
    <svg class="mx-auto h-24 w-24 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"></path>
    </svg>
    <h3 class="mt-4 text-xl font-medium text-gray-900">No hay proyectos</h3>
    <p class="mt-2 text-gray-600">Comienza creando tu primer proyecto</p>
</div>
```

**A:**
```html
<div id="projects-empty" class="hidden text-center py-20">
    <div class="w-24 h-24 mx-auto mb-6 relative">
        <div class="absolute inset-0 bg-bauhaus-red bauhaus-circle opacity-20"></div>
        <div class="absolute inset-0 bg-bauhaus-blue bauhaus-square opacity-20 transform rotate-45"></div>
        <div class="absolute inset-0 bg-bauhaus-yellow opacity-20" style="clip-path: polygon(50% 0%, 0% 100%, 100% 100%);"></div>
    </div>
    <h3 class="text-2xl font-black text-apple-900 mb-3 uppercase tracking-tight">No hay proyectos</h3>
    <p class="text-apple-600 font-medium">Comienza creando tu primer proyecto</p>
</div>
```

---

## CAMBIO 14: Projects Grid Container (Línea ~216)

**CAMBIAR:**
```html
<div id="projects-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
```

**A:**
```html
<div id="projects-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
```

---

## CAMBIO 15: Back Button in Project Detail (Línea ~224)

**CAMBIAR:**
```html
<button id="back-to-projects" class="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2">
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
    </svg>
    Volver a proyectos
</button>
```

**A:**
```html
<button id="back-to-projects" class="flex items-center gap-2 px-6 py-3 bauhaus-square bg-apple-100 hover:bg-bauhaus-blue hover:text-white text-apple-900 font-bold uppercase tracking-wider transition-all bauhaus-shadow-sm hover:translate-x-[-2px] hover:translate-y-[-2px]">
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="3">
        <path stroke-linecap="square" stroke-linejoin="miter" d="M15 19l-7-7 7-7"></path>
    </svg>
    <span>Volver</span>
</button>
```

---

## CAMBIO 16: Create Task Button (Líneas ~242-247)

**CAMBIAR:**
```html
<button id="create-task-btn" class="px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2">
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
    </svg>
    Nueva Tarea
</button>
```

**A:**
```html
<button id="create-task-btn" class="btn-bauhaus btn-bauhaus-secondary bauhaus-shadow-sm flex items-center gap-3">
    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="3">
        <path stroke-linecap="square" stroke-linejoin="miter" d="M12 4v16m8-8H4"></path>
    </svg>
    <span>Nueva Tarea</span>
</button>
```

---

## CAMBIO 17: Tasks Loading (Similar a Projects)

**CAMBIAR:**
```html
<div id="tasks-loading" class="text-center py-12">
    <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-primary-600"></div>
    <p class="text-gray-600 mt-4">Cargando tareas...</p>
</div>
```

**A:**
```html
<div id="tasks-loading" class="text-center py-20">
    <div class="loading-bauhaus mx-auto"></div>
    <p class="text-apple-600 mt-6 font-bold uppercase tracking-wider text-sm">Cargando tareas...</p>
</div>
```

---

## CAMBIO 18: Tasks Empty State

**CAMBIAR:**
```html
<div id="tasks-empty" class="hidden text-center py-12 bg-white rounded-lg shadow-md">
    <svg class="mx-auto h-24 w-24 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
    </svg>
    <h3 class="mt-4 text-xl font-medium text-gray-900">No hay tareas</h3>
    <p class="mt-2 text-gray-600">Comienza creando tu primera tarea</p>
</div>
```

**A:**
```html
<div id="tasks-empty" class="hidden text-center py-20 card-bauhaus">
    <div class="w-20 h-20 mx-auto mb-6 relative">
        <div class="absolute inset-0 bg-bauhaus-yellow bauhaus-square opacity-20"></div>
        <div class="absolute inset-0 bg-bauhaus-blue bauhaus-circle opacity-20"></div>
    </div>
    <h3 class="text-2xl font-black text-apple-900 mb-3 uppercase tracking-tight">No hay tareas</h3>
    <p class="text-apple-600 font-medium">Comienza creando tu primera tarea</p>
</div>
```

---

## CAMBIO 19: Tasks List Container (Línea ~270)

**CAMBIAR:**
```html
<div id="tasks-list" class="space-y-4">
```

**A:**
```html
<div id="tasks-list" class="space-y-6">
```

---

## ✅ RESUMEN RÁPIDO

1. Añadir `<link>` del CSS Bauhaus después de Google Fonts
2. Cambiar clase del `<body>`
3. Actualizar `<nav>` completo
4. Actualizar formularios con clase `form-bauhaus`
5. Cambiar todos los botones a `btn-bauhaus`
6. Actualizar loading states con `loading-bauhaus`
7. Actualizar empty states con formas geométricas
8. Cambiar espaciados (py-8 → py-12, gap-6 → gap-8)
9. Actualizar textos: font-bold → font-black, añadir uppercase

---

## 🎯 ORDEN RECOMENDADO

1. **Primero**: Añade el CSS (Cambio 1)
2. **Segundo**: Cambia el body (Cambio 2)
3. **Tercero**: Actualiza navbar (Cambio 3)
4. **Cuarto**: Actualiza formularios (Cambios 4-9)
5. **Quinto**: Actualiza dashboard (Cambios 10-14)
6. **Sexto**: Actualiza project detail (Cambios 15-19)
7. **Finalmente**: Recarga y prueba ✨

---

## 💾 BACKUP

Si algo sale mal, tienes el backup en:
- `src/index-backup.html`

Para restaurar:
```bash
cp src/index-backup.html src/index.html
```

---

¡Listo! Con estos cambios tendrás el diseño Bauhaus completo 🎨