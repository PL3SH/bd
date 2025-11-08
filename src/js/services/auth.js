// src/js/services/auth.js

import supabase from './supabaseClient.js';

/**
 * Servicio de autenticación
 * Maneja login, registro y cierre de sesión con Supabase
 */

/**
 * Registrar un nuevo usuario
 * @param {string} email - Email del usuario
 * @param {string} password - Contraseña del usuario
 * @returns {Object} { success: boolean, user: Object|null, error: string|null }
 */
export const register = async (email, password) => {
    try {
        const { data, error } = await supabase.auth.signUp({
            email: email,
            password: password,
        });

        if (error) {
            console.error('Error en registro:', error);
            return {
                success: false,
                user: null,
                error: error.message || 'Error al registrar usuario'
            };
        }

        // Supabase puede requerir confirmación de email
        // Si está configurado así, data.user existirá pero session puede ser null
        console.log('Usuario registrado exitosamente:', data.user);

        // Guardar JWT en localStorage si existe la sesión
        if (data.session) {
            localStorage.setItem('supabase_token', data.session.access_token);
            localStorage.setItem('supabase_refresh_token', data.session.refresh_token);
        }

        return {
            success: true,
            user: data.user,
            session: data.session,
            error: null
        };

    } catch (error) {
        console.error('Excepción en register:', error);
        return {
            success: false,
            user: null,
            error: 'Error inesperado al registrar usuario'
        };
    }
};

/**
 * Iniciar sesión con email y contraseña
 * @param {string} email - Email del usuario
 * @param {string} password - Contraseña del usuario
 * @returns {Object} { success: boolean, user: Object|null, error: string|null }
 */
export const login = async (email, password) => {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password,
        });

        if (error) {
            console.error('Error en login:', error);
            return {
                success: false,
                user: null,
                error: error.message || 'Credenciales inválidas'
            };
        }

        console.log('Login exitoso:', data.user);

        // Guardar JWT en localStorage
        if (data.session) {
            localStorage.setItem('supabase_token', data.session.access_token);
            localStorage.setItem('supabase_refresh_token', data.session.refresh_token);
            localStorage.setItem('user_email', data.user.email);
        }

        return {
            success: true,
            user: data.user,
            session: data.session,
            error: null
        };

    } catch (error) {
        console.error('Excepción en login:', error);
        return {
            success: false,
            user: null,
            error: 'Error inesperado al iniciar sesión'
        };
    }
};

/**
 * Cerrar sesión del usuario actual
 * @returns {Object} { success: boolean, error: string|null }
 */
export const logout = async () => {
    try {
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error('Error en logout:', error);
            return {
                success: false,
                error: error.message || 'Error al cerrar sesión'
            };
        }

        // Limpiar tokens del localStorage
        localStorage.removeItem('supabase_token');
        localStorage.removeItem('supabase_refresh_token');
        localStorage.removeItem('user_email');

        console.log('Sesión cerrada exitosamente');

        return {
            success: true,
            error: null
        };

    } catch (error) {
        console.error('Excepción en logout:', error);
        return {
            success: false,
            error: 'Error inesperado al cerrar sesión'
        };
    }
};

/**
 * Verificar si el usuario está autenticado
 * @returns {boolean} true si hay una sesión activa
 */
export const isAuthenticated = async () => {
    try {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
            console.error('Error al verificar autenticación:', error);
            return false;
        }

        return session !== null;
    } catch (error) {
        console.error('Excepción en isAuthenticated:', error);
        return false;
    }
};

/**
 * Obtener el usuario actual
 * @returns {Object|null} Usuario actual o null
 */
export const getCurrentUser = async () => {
    try {
        const { data: { user }, error } = await supabase.auth.getUser();

        if (error) {
            console.error('Error al obtener usuario actual:', error);
            return null;
        }

        return user;
    } catch (error) {
        console.error('Excepción en getCurrentUser:', error);
        return null;
    }
};

/**
 * Obtener la sesión actual
 * @returns {Object|null} Sesión actual o null
 */
export const getSession = async () => {
    try {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
            console.error('Error al obtener sesión:', error);
            return null;
        }

        return session;
    } catch (error) {
        console.error('Excepción en getSession:', error);
        return null;
    }
};

/**
 * Refrescar el token de acceso
 * @returns {Object} { success: boolean, session: Object|null, error: string|null }
 */
export const refreshSession = async () => {
    try {
        const { data, error } = await supabase.auth.refreshSession();

        if (error) {
            console.error('Error al refrescar sesión:', error);
            return {
                success: false,
                session: null,
                error: error.message
            };
        }

        // Actualizar tokens en localStorage
        if (data.session) {
            localStorage.setItem('supabase_token', data.session.access_token);
            localStorage.setItem('supabase_refresh_token', data.session.refresh_token);
        }

        return {
            success: true,
            session: data.session,
            error: null
        };

    } catch (error) {
        console.error('Excepción en refreshSession:', error);
        return {
            success: false,
            session: null,
            error: 'Error inesperado al refrescar sesión'
        };
    }
};
