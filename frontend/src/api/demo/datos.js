import { CONFIG, aMinutos, fechaHora, fechaISO, nuevoCodigo, parseFecha, sumarDias } from './reglas';

/** Mismos datos iniciales que backend/src/main/resources/db/migration/V2__datos_iniciales.sql */
export const BARBEROS = [
  { id: 1, nombre: 'Matías Rojas', especialidad: 'Cortes clásicos y degradados' },
  { id: 2, nombre: 'Diego Fuentes', especialidad: 'Barba y afeitado a navaja' },
  { id: 3, nombre: 'Tomás Vera', especialidad: 'Cortes modernos y diseños' },
];

export const SERVICIOS = [
  { id: 1, nombre: 'Corte clásico', descripcion: 'Corte a tijera o máquina, lavado y peinado', duracionMinutos: 30, precio: 10000 },
  { id: 2, nombre: 'Corte + barba', descripcion: 'Corte completo y perfilado de barba con toalla caliente', duracionMinutos: 60, precio: 16000 },
  { id: 3, nombre: 'Perfilado de barba', descripcion: 'Diseño y perfilado de barba', duracionMinutos: 30, precio: 7000 },
  { id: 4, nombre: 'Afeitado a navaja', descripcion: 'Afeitado clásico con toalla caliente', duracionMinutos: 45, precio: 12000 },
  { id: 5, nombre: 'Corte infantil', descripcion: 'Para niños hasta 12 años', duracionMinutos: 30, precio: 8000 },
];

const CLIENTES = [
  'Benjamín Soto', 'Vicente Muñoz', 'Martín Díaz', 'Joaquín Pérez', 'Agustín Reyes', 'Lucas Morales',
  'Felipe Castro', 'Ignacio Torres', 'Sebastián Flores', 'Cristián Araya', 'Francisco Silva', 'Nicolás Rojas',
];

/**
 * Citas de ejemplo: último mes (atendidas, algunas canceladas o sin asistencia) y la próxima semana
 * (confirmadas). Igual que DatosDemo.java. Determinista para un mismo `ahora`.
 */
export function generarCitasDemo(ahora) {
  let semilla = 7;
  const azar = () => {
    semilla = (semilla * 16807) % 2147483647;
    return (semilla - 1) / 2147483646;
  };

  const hoy = fechaISO(ahora);
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
  const apertura = aMinutos(CONFIG.apertura);
  const cierre = aMinutos(CONFIG.cierre);
  const citas = [];

  for (let fecha = sumarDias(hoy, -30); fecha <= sumarDias(hoy, 7); fecha = sumarDias(fecha, 1)) {
    if (!CONFIG.diasAbiertos.includes(parseFecha(fecha).getDay())) continue;
    const ocupacion = fecha > hoy ? 0.35 : 0.6;
    for (const barbero of BARBEROS) {
      let t = apertura;
      while (t < cierre) {
        const servicio = SERVICIOS[Math.floor(azar() * SERVICIOS.length)];
        if (t + servicio.duracionMinutos > cierre) break;
        if (azar() < ocupacion) {
          const pasada = fecha < hoy || (fecha === hoy && t < minutosAhora);
          let estado = 'CONFIRMADA';
          if (pasada) {
            const r = azar();
            estado = r < 0.08 ? 'CANCELADA' : r < 0.14 ? 'NO_ASISTIO' : 'ATENDIDA';
          }
          citas.push({
            id: citas.length + 1,
            codigo: null,
            barberoId: barbero.id,
            servicioId: servicio.id,
            clienteNombre: CLIENTES[Math.floor(azar() * CLIENTES.length)],
            clienteTelefono: `+56 9 ${5000 + Math.floor(azar() * 4999)} ${1000 + Math.floor(azar() * 8999)}`,
            clienteEmail: null,
            inicio: fechaHora(fecha, t),
            fin: fechaHora(fecha, t + servicio.duracionMinutos),
            precio: servicio.precio,
            estado,
          });
          t += servicio.duracionMinutos;
        } else {
          t += 30;
        }
      }
    }
  }
  // Códigos con el mismo formato que las reservas reales, deterministas con su propia semilla
  let semillaCodigos = 11;
  const azarCodigos = () => {
    semillaCodigos = (semillaCodigos * 16807) % 2147483647;
    return (semillaCodigos - 1) / 2147483646;
  };
  const usados = new Set();
  for (const c of citas) {
    c.codigo = nuevoCodigo((k) => usados.has(k), azarCodigos);
    usados.add(c.codigo);
  }
  return citas;
}
