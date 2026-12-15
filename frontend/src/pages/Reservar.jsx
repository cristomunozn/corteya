import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { fechaISO, parseFecha, sumarDias } from '../api/demo/reglas';
import { Alerta, Cargando } from '../components/Comunes';
import { dinero, duracion, fechaLarga, hora } from '../utils/formato';

const PASOS = ['Servicio', 'Barbero', 'Día y hora', 'Tus datos'];
const DIAS_VISIBLES = 14;

export default function Reservar() {
  const [params] = useSearchParams();
  const [servicios, setServicios] = useState(null);
  const [barberos, setBarberos] = useState(null);
  const [error, setError] = useState(null);

  const [paso, setPaso] = useState(0);
  const [servicioId, setServicioId] = useState(null);
  const [barberoId, setBarberoId] = useState(null);
  const [fecha, setFecha] = useState(null);
  const [horaElegida, setHoraElegida] = useState(null);
  const [reserva, setReserva] = useState(null);

  useEffect(() => {
    Promise.all([api.servicios(), api.barberos()])
      .then(([s, b]) => {
        setServicios(s);
        setBarberos(b);
        // Enlaces directos: /reservar?servicio=1 y/o ?barbero=2 dejan esa opción elegida
        const preServicio = Number(params.get('servicio'));
        const preBarbero = Number(params.get('barbero'));
        const hayServicio = s.some((x) => x.id === preServicio);
        const hayBarbero = b.some((x) => x.id === preBarbero);
        if (hayServicio) setServicioId(preServicio);
        if (hayBarbero) setBarberoId(preBarbero);
        setPaso(hayServicio ? (hayBarbero ? 2 : 1) : 0);
      })
      .catch((e) => setError(e.message));
  }, [params]);

  const servicio = servicios?.find((s) => s.id === servicioId);
  const barbero = barberos?.find((b) => b.id === barberoId);

  if (reserva) return <Confirmacion reserva={reserva} />;

  return (
    <div className="container py-5" style={{ maxWidth: 860 }}>
      <h1 className="titulo mb-4">Reserva tu hora</h1>

      <ol className="pasos mb-4" aria-label="Pasos de la reserva">
        {PASOS.map((nombre, i) => (
          <li key={nombre} className={i === paso ? 'actual' : i < paso ? 'listo' : ''} aria-current={i === paso ? 'step' : undefined}>
            <span className="numero">{i < paso ? <i className="bi bi-check-lg" aria-hidden="true" /> : i + 1}</span>
            <span className="d-none d-sm-inline">{nombre}</span>
          </li>
        ))}
      </ol>

      <Alerta>{error}</Alerta>
      {!servicios && !error && <Cargando />}

      {servicios && (
        <>
          <Resumen servicio={servicio} barbero={barbero} fecha={fecha} hora={horaElegida} irA={setPaso} paso={paso} />

          {paso === 0 && (
            <Opciones
              titulo="¿Qué servicio quieres?"
              opciones={servicios}
              elegido={servicioId}
              detalle={(s) => `${duracion(s.duracionMinutos)} · ${dinero(s.precio)}`}
              alElegir={(id) => {
                setServicioId(id);
                setHoraElegida(null);
                setPaso(barberoId ? 2 : 1);
              }}
            />
          )}
          {paso === 1 && (
            <Opciones
              titulo="¿Con quién?"
              opciones={barberos}
              elegido={barberoId}
              detalle={(b) => b.especialidad}
              alElegir={(id) => {
                setBarberoId(id);
                setHoraElegida(null);
                setPaso(2);
              }}
            />
          )}
          {paso === 2 && (
            <ElegirHora
              servicio={servicio}
              barbero={barbero}
              fecha={fecha}
              horaElegida={horaElegida}
              alElegirFecha={(f) => {
                setFecha(f);
                setHoraElegida(null);
              }}
              alElegirHora={(h) => {
                setHoraElegida(h);
                setPaso(3);
              }}
            />
          )}
          {paso === 3 && (
            <DatosCliente
              datosReserva={{ servicioId, barberoId, fecha, hora: horaElegida }}
              alReservar={setReserva}
              alPerderHora={() => {
                setHoraElegida(null);
                setPaso(2);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}

function Resumen({ servicio, barbero, fecha, hora: h, irA, paso }) {
  if (paso === 0) return null;
  const items = [
    { icono: 'bi-scissors', texto: servicio?.nombre, paso: 0 },
    { icono: 'bi-person', texto: barbero?.nombre, paso: 1 },
    { icono: 'bi-calendar', texto: fecha && h ? `${fechaLarga(fecha)}, ${h}` : null, paso: 2 },
  ].filter((i) => i.texto);
  return (
    <div className="d-flex flex-wrap gap-2 mb-4">
      {items.map((i) => (
        <button key={i.icono} type="button" className="btn btn-sm btn-outline-secondary rounded-pill" onClick={() => irA(i.paso)} title="Cambiar">
          <i className={`bi ${i.icono} me-1 text-dorado`} aria-hidden="true" />
          {i.texto}
          <i className="bi bi-pencil ms-2 small" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

function Opciones({ titulo, opciones, elegido, detalle, alElegir }) {
  return (
    <section>
      <h2 className="h4 mb-3">{titulo}</h2>
      <div className="row g-2">
        {opciones.map((o) => (
          <div className="col-md-6" key={o.id}>
            <button
              type="button"
              className={`opcion w-100 text-start ${elegido === o.id ? 'elegida' : ''}`}
              onClick={() => alElegir(o.id)}
              aria-pressed={elegido === o.id}
            >
              <span className="fw-semibold d-block">{o.nombre}</span>
              <span className="small text-body-secondary">{detalle(o)}</span>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function ElegirHora({ servicio, barbero, fecha, horaElegida, alElegirFecha, alElegirHora }) {
  const hoy = fechaISO(new Date());
  const dias = useMemo(() => Array.from({ length: DIAS_VISIBLES }, (_, i) => sumarDias(hoy, i)), [hoy]);
  const [disponibilidad, setDisponibilidad] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  // Si aún no hay fecha, parte por el primer día con horario de atención
  useEffect(() => {
    if (!fecha) alElegirFecha(dias.find((d) => parseFecha(d).getDay() !== 0));
  }, [fecha, dias, alElegirFecha]);

  useEffect(() => {
    if (!fecha) return;
    let vigente = true;
    setCargando(true);
    setError(null);
    api
      .disponibilidad(barbero.id, servicio.id, fecha)
      .then((d) => vigente && setDisponibilidad(d))
      .catch((e) => vigente && setError(e.message))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [fecha, barbero.id, servicio.id]);

  const manana = disponibilidad?.horas.filter((h) => h < '13:00') ?? [];
  const tarde = disponibilidad?.horas.filter((h) => h >= '13:00') ?? [];

  return (
    <section>
      <h2 className="h4 mb-3">¿Qué día?</h2>
      <div className="dias mb-4" role="listbox" aria-label="Días disponibles">
        {dias.map((d) => {
          const f = parseFecha(d);
          const cerrado = f.getDay() === 0;
          return (
            <button
              key={d}
              type="button"
              role="option"
              aria-selected={d === fecha}
              className={`dia ${d === fecha ? 'elegido' : ''}`}
              disabled={cerrado}
              onClick={() => alElegirFecha(d)}
            >
              <span className="small text-uppercase">{d === hoy ? 'Hoy' : f.toLocaleDateString('es-CL', { weekday: 'short' })}</span>
              <span className="fs-5 fw-bold">{f.getDate()}</span>
              <span className="small">{cerrado ? 'Cerrado' : f.toLocaleDateString('es-CL', { month: 'short' })}</span>
            </button>
          );
        })}
      </div>

      <h2 className="h4 mb-3">{fecha ? `Horas disponibles · ${fechaLarga(fecha)}` : 'Horas disponibles'}</h2>
      <Alerta>{error}</Alerta>
      {cargando && <Cargando texto="Buscando horas libres…" />}
      {!cargando && disponibilidad && !disponibilidad.abierto && <Alerta tipo="info">{disponibilidad.motivo}</Alerta>}
      {!cargando && disponibilidad?.abierto && disponibilidad.horas.length === 0 && (
        <Alerta tipo="info">No quedan horas libres este día con {barbero.nombre}. Prueba otro día u otro barbero.</Alerta>
      )}
      {!cargando &&
        [
          ['Mañana', manana],
          ['Tarde', tarde],
        ].map(
          ([nombre, horas]) =>
            horas.length > 0 && (
              <div key={nombre} className="mb-3">
                <h3 className="h6 text-body-secondary">{nombre}</h3>
                <div className="horas">
                  {horas.map((h) => (
                    <button key={h} type="button" className={`btn hora ${h === horaElegida ? 'elegida' : ''}`} onClick={() => alElegirHora(h)}>
                      {h}
                    </button>
                  ))}
                </div>
              </div>
            ),
        )}
    </section>
  );
}

const TELEFONO = /^\+?[0-9 ]{8,15}$/;

function DatosCliente({ datosReserva, alReservar, alPerderHora }) {
  const [form, setForm] = useState({ nombre: '', telefono: '+56 9 ', email: '' });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  function validar() {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'Escribe tu nombre';
    if (!TELEFONO.test(form.telefono.trim())) e.telefono = 'Escribe un teléfono válido, por ejemplo +56 9 1234 5678';
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = 'Escribe un correo válido';
    return e;
  }

  async function enviar(ev) {
    ev.preventDefault();
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length) return;
    setEnviando(true);
    setError(null);
    try {
      alReservar(await api.reservar({ ...datosReserva, ...form, email: form.email || null }));
    } catch (err) {
      if (err.status === 409) {
        alert(err.message); // otra persona tomó la hora mientras completabas tus datos
        alPerderHora();
        return;
      }
      setErrores(err.campos ?? {});
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  const campo = (nombre, etiqueta, props) => (
    <div className="mb-3">
      <label htmlFor={nombre} className="form-label">
        {etiqueta}
      </label>
      <input
        id={nombre}
        name={nombre}
        className={`form-control form-control-lg ${errores[nombre] ? 'is-invalid' : ''}`}
        value={form[nombre]}
        onChange={cambiar}
        aria-describedby={errores[nombre] ? `${nombre}-error` : undefined}
        {...props}
      />
      {errores[nombre] && (
        <div id={`${nombre}-error`} className="invalid-feedback">
          {errores[nombre].charAt(0).toUpperCase() + errores[nombre].slice(1)}
        </div>
      )}
    </div>
  );

  return (
    <section>
      <h2 className="h4 mb-3">Tus datos</h2>
      <form onSubmit={enviar} noValidate className="card card-body" style={{ maxWidth: 520 }}>
        <Alerta>{error}</Alerta>
        {campo('nombre', 'Nombre', { autoComplete: 'name', maxLength: 80, required: true })}
        {campo('telefono', 'Teléfono', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', required: true })}
        {campo('email', 'Correo (opcional)', { type: 'email', autoComplete: 'email' })}
        <button type="submit" className="btn btn-dorado btn-lg w-100" disabled={enviando}>
          {enviando ? <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" /> : <i className="bi bi-check2-circle me-2" aria-hidden="true" />}
          Confirmar reserva
        </button>
      </form>
    </section>
  );
}

function Confirmacion({ reserva }) {
  const [copiado, setCopiado] = useState(false);
  const fecha = reserva.inicio.slice(0, 10);
  return (
    <div className="container py-5 text-center" style={{ maxWidth: 560 }}>
      <div className="icono-exito mb-3" aria-hidden="true">
        <i className="bi bi-check-lg" />
      </div>
      <h1 className="titulo mb-2">¡Reserva confirmada!</h1>
      <p className="text-body-secondary">Te esperamos, {reserva.cliente.split(' ')[0]}.</p>

      <div className="card card-body my-4 text-start">
        <p className="small text-body-secondary mb-1">Tu código de reserva</p>
        <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
          <span className="codigo">{reserva.codigo}</span>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => navigator.clipboard?.writeText(reserva.codigo).then(() => setCopiado(true))}
          >
            <i className={`bi ${copiado ? 'bi-check2' : 'bi-copy'} me-1`} aria-hidden="true" />
            {copiado ? 'Copiado' : 'Copiar'}
          </button>
        </div>
        <ul className="list-unstyled mb-0 d-grid gap-2">
          <li><i className="bi bi-scissors text-dorado me-2" aria-hidden="true" />{reserva.servicio} · {dinero(reserva.precio)}</li>
          <li><i className="bi bi-person text-dorado me-2" aria-hidden="true" />{reserva.barbero}</li>
          <li><i className="bi bi-calendar-event text-dorado me-2" aria-hidden="true" />{fechaLarga(fecha)}, {hora(reserva.inicio)} a {hora(reserva.fin)}</li>
        </ul>
      </div>
      <p className="small text-body-secondary">Guarda el código: con él puedes consultar o cancelar tu reserva.</p>
      <div className="d-flex flex-wrap gap-2 justify-content-center">
        <Link to={`/mi-reserva?codigo=${reserva.codigo}`} className="btn btn-outline-light">Ver mi reserva</Link>
        <Link to="/" className="btn btn-dorado">Volver al inicio</Link>
      </div>
    </div>
  );
}
