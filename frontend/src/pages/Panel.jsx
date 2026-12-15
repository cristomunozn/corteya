import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, ES_DEMO, sesion } from '../api';
import { CREDENCIALES_DEMO } from '../api/demo/demoApi';
import { fechaISO, sumarDias } from '../api/demo/reglas';
import { Alerta, Cargando, EstadoBadge } from '../components/Comunes';
import { dinero, fechaLarga, hora, mesLargo } from '../utils/formato';

export default function Panel() {
  const [auth, setAuth] = useState(sesion.obtener());
  const [params, setParams] = useSearchParams();
  const vista = params.get('vista') === 'estadisticas' ? 'estadisticas' : 'agenda';
  const setVista = (v) => setParams(v === 'agenda' ? {} : { vista: v }, { replace: true });

  const salir = () => {
    sesion.cerrar();
    setAuth(null);
  };

  if (!auth) return <Login alEntrar={setAuth} />;

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <h1 className="titulo mb-0">Panel de la barbería</h1>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={salir}>
          <i className="bi bi-box-arrow-right me-1" aria-hidden="true" />
          Cerrar sesión
        </button>
      </div>
      <ul className="nav nav-pills mb-4">
        {[
          ['agenda', 'Agenda', 'bi-calendar3'],
          ['estadisticas', 'Estadísticas', 'bi-bar-chart'],
        ].map(([id, texto, icono]) => (
          <li className="nav-item" key={id}>
            <button type="button" className={`nav-link ${vista === id ? 'active' : ''}`} onClick={() => setVista(id)}>
              <i className={`bi ${icono} me-1`} aria-hidden="true" />
              {texto}
            </button>
          </li>
        ))}
      </ul>
      {vista === 'agenda' ? <Agenda auth={auth} alExpirar={salir} /> : <Estadisticas auth={auth} alExpirar={salir} />}
    </div>
  );
}

function Login({ alEntrar }) {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function entrar(e) {
    e.preventDefault();
    setCargando(true);
    setError(null);
    try {
      alEntrar(await sesion.iniciar(usuario, password));
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="container py-5" style={{ maxWidth: 420 }}>
      <h1 className="titulo mb-2">Panel del barbero</h1>
      <p className="text-body-secondary mb-4">Ingresa para ver la agenda y las estadísticas.</p>
      <form className="card card-body" onSubmit={entrar}>
        <Alerta>{error}</Alerta>
        <div className="mb-3">
          <label htmlFor="usuario" className="form-label">Usuario</label>
          <input id="usuario" className="form-control" value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="username" required />
        </div>
        <div className="mb-3">
          <label htmlFor="password" className="form-label">Contraseña</label>
          <input id="password" type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </div>
        <button type="submit" className="btn btn-dorado w-100" disabled={cargando}>
          {cargando && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          Ingresar
        </button>
        {ES_DEMO && (
          <button
            type="button"
            className="btn btn-link btn-sm mt-2"
            onClick={() => {
              setUsuario(CREDENCIALES_DEMO.usuario);
              setPassword(CREDENCIALES_DEMO.password);
            }}
          >
            Usar credenciales de la demo
          </button>
        )}
      </form>
    </div>
  );
}

/** Llama a la API y, si la sesión ya no es válida (401), vuelve al login. */
function usarPedido(pedido, alExpirar, deps) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);

  const cargar = useCallback(() => {
    setError(null);
    return pedido()
      .then(setDatos)
      .catch((e) => (e.status === 401 ? alExpirar() : setError(e.message)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    setDatos(null);
    cargar();
  }, [cargar]);

  return { datos, error, setError, recargar: cargar };
}

function Agenda({ auth, alExpirar }) {
  const hoy = fechaISO(new Date());
  const [fecha, setFecha] = useState(hoy);
  const { datos: citas, error, setError, recargar } = usarPedido(() => api.admin.agenda(auth, fecha), alExpirar, [auth, fecha]);
  const [barberos, setBarberos] = useState([]);

  useEffect(() => {
    api.barberos().then(setBarberos).catch(() => {});
  }, []);

  async function cambiar(cita, estado) {
    try {
      await api.admin.cambiarEstado(auth, cita.id, estado);
      await recargar();
    } catch (e) {
      if (e.status === 401) alExpirar();
      else setError(e.message);
    }
  }

  const vigentes = citas?.filter((c) => c.estado !== 'CANCELADA') ?? [];
  const ingresos = citas?.filter((c) => c.estado === 'ATENDIDA').reduce((s, c) => s + c.precio, 0) ?? 0;

  return (
    <section aria-label="Agenda del día">
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <button type="button" className="btn btn-outline-secondary" onClick={() => setFecha(sumarDias(fecha, -1))} aria-label="Día anterior">
          <i className="bi bi-chevron-left" aria-hidden="true" />
        </button>
        <input type="date" className="form-control w-auto" value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} aria-label="Fecha" />
        <button type="button" className="btn btn-outline-secondary" onClick={() => setFecha(sumarDias(fecha, 1))} aria-label="Día siguiente">
          <i className="bi bi-chevron-right" aria-hidden="true" />
        </button>
        {fecha !== hoy && (
          <button type="button" className="btn btn-link" onClick={() => setFecha(hoy)}>Hoy</button>
        )}
        <h2 className="h5 mb-0 ms-md-2">{fechaLarga(fecha)}</h2>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-4">
        <span className="badge rounded-pill text-bg-dark border px-3 py-2">{vigentes.length} citas</span>
        <span className="badge rounded-pill text-bg-dark border px-3 py-2">{citas?.filter((c) => c.estado === 'CONFIRMADA').length ?? 0} por atender</span>
        <span className="badge rounded-pill text-bg-dark border px-3 py-2">{dinero(ingresos)} cobrados</span>
      </div>

      <Alerta>{error}</Alerta>
      {!citas && !error && <Cargando />}
      {citas && (
        <div className="row g-3">
          {barberos.map((b) => {
            const suyas = citas.filter((c) => c.barberoId === b.id);
            return (
              <div className="col-lg-4" key={b.id}>
                <div className="columna-agenda h-100">
                  <h3 className="h6 d-flex justify-content-between mb-3">
                    {b.nombre}
                    <span className="text-body-secondary fw-normal">{suyas.filter((c) => c.estado !== 'CANCELADA').length}</span>
                  </h3>
                  {suyas.length === 0 && <p className="small text-body-secondary mb-0">Sin citas este día.</p>}
                  <div className="d-grid gap-2">
                    {suyas.map((c) => (
                      <TarjetaCita key={c.id} cita={c} alCambiar={(estado) => cambiar(c, estado)} />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function TarjetaCita({ cita, alCambiar }) {
  return (
    <article className={`cita estado-${cita.estado.toLowerCase()}`}>
      <div className="d-flex justify-content-between align-items-start gap-2">
        <span className="fw-bold">{hora(cita.inicio)}–{hora(cita.fin)}</span>
        <EstadoBadge estado={cita.estado} />
      </div>
      <div className="mt-1">{cita.clienteNombre}</div>
      <div className="small text-body-secondary">
        {cita.servicio} · {dinero(cita.precio)}
      </div>
      <a className="small" href={`tel:${cita.clienteTelefono.replace(/\s/g, '')}`}>
        <i className="bi bi-telephone me-1" aria-hidden="true" />
        {cita.clienteTelefono}
      </a>
      {cita.estado === 'CONFIRMADA' && (
        <div className="d-flex flex-wrap gap-1 mt-2">
          <button type="button" className="btn btn-sm btn-success" onClick={() => alCambiar('ATENDIDA')}>
            <i className="bi bi-check-lg me-1" aria-hidden="true" />Atendida
          </button>
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => alCambiar('NO_ASISTIO')}>No asistió</button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => alCambiar('CANCELADA')}>Cancelar</button>
        </div>
      )}
    </article>
  );
}

function Estadisticas({ auth, alExpirar }) {
  const [mes, setMes] = useState(fechaISO(new Date()).slice(0, 7));
  const { datos: e, error } = usarPedido(() => api.admin.estadisticas(auth, mes), alExpirar, [auth, mes]);

  const moverMes = (n) => {
    const [y, m] = mes.split('-').map(Number);
    const d = new Date(y, m - 1 + n, 1);
    setMes(fechaISO(d).slice(0, 7));
  };

  return (
    <section aria-label="Estadísticas del mes">
      <div className="d-flex align-items-center gap-2 mb-4">
        <button type="button" className="btn btn-outline-secondary" onClick={() => moverMes(-1)} aria-label="Mes anterior">
          <i className="bi bi-chevron-left" aria-hidden="true" />
        </button>
        <h2 className="h5 mb-0 text-center" style={{ minWidth: 180 }}>{mesLargo(mes)}</h2>
        <button type="button" className="btn btn-outline-secondary" onClick={() => moverMes(1)} aria-label="Mes siguiente">
          <i className="bi bi-chevron-right" aria-hidden="true" />
        </button>
      </div>

      <Alerta>{error}</Alerta>
      {!e && !error && <Cargando />}
      {e && (
        <>
          <div className="row g-3 mb-4">
            {[
              ['Ingresos', dinero(e.ingresos), 'De citas atendidas', 'bi-cash-coin'],
              ['Ingresos estimados', dinero(e.ingresosEstimados), 'Incluye citas por atender', 'bi-graph-up-arrow'],
              ['Reservas', e.reservas, `${e.atendidas} atendidas · ${e.confirmadas} por atender`, 'bi-calendar-check'],
              ['Cancelaciones', e.canceladas, `${e.noAsistio} no asistieron`, 'bi-calendar-x'],
            ].map(([titulo, valor, detalle, icono]) => (
              <div className="col-sm-6 col-xl-3" key={titulo}>
                <div className="card h-100">
                  <div className="card-body">
                    <p className="small text-body-secondary mb-1">
                      <i className={`bi ${icono} text-dorado me-1`} aria-hidden="true" />
                      {titulo}
                    </p>
                    <p className="fs-3 fw-bold mb-0">{valor}</p>
                    <p className="small text-body-secondary mb-0">{detalle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="row g-3">
            <div className="col-lg-6"><Barras titulo="Por servicio" filas={e.porServicio} /></div>
            <div className="col-lg-6"><Barras titulo="Por barbero" filas={e.porBarbero} /></div>
          </div>
        </>
      )}
    </section>
  );
}

function Barras({ titulo, filas }) {
  const max = Math.max(1, ...filas.map((f) => f.cantidad));
  return (
    <div className="card h-100">
      <div className="card-body">
        <h3 className="h6 mb-3">{titulo}</h3>
        {filas.length === 0 && <p className="small text-body-secondary mb-0">Sin reservas este mes.</p>}
        {filas.map((f) => (
          <div key={f.nombre} className="mb-3">
            <div className="d-flex justify-content-between small mb-1">
              <span>{f.nombre}</span>
              <span className="text-body-secondary">
                {f.cantidad} citas · <span className="text-body">{dinero(f.ingresos)}</span>
              </span>
            </div>
            <div className="progress" role="progressbar" aria-label={f.nombre} aria-valuenow={f.cantidad} aria-valuemin={0} aria-valuemax={max} style={{ height: 8 }}>
              <div className="progress-bar barra-dorada" style={{ width: `${(f.cantidad / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
