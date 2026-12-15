package cl.corteya.web.dto;

import cl.corteya.dominio.Servicio;

public record ServicioDto(Long id, String nombre, String descripcion, int duracionMinutos, int precio) {
    public static ServicioDto de(Servicio s) {
        return new ServicioDto(s.getId(), s.getNombre(), s.getDescripcion(), s.getDuracionMinutos(), s.getPrecio());
    }
}
