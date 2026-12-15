package cl.corteya.web;

import cl.corteya.servicio.AdminServicio;
import cl.corteya.web.dto.CambioEstado;
import cl.corteya.web.dto.CitaAdminDto;
import cl.corteya.web.dto.Estadisticas;
import jakarta.validation.Valid;
import java.security.Principal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Panel del barbero. Requiere rol ADMIN (ver SeguridadConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminControlador {

    private final AdminServicio admin;

    public AdminControlador(AdminServicio admin) {
        this.admin = admin;
    }

    /** Permite al frontend comprobar si el usuario y la contraseña son correctos. */
    @GetMapping("/sesion")
    public Map<String, String> sesion(Principal usuario) {
        return Map.of("usuario", usuario.getName());
    }

    @GetMapping("/agenda")
    public List<CitaAdminDto> agenda(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return admin.agenda(fecha);
    }

    @PatchMapping("/citas/{id}")
    public CitaAdminDto cambiarEstado(@PathVariable Long id, @Valid @RequestBody CambioEstado cambio) {
        return admin.cambiarEstado(id, cambio.estado());
    }

    /** Ej: /api/admin/estadisticas?mes=2026-12 */
    @GetMapping("/estadisticas")
    public Estadisticas estadisticas(@RequestParam @DateTimeFormat(pattern = "yyyy-MM") YearMonth mes) {
        return admin.estadisticas(mes);
    }
}
