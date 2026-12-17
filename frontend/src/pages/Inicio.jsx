import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Alerta, Cargando } from '../components/Comunes';
import { NEGOCIO, whatsapp } from '../negocio';
import { dinero, duracion } from '../utils/formato';

export default function Inicio() {
  const [servicios, setServicios] = useState(null);
  const [barberos, setBarberos] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([api.servicios(), api.barberos()])
      .then(([s, b]) => {
        setServicios(s);
        setBarberos(b);
      })
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container py-5">
          <div className="row align-items-center g-5 py-lg-4">
            <div className="col-lg-7">
              <p className="text-dorado fw-semibold mb-2 text-uppercase small letra-espaciada">Barbería · {NEGOCIO.ciudad}</p>
              <h1 className="titulo display-4 mb-3">Tu corte, a la hora que quieras.</h1>
              <p className="lead text-body-secondary mb-4">
                Elige servicio, barbero y hora en menos de un minuto. Sin llamadas ni esperas: recibes un código para
                consultar o cancelar tu reserva cuando quieras.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/reservar" className="btn btn-dorado btn-lg">
                  <i className="bi bi-calendar-plus me-2" aria-hidden="true" />
                  Reservar hora
                </Link>
                <Link to="/mi-reserva" className="btn btn-outline-light btn-lg">
                  Ya tengo una reserva
                </Link>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="tarjeta-horario p-4 rounded-4">
                <h2 className="h5 mb-3">
                  <i className="bi bi-clock text-dorado me-2" aria-hidden="true" />
                  Horario de atención
                </h2>
                <dl className="row mb-0 small">
                  <dt className="col-6 fw-normal text-body-secondary">Lunes a sábado</dt>
                  <dd className="col-6 text-end">10:00 – 20:00</dd>
                  <dt className="col-6 fw-normal text-body-secondary">Domingo</dt>
                  <dd className="col-6 text-end">Cerrado</dd>
                  <dt className="col-6 fw-normal text-body-secondary">Reservas</dt>
                  <dd className="col-6 text-end mb-0">Hasta 30 días antes</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <Alerta>{error}</Alerta>

        <section className="py-5" aria-labelledby="titulo-servicios">
          <h2 id="titulo-servicios" className="titulo h1 mb-4">Servicios</h2>
          {!servicios && !error && <Cargando />}
          <div className="row g-3">
            {servicios?.map((s) => (
              <div className="col-sm-6 col-lg-4" key={s.id}>
                <Link to={`/reservar?servicio=${s.id}`} className="card h-100 tarjeta-servicio text-decoration-none">
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <h3 className="h5 mb-0">{s.nombre}</h3>
                      <span className="fw-bold text-dorado text-nowrap">{dinero(s.precio)}</span>
                    </div>
                    <p className="text-body-secondary small flex-grow-1">{s.descripcion}</p>
                    <div className="d-flex justify-content-between align-items-center small">
                      <span className="text-body-secondary">
                        <i className="bi bi-hourglass-split me-1" aria-hidden="true" />
                        {duracion(s.duracionMinutos)}
                      </span>
                      <span className="text-dorado">
                        Reservar <i className="bi bi-arrow-right" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="pb-4" aria-labelledby="titulo-equipo">
          <h2 id="titulo-equipo" className="titulo h1 mb-4">Nuestro equipo</h2>
          {!barberos && !error && <Cargando />}
          <div className="row g-3">
            {barberos?.map((b) => (
              <div className="col-md-4" key={b.id}>
                <div className="card h-100">
                  <div className="card-body d-flex align-items-center gap-3">
                    <div className="avatar" aria-hidden="true">
                      {b.nombre.split(' ').map((p) => p[0]).join('')}
                    </div>
                    <div className="flex-grow-1">
                      <h3 className="h6 mb-1">{b.nombre}</h3>
                      <p className="small text-body-secondary mb-1">{b.especialidad}</p>
                      <Link to={`/reservar?barbero=${b.id}`} className="small">
                        Reservar con {b.nombre.split(' ')[0]} <i className="bi bi-arrow-right" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="py-5" aria-labelledby="titulo-ubicacion">
          <div className="row g-4 align-items-center">
            <div className="col-lg-4">
              <h2 id="titulo-ubicacion" className="titulo h1 mb-3">Dónde estamos</h2>
              <p className="text-body-secondary mb-3">
                <i className="bi bi-geo-alt text-dorado me-2" aria-hidden="true" />
                {NEGOCIO.direccion || NEGOCIO.ciudad}
              </p>
              <p className="text-body-secondary mb-4">Lunes a sábado de 10:00 a 20:00. Llega 5 minutos antes de tu hora.</p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/reservar" className="btn btn-dorado">
                  <i className="bi bi-calendar-plus me-2" aria-hidden="true" />
                  Reservar hora
                </Link>
                {NEGOCIO.telefono && (
                  <a href={whatsapp(NEGOCIO.telefono)} target="_blank" rel="noreferrer" className="btn btn-outline-light">
                    <i className="bi bi-whatsapp me-2" aria-hidden="true" />
                    WhatsApp
                  </a>
                )}
              </div>
            </div>
            <div className="col-lg-8">
              <iframe
                className="mapa"
                title={`Mapa: ${NEGOCIO.nombre}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(NEGOCIO.direccion || NEGOCIO.mapa)}&z=15&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
