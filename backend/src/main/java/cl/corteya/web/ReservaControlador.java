package cl.corteya.web;

import cl.corteya.servicio.ReservaServicio;
import cl.corteya.web.dto.NuevaReserva;
import cl.corteya.web.dto.ReservaRespuesta;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reservas")
public class ReservaControlador {

    private final ReservaServicio reservas;

    public ReservaControlador(ReservaServicio reservas) {
        this.reservas = reservas;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReservaRespuesta reservar(@Valid @RequestBody NuevaReserva datos) {
        return reservas.reservar(datos);
    }

    @GetMapping("/{codigo}")
    public ReservaRespuesta buscar(@PathVariable String codigo) {
        return reservas.buscar(codigo);
    }

    @PostMapping("/{codigo}/cancelar")
    public ReservaRespuesta cancelar(@PathVariable String codigo) {
        return reservas.cancelar(codigo);
    }
}
