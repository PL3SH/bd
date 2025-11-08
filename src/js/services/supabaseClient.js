// src/js/services/supabaseClient.js

/**
 * Configuración del cliente de Supabase
 *
 * INSTRUCCIONES:
 * 1. Reemplaza SUPABASE_URL con la URL de tu proyecto Supabase
 * 2. Reemplaza SUPABASE_ANON_KEY con tu clave anónima (anon/public key)
 *
 * Puedes encontrar estos valores en:
 * Dashboard de Supabase > Settings > API
 */

const SUPABASE_URL = "https://lwkhsfipzflyggxyiqjb.supabase.co"; // Ejemplo: https://xxxxxxxxxxxxx.supabase.co
const SUPABASE_ANON_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx3a2hzZmlwemZseWdneHlpcWpiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyNTkyODAsImV4cCI6MjA3NzgzNTI4MH0.CemX5Kliniy7GgoArksTfKm5NMIgA1-FSrA4KNK6ap8"; // Tu clave pública/anónima

// Validación de configuración
if (SUPABASE_URL === 'https://lwkhsfipzflyggxyiqjb.supabase.co' || SUPABASE_ANON_KEY === 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx3a2hzZmlwemZseWdneHlpcWpiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyNTkyODAsImV4cCI6MjA3NzgzNTI4MH0.CemX5Kliniy7GgoArksTfKm5NMIgA1-FSrA4KNK6ap8') {
    console.error('⚠️ ERROR: Debes configurar las credenciales de Supabase en supabaseClient.js');
    console.error('📝 Obtén tus credenciales en: https://app.supabase.com/project/_/settings/api');
}

// Crear instancia del cliente de Supabase
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        storage: window.localStorage, // Guardar sesión en localStorage
    },
});

/**
 * Obtener el usuario actual autenticado
 * @returns {Object|null} Usuario actual o null si no hay sesión
 */
export const getCurrentUser = async () => {
    try {
        const {
            data: { user },
            error,
        } = await supabase.auth.getUser();

        if (error) {
            console.error("Error al obtener usuario:", error);
            return null;
        }

        return user;
    } catch (error) {
        console.error("Error en getCurrentUser:", error);
        return null;
    }
};

/**
 * Obtener la sesión actual
 * @returns {Object|null} Sesión actual o null
 */
export const getSession = async () => {
    try {
        const {
            data: { session },
            error,
        } = await supabase.auth.getSession();

        if (error) {
            console.error("Error al obtener sesión:", error);
            return null;
        }

        return session;
    } catch (error) {
        console.error("Error en getSession:", error);
        return null;
    }
};

/**
 * Verificar si hay un usuario autenticado
 * @returns {boolean} true si hay un usuario autenticado
 */
export const isAuthenticated = async () => {
    const session = await getSession();
    return session !== null;
};

/**
 * Escuchar cambios en el estado de autenticación
 * @param {Function} callback - Función que se ejecuta cuando cambia el estado de auth
 */
export const onAuthStateChange = (callback) => {
    return supabase.auth.onAuthStateChange((event, session) => {
        callback(event, session);
    });
};

// Exportar el cliente de Supabase como default
export default supabase;
