import { useEffect, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { alCambiarLentitud } from './api/http';
import { DESARROLLADOR, NEGOCIO, whatsapp } from './negocio';
import Inicio from './pages/Inicio';
import MiReserva from './pages/MiReserva';
import Panel from './pages/Panel';
import Reservar from './pages/Reservar';

const enlaces = [
  { a: '/', texto: 'Inicio', fin: true },
  { a: '/reservar', texto: 'Reservar' },
  { a: '/mi-reserva', texto: 'Mi reserva' },
  { a: '/panel', texto: 'Acceso barberos', icono: 'bi-lock' },
];

export default function App() {
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <div className="d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-md border-bottom sticky-top barra">
        <div className="container">
          <NavLink to="/" className="navbar-brand marca d-flex align-items-center gap-2" onClick={() => setMenuAbierto(false)}>
            <i className="bi bi-scissors text-dorado" aria-hidden="true" /> CorteYa
          </NavLink>
          <button
            className="navbar-toggler"
            type="button"
            aria-controls="menu"
            aria-expanded={menuAbierto}
            aria-label="Abrir menú"
            onClick={() => setMenuAbierto((v) => !v)}
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className={`collapse navbar-collapse ${menuAbierto ? 'show' : ''}`} id="menu">
            <ul className="navbar-nav ms-auto gap-md-1">
              {enlaces.map((e) => (
                <li className="nav-item" key={e.a}>
                  <NavLink to={e.a} end={e.fin} className="nav-link" onClick={() => setMenuAbierto(false)}>
                    {e.icono && <i className={`bi ${e.icono} me-1`} aria-hidden="true" />}
                    {e.texto}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>

      <AvisoLento />

      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/reservar" element={<Reservar />} />
          <Route path="/mi-reserva" element={<MiReserva />} />
          <Route path="/panel" element={<Panel />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>

      <footer className="border-top pt-5 pb-4 mt-5 text-body-secondary small">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-5">
              <p className="marca h4 mb-2">
                <i className="bi bi-scissors text-dorado" aria-hidden="true" /> {NEGOCIO.nombre}
              </p>
              <p className="mb-0">Barbería en {NEGOCIO.ciudad}. Reserva tu hora online, sin llamadas.</p>
            </div>
            <div className="col-6 col-md-3">
              <h2 className="h6 text-body mb-2">Horario</h2>
              <p className="mb-1">Lunes a sábado: 10:00 – 20:00</p>
              <p className="mb-0">Domingo: cerrado</p>
            </div>
            <div className="col-6 col-md-4">
              <h2 className="h6 text-body mb-2">Contacto</h2>
              <ul className="list-unstyled mb-0 d-grid gap-1">
                {NEGOCIO.direccion && (
                  <li><i className="bi bi-geo-alt me-2" aria-hidden="true" />{NEGOCIO.direccion}</li>
                )}
                {NEGOCIO.telefono && (
                  <li>
                    <a href={whatsapp(NEGOCIO.telefono)} target="_blank" rel="noreferrer" className="link-secondary">
                      <i className="bi bi-whatsapp me-2" aria-hidden="true" />{NEGOCIO.telefono}
                    </a>
                  </li>
                )}
                {NEGOCIO.instagram && (
                  <li>
                    <a href={`https://instagram.com/${NEGOCIO.instagram}`} target="_blank" rel="noreferrer" className="link-secondary">
                      <i className="bi bi-instagram me-2" aria-hidden="true" />@{NEGOCIO.instagram}
                    </a>
                  </li>
                )}
                {NEGOCIO.email && (
                  <li>
                    <a href={`mailto:${NEGOCIO.email}`} className="link-secondary">
                      <i className="bi bi-envelope me-2" aria-hidden="true" />{NEGOCIO.email}
                    </a>
                  </li>
                )}
                <li>
                  <NavLink to="/reservar" className="link-secondary">
                    <i className="bi bi-calendar-check me-2" aria-hidden="true" />Reservar online
                  </NavLink>
                </li>
              </ul>
            </div>
          </div>
          <div className="d-flex flex-wrap justify-content-between gap-2 border-top mt-4 pt-3">
            <span>© {new Date().getFullYear()} {NEGOCIO.nombre}. Todos los derechos reservados.</span>
            <span>
              Desarrollado por{' '}
              <a href={DESARROLLADOR.url} target="_blank" rel="noreferrer" className="link-secondary">
                {DESARROLLADOR.nombre}
              </a>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

/** Aviso flotante mientras el servidor tarda en responder (p. ej. al despertar). */
function AvisoLento() {
  const [lento, setLento] = useState(false);
  useEffect(() => alCambiarLentitud(setLento), []);
  if (!lento) return null;
  return (
    <div className="aviso-lento small shadow" role="status">
      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
      Preparando la agenda, esto puede tardar unos segundos…
    </div>
  );
}

function NoEncontrada() {
  return (
    <div className="container py-5 text-center">
      <h1 className="titulo">Página no encontrada</h1>
      <NavLink to="/" className="btn btn-dorado mt-3">
        Volver al inicio
      </NavLink>
    </div>
  );
}
