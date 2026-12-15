import { parseFecha } from '../api/demo/reglas';

export const dinero = (n) => '$' + Math.round(n).toLocaleString('es-CL');

const capitalizar = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** '2026-12-16' → 'Miércoles 16 de diciembre' */
export const fechaLarga = (iso) =>
  capitalizar(parseFecha(iso).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' }));

/** '2026-12-16T10:30:00' → '10:30' */
export const hora = (fechaHora) => fechaHora.slice(11, 16);

/** '2026-12' → 'Diciembre 2026' */
export const mesLargo = (mes) =>
  capitalizar(parseFecha(`${mes}-01`).toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }));

export const duracion = (min) => (min < 60 ? `${min} min` : min % 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min / 60} h`);

export const ESTADOS = {
  CONFIRMADA: { texto: 'Confirmada', color: 'primary', icono: 'bi-calendar-check' },
  ATENDIDA: { texto: 'Atendida', color: 'success', icono: 'bi-check-circle' },
  CANCELADA: { texto: 'Cancelada', color: 'secondary', icono: 'bi-x-circle' },
  NO_ASISTIO: { texto: 'No asistió', color: 'danger', icono: 'bi-person-x' },
};
