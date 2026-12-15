package cl.corteya.servicio;

import cl.corteya.repositorio.BarberoRepositorio;
import cl.corteya.repositorio.ServicioRepositorio;
import cl.corteya.web.dto.BarberoDto;
import cl.corteya.web.dto.ServicioDto;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CatalogoServicio {

    private final ServicioRepositorio servicios;
    private final BarberoRepositorio barberos;

    public CatalogoServicio(ServicioRepositorio servicios, BarberoRepositorio barberos) {
        this.servicios = servicios;
        this.barberos = barberos;
    }

    public List<ServicioDto> servicios() {
        return servicios.findByActivoTrueOrderByPrecio().stream().map(ServicioDto::de).toList();
    }

    public List<BarberoDto> barberos() {
        return barberos.findByActivoTrueOrderByNombre().stream().map(BarberoDto::de).toList();
    }
}
