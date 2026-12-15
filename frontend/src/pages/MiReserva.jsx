import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { Alerta, EstadoBadge } from '../components/Comunes';
import { dinero, fechaLarga, hora } from '../utils/formato';

export default function MiReserva() {
  const [params, setParams] = useSearchParams();
  const [codigo, setCodigo] = useState(params.get('codigo') ?? '');
  const [reserva, setReserva] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  const buscar = useCallback(async (cod) => {
    setCargando(true);
    setError(null);
    setReserva(null);
    setConfirmando(false);
    try {
      setReserva(await api.buscarReserva(cod));
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    const cod = params.get('codigo');
    if (cod) buscar(cod);
  }, [params, buscar]);

  async function cancelar() {
    setCargando(true);
    setError(null);
    try {
      setReserva(await api.cancelarReserva(reserva.codigo));
      setConfirmando(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  const futura = reserva && new Date(reserva.inicio) > new Date();

  return (
    <div className="container py-5" style={{ maxWidth: 560 }}>
      <h1 className="titulo mb-2">Mi reserva</h1>
      <p className="text-body-secondary mb-4">Escribe el código de 6 caracteres que recibiste al reservar.</p>

      <form
        className="d-flex gap-2 mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (codigo.trim()) setParams({ codigo: codigo.trim().toUpperCase() });
        }}
      >
        <label htmlFor="codigo" className="visually-hidden">Código de reserva</label>
        <input
          id="codigo"
          className="form-control form-control-lg text-uppercase codigo-input"
          placeholder="Ej: K7M3QP"
          maxLength={12}
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          autoComplete="off"
        />
        <button className="btn btn-dorado btn-lg" type="submit" disabled={cargando || !codigo.trim()}>
          Buscar
        </button>
      </form>

      <Alerta>{error}</Alerta>

      {reserva && (
        <div className="card">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="codigo">{reserva.codigo}</span>
              <EstadoBadge estado={reserva.estado} />
            </div>
            <ul className="list-unstyled d-grid gap-2 mb-0">
              <li><i className="bi bi-person-circle text-dorado me-2" aria-hidden="true" />{reserva.cliente}</li>
              <li><i className="bi bi-scissors text-dorado me-2" aria-hidden="true" />{reserva.servicio} · {dinero(reserva.precio)}</li>
              <li><i className="bi bi-person text-dorado me-2" aria-hidden="true" />{reserva.barbero}</li>
              <li><i className="bi bi-calendar-event text-dorado me-2" aria-hidden="true" />{fechaLarga(reserva.inicio.slice(0, 10))}, {hora(reserva.inicio)} a {hora(reserva.fin)}</li>
            </ul>
          </div>
          {reserva.estado === 'CONFIRMADA' && futura && (
            <div className="card-footer bg-transparent">
              {confirmando ? (
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <span className="me-auto">¿Seguro que quieres cancelar?</span>
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setConfirmando(false)}>No</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={cancelar} disabled={cargando}>Sí, cancelar</button>
                </div>
              ) : (
                <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setConfirmando(true)}>
                  <i className="bi bi-x-circle me-1" aria-hidden="true" />
                  Cancelar reserva
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
