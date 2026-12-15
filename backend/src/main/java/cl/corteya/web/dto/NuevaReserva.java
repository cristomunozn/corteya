package cl.corteya.web.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;

public record NuevaReserva(
        @NotNull(message = "elige un barbero") Long barberoId,
        @NotNull(message = "elige un servicio") Long servicioId,
        @NotNull(message = "elige una fecha") LocalDate fecha,
        @NotNull(message = "elige una hora") LocalTime hora,
        @NotBlank(message = "escribe tu nombre")
        @Size(max = 80, message = "el nombre puede tener hasta 80 caracteres")
        String nombre,
        @NotBlank(message = "escribe tu teléfono")
        @Pattern(regexp = "^\\+?[0-9 ]{8,15}$", message = "escribe un teléfono válido, por ejemplo +56 9 1234 5678")
        String telefono,
        @Email(message = "escribe un correo válido")
        @Size(max = 120, message = "el correo puede tener hasta 120 caracteres")
        String email) {
}
