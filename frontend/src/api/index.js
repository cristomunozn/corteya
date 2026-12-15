import { demoApi } from './demo/demoApi';
import { httpApi } from './http';

/** VITE_DEMO=true: la app funciona sin servidor, con datos de ejemplo en el navegador. */
export const ES_DEMO = import.meta.env.VITE_DEMO === 'true';

export const api = ES_DEMO ? demoApi : httpApi;

export { ApiError } from './errores';

/* ---------- Sesión del panel (credenciales HTTP Basic en sessionStorage) ---------- */
const CLAVE_SESION = 'corteya.sesion';

function base64(texto) {
  const bytes = new TextEncoder().encode(texto);
  return btoa(String.fromCharCode(...bytes));
}

export const sesion = {
  obtener: () => sessionStorage.getItem(CLAVE_SESION),

  /** Comprueba las credenciales contra la API y, si son correctas, las guarda para esta pestaña. */
  async iniciar(usuario, password) {
    const auth = 'Basic ' + base64(`${usuario}:${password}`);
    await api.admin.sesion(auth);
    sessionStorage.setItem(CLAVE_SESION, auth);
    return auth;
  },

  cerrar: () => sessionStorage.removeItem(CLAVE_SESION),
};
