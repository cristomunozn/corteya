package cl.corteya.repositorio;

import cl.corteya.dominio.Servicio;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServicioRepositorio extends JpaRepository<Servicio, Long> {

    List<Servicio> findByActivoTrueOrderByPrecio();
}
