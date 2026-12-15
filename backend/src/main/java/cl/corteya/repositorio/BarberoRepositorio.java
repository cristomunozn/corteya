package cl.corteya.repositorio;

import cl.corteya.dominio.Barbero;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BarberoRepositorio extends JpaRepository<Barbero, Long> {

    List<Barbero> findByActivoTrueOrderByNombre();

    /**
     * Bloquea la fila del barbero (SELECT ... FOR UPDATE) hasta el fin de la transacción.
     * Así dos personas que reservan al mismo barbero a la vez se atienden de a una
     * y nunca quedan dos citas en el mismo horario.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Barbero b where b.id = :id")
    Optional<Barbero> bloquearPorId(@Param("id") Long id);
}
