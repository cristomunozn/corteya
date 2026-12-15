package cl.corteya.web.dto;

import cl.corteya.dominio.Barbero;

public record BarberoDto(Long id, String nombre, String especialidad) {
    public static BarberoDto de(Barbero b) {
        return new BarberoDto(b.getId(), b.getNombre(), b.getEspecialidad());
    }
}
