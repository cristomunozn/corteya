import { ESTADOS } from '../utils/formato';

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="d-flex align-items-center gap-2 text-body-secondary py-4 justify-content-center" role="status">
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      {texto}
    </div>
  );
}

export function Alerta({ tipo = 'danger', children }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${tipo} d-flex gap-2 align-items-start`} role="alert">
      <i className={`bi ${tipo === 'danger' ? 'bi-exclamation-triangle' : 'bi-info-circle'} mt-1`} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function EstadoBadge({ estado }) {
  const e = ESTADOS[estado];
  return (
    <span className={`badge text-bg-${e.color} d-inline-flex align-items-center gap-1`}>
      <i className={`bi ${e.icono}`} aria-hidden="true" /> {e.texto}
    </span>
  );
}
