import { ApiError } from './errores';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';

/*
 * El servidor gratuito se duerme cuando no se usa y tarda en despertar. Si un pedido demora
 * más de LENTO_MS avisamos a la interfaz (ver AvisoLento en App.jsx).
 */
const LENTO_MS = 3000;
let pendientesLentos = 0;
const oyentes = new Set();
const avisar = () => oyentes.forEach((f) => f(pendientesLentos > 0));

export function alCambiarLentitud(f) {
  oyentes.add(f);
  return () => oyentes.delete(f);
}

async function pedir(ruta, { method = 'GET', body, auth } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) headers.Authorization = auth;

  let lento = false;
  const temporizador = setTimeout(() => {
    lento = true;
    pendientesLentos++;
    avisar();
  }, LENTO_MS);

  let res;
  try {
    res = await fetch(API_URL + ruta, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'No pudimos conectar con el servidor. Intenta de nuevo en unos segundos.');
  } finally {
    clearTimeout(temporizador);
    if (lento) {
      pendientesLentos--;
      avisar();
    }
  }
  const datos = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, datos?.error ?? `Error ${res.status}`, datos?.campos);
  return datos;
}

const q = (params) => new URLSearchParams(params).toString();

/** Cliente de la API Spring Boot. */
export const httpApi = {
  servicios: () => pedir('/servicios'),
  barberos: () => pedir('/barberos'),
  disponibilidad: (barberoId, servicioId, fecha) => pedir(`/disponibilidad?${q({ barberoId, servicioId, fecha })}`),
  reservar: (datos) => pedir('/reservas', { method: 'POST', body: datos }),
  buscarReserva: (codigo) => pedir(`/reservas/${encodeURIComponent(codigo)}`),
  cancelarReserva: (codigo) => pedir(`/reservas/${encodeURIComponent(codigo)}/cancelar`, { method: 'POST' }),

  admin: {
    sesion: (auth) => pedir('/admin/sesion', { auth }),
    agenda: (auth, fecha) => pedir(`/admin/agenda?${q({ fecha })}`, { auth }),
    cambiarEstado: (auth, id, estado) => pedir(`/admin/citas/${id}`, { method: 'PATCH', body: { estado }, auth }),
    estadisticas: (auth, mes) => pedir(`/admin/estadisticas?${q({ mes })}`, { auth }),
  },
};
