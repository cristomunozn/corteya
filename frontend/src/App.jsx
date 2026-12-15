import { useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { ES_DEMO } from './api';
import { reiniciarDemo } from './api/demo/demoApi';
import Inicio from './pages/Inicio';
import MiReserva from './pages/MiReserva';
import Panel from './pages/Panel';
import Reservar from './pages/Reservar';

const enlaces = [
  { a: '/', texto: 'Inicio', fin: true },
  { a: '/reservar', texto: 'Reservar' },
  { a: '/mi-reserva', texto: 'Mi reserva' },
  { a: '/panel', texto: 'Panel barbero', icono: 'bi-lock' },
];

export default function App() {
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <div className="d-flex flex-column min-vh-100">
      {ES_DEMO && <AvisoDemo />}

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

      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/reservar" element={<Reservar />} />
          <Route path="/mi-reserva" element={<MiReserva />} />
          <Route path="/panel" element={<Panel />} />
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>

      <footer className="border-top py-4 mt-5 text-body-secondary small">
        <div className="container d-flex flex-wrap justify-content-between gap-2">
          <span>
            <i className="bi bi-scissors text-dorado" aria-hidden="true" /> CorteYa · Barbería ficticia para portafolio
          </span>
          <span>Lunes a sábado · 10:00 a 20:00</span>
        </div>
      </footer>
    </div>
  );
}

function AvisoDemo() {
  return (
    <div className="aviso-demo small py-2">
      <div className="container d-flex flex-wrap align-items-center justify-content-center gap-2 text-center">
        <span>
          <i className="bi bi-stars me-1" aria-hidden="true" />
          <strong>Modo demo:</strong> las reservas se guardan solo en tu navegador. Panel: <code>admin</code> / <code>barberia123</code>
        </span>
        <button
          type="button"
          className="btn btn-sm btn-outline-light py-0"
          onClick={() => {
            reiniciarDemo();
            window.location.reload();
          }}
        >
          <i className="bi bi-arrow-counterclockwise me-1" aria-hidden="true" />
          Reiniciar datos
        </button>
      </div>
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
