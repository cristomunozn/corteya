package cl.corteya.web.dto;

import cl.corteya.dominio.EstadoCita;
import jakarta.validation.constraints.NotNull;

public record CambioEstado(@NotNull(message = "indica el nuevo estado") EstadoCita estado) {
}
