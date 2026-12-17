import { ApiError } from '../errores';
import { BARBEROS, SERVICIOS, generarCitasDemo } from './datos';
import { aMinutos, estadisticas, fechaHora, horasLibres, motivoNoReservable, nuevoCodigo } from './reglas';

/*
 * "Backend" del MODO DEMO: misma interfaz y respuestas que la API Spring Boot,
 * pero guarda las citas en el navegador (localStorage). Permite publicar la demo
 * en GitHub Pages sin servidor.
 */
const CLAVE = 'corteya.demo.citas.v2';
/** Pasados estos días se regeneran las citas, para que la agenda siempre tenga movimiento reciente. */
const DIAS_VIGENCIA = 7;
export const CREDENCIALES_DEMO = { usuario: 'admin', password: 'barberia123' };
const AUTH_DEMO = 'Basic ' + btoa(`${CREDENCIALES_DEMO.usuario}:${CREDENCIALES_DEMO.password}`);

let citas = null;
let generado = null;

function cargar() {
  if (citas) return citas;
  try {
    ({ citas, generado } = JSON.parse(localStorage.getItem(CLAVE)) ?? {});
  } catch {
    citas = null;
  }
  const vencido = !generado || Date.now() - generado > DIAS_VIGENCIA * 86_400_000;
  if (!Array.isArray(citas) || vencido) reiniciarDemo();
  return citas;
}

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ generado, citas }));
  } catch {
    // sin espacio o modo privado: la demo sigue funcionando en memoria
  }
}

export function reiniciarDemo() {
  citas = generarCitasDemo(new Date());
  generado = Date.now();
  guardar();
}

/** Simula la latencia de red para que la demo se sienta como la app real. */
const esperar = (valor) => new Promise((ok) => setTimeout(() => ok(structuredClone(valor)), 150));

const barbero = (id) => BARBEROS.find((b) => b.id === Number(id));
const servicio = (id) => SERVICIOS.find((s) => s.id === Number(id));

function ocupadasDe(barberoId, fecha) {
  return cargar()
    .filter((c) => c.barberoId === Number(barberoId) && c.estado !== 'CANCELADA' && c.inicio.startsWith(fecha))
    .map((c) => ({ inicio: aMinutos(c.inicio.slice(11, 16)), fin: aMinutos(c.fin.slice(11, 16)) }));
}

function respuestaReserva(c) {
  const s = servicio(c.servicioId);
  return {
    codigo: c.codigo,
    estado: c.estado,
    cliente: c.clienteNombre,
    barbero: barbero(c.barberoId).nombre,
    servicio: s.nombre,
    duracionMinutos: s.duracionMinutos,
    inicio: c.inicio,
    fin: c.fin,
    precio: c.precio,
  };
}

function citaAdmin(c) {
  return {
    id: c.id,
    codigo: c.codigo,
    estado: c.estado,
    inicio: c.inicio,
    fin: c.fin,
    barberoId: c.barberoId,
    barbero: barbero(c.barberoId).nombre,
    servicio: servicio(c.servicioId).nombre,
    precio: c.precio,
    clienteNombre: c.clienteNombre,
    clienteTelefono: c.clienteTelefono,
    clienteEmail: c.clienteEmail,
  };
}

function validar(d) {
  const campos = {};
  if (!d.nombre?.trim()) campos.nombre = 'escribe tu nombre';
  if (!/^\+?[0-9 ]{8,15}$/.test(d.telefono ?? '')) campos.telefono = 'escribe un teléfono válido, por ejemplo +56 9 1234 5678';
  if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) campos.email = 'escribe un correo válido';
  if (Object.keys(campos).length) throw new ApiError(400, 'Revisa los datos ingresados', campos);
}

function porCodigo(codigo) {
  const c = cargar().find((x) => x.codigo === codigo.trim().toUpperCase());
  if (!c) throw new ApiError(404, 'No encontramos una reserva con ese código');
  return c;
}

function exigirSesion(auth) {
  if (auth !== AUTH_DEMO) throw new ApiError(401, 'Usuario o contraseña incorrectos');
}

function cambiar(c, nuevo) {
  if (c.estado === nuevo) return;
  if (c.estado !== 'CONFIRMADA') {
    throw new ApiError(400, `La cita ya está ${c.estado.toLowerCase().replace('_', ' ')} y no se puede modificar`);
  }
  c.estado = nuevo;
}

export const demoApi = {
  servicios: () => esperar([...SERVICIOS].sort((a, b) => a.precio - b.precio)),
  barberos: () => esperar([...BARBEROS].sort((a, b) => a.nombre.localeCompare(b.nombre))),

  async disponibilidad(barberoId, servicioId, fecha) {
    const ahora = new Date();
    const motivo = motivoNoReservable(fecha, ahora);
    const horas = horasLibres({ fecha, duracion: servicio(servicioId).duracionMinutos, ocupadas: ocupadasDe(barberoId, fecha), ahora });
    return esperar({ fecha, abierto: !motivo, motivo, horas });
  },

  async reservar(d) {
    validar(d);
    const s = servicio(d.servicioId);
    if (!barbero(d.barberoId)) throw new ApiError(404, 'Barbero no encontrado');
    if (!s) throw new ApiError(404, 'Servicio no encontrado');
    const ahora = new Date();
    const motivo = motivoNoReservable(d.fecha, ahora);
    if (motivo) throw new ApiError(400, motivo);
    const libres = horasLibres({ fecha: d.fecha, duracion: s.duracionMinutos, ocupadas: ocupadasDe(d.barberoId, d.fecha), ahora });
    if (!libres.includes(d.hora)) throw new ApiError(409, 'La hora elegida ya no está disponible. Por favor elige otra.');

    const lista = cargar();
    const inicio = aMinutos(d.hora);
    const cita = {
      id: Math.max(0, ...lista.map((c) => c.id)) + 1,
      codigo: nuevoCodigo((cod) => lista.some((c) => c.codigo === cod)),
      barberoId: Number(d.barberoId),
      servicioId: s.id,
      clienteNombre: d.nombre.trim(),
      clienteTelefono: d.telefono.trim(),
      clienteEmail: d.email?.trim().toLowerCase() || null,
      inicio: fechaHora(d.fecha, inicio),
      fin: fechaHora(d.fecha, inicio + s.duracionMinutos),
      precio: s.precio,
      estado: 'CONFIRMADA',
    };
    lista.push(cita);
    guardar();
    return esperar(respuestaReserva(cita));
  },

  buscarReserva: async (codigo) => esperar(respuestaReserva(porCodigo(codigo))),

  async cancelarReserva(codigo) {
    const c = porCodigo(codigo);
    if (c.estado === 'CANCELADA') throw new ApiError(400, 'Esta reserva ya estaba cancelada');
    if (new Date(c.inicio) <= new Date()) throw new ApiError(400, 'Solo puedes cancelar reservas que aún no empiezan');
    cambiar(c, 'CANCELADA');
    guardar();
    return esperar(respuestaReserva(c));
  },

  admin: {
    async sesion(auth) {
      exigirSesion(auth);
      return esperar({ usuario: CREDENCIALES_DEMO.usuario });
    },
    async agenda(auth, fecha) {
      exigirSesion(auth);
      const delDia = cargar()
        .filter((c) => c.inicio.startsWith(fecha))
        .sort((a, b) => a.inicio.localeCompare(b.inicio) || barbero(a.barberoId).nombre.localeCompare(barbero(b.barberoId).nombre));
      return esperar(delDia.map(citaAdmin));
    },
    async cambiarEstado(auth, id, estado) {
      exigirSesion(auth);
      const c = cargar().find((x) => x.id === id);
      if (!c) throw new ApiError(404, 'Cita no encontrada');
      cambiar(c, estado);
      guardar();
      return esperar(citaAdmin(c));
    },
    async estadisticas(auth, mes) {
      exigirSesion(auth);
      return esperar(estadisticas(cargar(), mes, (id) => servicio(id).nombre, (id) => barbero(id).nombre));
    },
  },
};
