package cl.corteya.web;

import cl.corteya.servicio.CatalogoServicio;
import cl.corteya.servicio.DisponibilidadServicio;
import cl.corteya.web.dto.BarberoDto;
import cl.corteya.web.dto.DisponibilidadRespuesta;
import cl.corteya.web.dto.ServicioDto;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CatalogoControlador {

    private final CatalogoServicio catalogo;
    private final DisponibilidadServicio disponibilidad;

    public CatalogoControlador(CatalogoServicio catalogo, DisponibilidadServicio disponibilidad) {
        this.catalogo = catalogo;
        this.disponibilidad = disponibilidad;
    }

    @GetMapping("/servicios")
    public List<ServicioDto> servicios() {
        return catalogo.servicios();
    }

    @GetMapping("/barberos")
    public List<BarberoDto> barberos() {
        return catalogo.barberos();
    }

    /** Horas libres de un barbero para un servicio en un día. Ej: /api/disponibilidad?barberoId=1&servicioId=2&fecha=2026-12-16 */
    @GetMapping("/disponibilidad")
    public DisponibilidadRespuesta disponibilidad(@RequestParam Long barberoId,
                                                  @RequestParam Long servicioId,
                                                  @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return disponibilidad.consultar(barberoId, servicioId, fecha);
    }
}
