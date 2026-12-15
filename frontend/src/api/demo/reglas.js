/*
 * Reglas de reserva para el MODO DEMO (sin servidor).
 * Replican la lógica de la API en Java (DisponibilidadServicio / CalculoHorario)
 * y se prueban con los mismos casos. Fechas 'AAAA-MM-DD', horas 'HH:mm', hora local.
 */

export const CONFIG = {
  apertura: '10:00',
  cierre: '20:00',
  diasAbiertos: [1, 2, 3, 4, 5, 6], // lunes a sábado (0 = domingo)
  intervaloMinutos: 15,
  anticipacionMinimaMinutos: 30,
  diasMaximos: 30,
};

const pad = (n) => String(n).padStart(2, '0');

export const aMinutos = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const aHora = (minutos) => `${pad(Math.floor(minutos / 60))}:${pad(minutos % 60)}`;

export const fechaISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function parseFecha(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function sumarDias(iso, dias) {
  const d = parseFecha(iso);
  d.setDate(d.getDate() + dias);
  return fechaISO(d);
}

/** 'AAAA-MM-DDTHH:mm:00' (mismo formato que LocalDateTime en la API). */
export const fechaHora = (fecha, minutos) => `${fecha}T${aHora(minutos)}:00`;

/** Por qué no se puede reservar ese día, o null si sí se puede. */
export function motivoNoReservable(fecha, ahora, cfg = CONFIG) {
  const hoy = fechaISO(ahora);
  if (fecha < hoy) return 'Esa fecha ya pasó';
  if (fecha > sumarDias(hoy, cfg.diasMaximos)) {
    return `Puedes reservar con hasta ${cfg.diasMaximos} días de anticipación`;
  }
  if (!cfg.diasAbiertos.includes(parseFecha(fecha).getDay())) return 'La barbería no atiende ese día';
  return null;
}

/**
 * Horas de inicio libres para un servicio de `duracion` minutos.
 * @param ocupadas intervalos ya reservados ese día, en minutos: [{ inicio, fin }]
 */
export function horasLibres({ fecha, duracion, ocupadas, ahora, cfg = CONFIG }) {
  if (motivoNoReservable(fecha, ahora, cfg)) return [];
  const minimo =
    fecha === fechaISO(ahora) ? ahora.getHours() * 60 + ahora.getMinutes() + cfg.anticipacionMinimaMinutos : -Infinity;
  const cierre = aMinutos(cfg.cierre);
  const libres = [];
  for (let t = aMinutos(cfg.apertura); t + duracion <= cierre; t += cfg.intervaloMinutos) {
    if (t < minimo) continue;
    if (ocupadas.some((o) => o.inicio < t + duracion && o.fin > t)) continue;
    libres.push(aHora(t));
  }
  return libres;
}

/** Sin 0/O ni 1/I para que el código no se confunda al dictarlo. */
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function nuevoCodigo(existe, azar = Math.random) {
  let codigo;
  do {
    codigo = Array.from({ length: 6 }, () => ALFABETO[Math.floor(azar() * ALFABETO.length)]).join('');
  } while (existe(codigo));
  return codigo;
}

/** Igual que AdminServicio.estadisticas en la API. `mes` = 'AAAA-MM'. */
export function estadisticas(citas, mes, nombreServicio, nombreBarbero) {
  const delMes = citas.filter((c) => c.inicio.startsWith(mes));
  const contar = (estado) => delMes.filter((c) => c.estado === estado).length;
  const sumar = (estado) => delMes.filter((c) => c.estado === estado).reduce((s, c) => s + c.precio, 0);
  const vigentes = delMes.filter((c) => c.estado === 'CONFIRMADA' || c.estado === 'ATENDIDA');

  const agrupar = (clave) => {
    const mapa = new Map();
    for (const c of vigentes) {
      const nombre = clave(c);
      const t = mapa.get(nombre) ?? { nombre, cantidad: 0, ingresos: 0 };
      t.cantidad += 1;
      t.ingresos += c.precio;
      mapa.set(nombre, t);
    }
    return [...mapa.values()].sort((a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre));
  };

  const atendidas = contar('ATENDIDA');
  const confirmadas = contar('CONFIRMADA');
  const noAsistio = contar('NO_ASISTIO');
  const ingresos = sumar('ATENDIDA');
  return {
    mes,
    reservas: atendidas + confirmadas + noAsistio,
    atendidas,
    confirmadas,
    canceladas: contar('CANCELADA'),
    noAsistio,
    ingresos,
    ingresosEstimados: ingresos + sumar('CONFIRMADA'),
    porServicio: agrupar((c) => nombreServicio(c.servicioId)),
    porBarbero: agrupar((c) => nombreBarbero(c.barberoId)),
  };
}
