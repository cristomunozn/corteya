import { describe, expect, it } from 'vitest';
import { generarCitasDemo, SERVICIOS } from './datos';
import { aMinutos, estadisticas, horasLibres, motivoNoReservable, nuevoCodigo } from './reglas';

// Mismos casos que CalculoHorarioTest.java y ReservaApiTest.java
const AHORA = new Date(2026, 11, 15, 11, 5); // martes 15/12/2026 11:05
const MANANA = '2026-12-16';
const cfg2h = { apertura: '10:00', cierre: '12:00', diasAbiertos: [1, 2, 3, 4, 5, 6], intervaloMinutos: 15, anticipacionMinimaMinutos: 30, diasMaximos: 30 };
const cita = (a, b) => ({ inicio: aMinutos(a), fin: aMinutos(b) });

describe('horasLibres', () => {
  it('ofrece horas cada 15 minutos que terminan antes del cierre', () => {
    expect(horasLibres({ fecha: MANANA, duracion: 60, ocupadas: [], ahora: AHORA, cfg: cfg2h })).toEqual([
      '10:00', '10:15', '10:30', '10:45', '11:00',
    ]);
  });

  it('quita las horas que se cruzan con una cita', () => {
    expect(horasLibres({ fecha: MANANA, duracion: 30, ocupadas: [cita('10:30', '11:00')], ahora: AHORA, cfg: cfg2h })).toEqual([
      '10:00', '11:00', '11:15', '11:30',
    ]);
  });

  it('una cita que termina justo cuando empieza otra no choca', () => {
    expect(horasLibres({ fecha: MANANA, duracion: 30, ocupadas: [cita('10:00', '10:30')], ahora: AHORA, cfg: cfg2h })[0]).toBe('10:30');
  });

  it('hoy solo ofrece horas con al menos 30 minutos de anticipación', () => {
    expect(horasLibres({ fecha: '2026-12-15', duracion: 30, ocupadas: [], ahora: AHORA })[0]).toBe('11:45');
  });

  it('en un día normal ofrece 39 horas para un corte de 30 minutos', () => {
    const horas = horasLibres({ fecha: MANANA, duracion: 30, ocupadas: [], ahora: AHORA });
    expect(horas).toHaveLength(39);
    expect(horas.at(-1)).toBe('19:30');
  });
});

describe('motivoNoReservable', () => {
  it('rechaza domingos, fechas pasadas y muy lejanas', () => {
    expect(motivoNoReservable('2026-12-20', AHORA)).toBe('La barbería no atiende ese día');
    expect(motivoNoReservable('2026-12-14', AHORA)).toBe('Esa fecha ya pasó');
    expect(motivoNoReservable('2027-02-01', AHORA)).toMatch(/30 días/);
    expect(motivoNoReservable(MANANA, AHORA)).toBeNull();
  });
});

describe('nuevoCodigo', () => {
  it('genera códigos de 6 caracteres sin letras confusas y no repetidos', () => {
    const usados = new Set(['AAAAAA']);
    let i = 0;
    const azar = () => (i++ < 6 ? 0 : 0.5); // el primer intento sería "AAAAAA"
    const codigo = nuevoCodigo((c) => usados.has(c), azar);
    expect(codigo).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    expect(codigo).not.toBe('AAAAAA');
  });
});

describe('estadisticas', () => {
  it('cuenta estados e ingresos igual que la API', () => {
    const citas = [
      { servicioId: 1, barberoId: 1, inicio: '2026-12-16T10:00:00', precio: 10000, estado: 'ATENDIDA' },
      { servicioId: 2, barberoId: 1, inicio: '2026-12-16T11:00:00', precio: 16000, estado: 'CONFIRMADA' },
      { servicioId: 1, barberoId: 2, inicio: '2026-12-16T12:00:00', precio: 10000, estado: 'CANCELADA' },
      { servicioId: 1, barberoId: 2, inicio: '2026-11-30T12:00:00', precio: 10000, estado: 'ATENDIDA' }, // otro mes
    ];
    const e = estadisticas(citas, '2026-12', (id) => `S${id}`, (id) => `B${id}`);
    expect(e).toMatchObject({ reservas: 2, atendidas: 1, confirmadas: 1, canceladas: 1, ingresos: 10000, ingresosEstimados: 26000 });
    expect(e.porBarbero).toEqual([{ nombre: 'B1', cantidad: 2, ingresos: 26000 }]);
  });
});

describe('datos de la demo', () => {
  const citas = generarCitasDemo(AHORA);

  it('son deterministas y con códigos únicos', () => {
    expect(generarCitasDemo(AHORA)).toEqual(citas);
    expect(new Set(citas.map((c) => c.codigo)).size).toBe(citas.length);
  });

  it('no tienen citas que se crucen para un mismo barbero', () => {
    const porBarberoYDia = new Map();
    for (const c of citas.filter((c) => c.estado !== 'CANCELADA')) {
      const k = `${c.barberoId}-${c.inicio.slice(0, 10)}`;
      porBarberoYDia.set(k, [...(porBarberoYDia.get(k) ?? []), c]);
    }
    for (const lista of porBarberoYDia.values()) {
      lista.sort((a, b) => a.inicio.localeCompare(b.inicio));
      for (let i = 1; i < lista.length; i++) expect(lista[i].inicio >= lista[i - 1].fin).toBe(true);
    }
  });

  it('las citas futuras están confirmadas y el precio coincide con el servicio', () => {
    for (const c of citas) {
      if (c.inicio > '2026-12-15T11:05:00') expect(c.estado).toBe('CONFIRMADA');
      expect(c.precio).toBe(SERVICIOS.find((s) => s.id === c.servicioId).precio);
    }
  });
});
