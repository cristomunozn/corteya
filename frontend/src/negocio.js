/**
 * Datos públicos de la barbería: se muestran en el inicio y el pie de página.
 * Los campos vacíos ('') no se muestran.
 */
export const NEGOCIO = {
  nombre: 'CorteYa',
  ciudad: 'Providencia, Santiago',
  direccion: '', // p. ej. 'Av. Ejemplo 123, Providencia'
  // Lo que se busca en el mapa embebido de Google Maps (no necesita API key)
  mapa: 'Providencia, Santiago, Chile',
  telefono: '', // p. ej. '+56 9 1234 5678' (también se usa para el enlace de WhatsApp)
  instagram: '', // usuario sin @
  email: '',
};

/** Crédito del desarrollador en el pie de página, como en cualquier sitio hecho para un cliente. */
export const DESARROLLADOR = {
  nombre: 'Cristóbal Muñoz',
  url: 'https://cristomunozn.github.io/portafolio/',
};

export const whatsapp = (tel) => `https://wa.me/${tel.replace(/\D/g, '')}`;
