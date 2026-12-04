package br.edu.unit.unihub.repository;

import br.edu.unit.unihub.domain.PerfilAluno;
import br.edu.unit.unihub.domain.enums.Role;
import br.edu.unit.unihub.domain.enums.StatusUsuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PerfilAlunoRepository extends JpaRepository<PerfilAluno, UUID> {

    Optional<PerfilAluno> findByUsuarioId(UUID usuarioId);

    boolean existsByUsuarioId(UUID usuarioId);

    @Query("""
            select distinct p from PerfilAluno p
            join fetch p.usuario u
            where u.role = :role and u.status = :status
            """)
    List<PerfilAluno> listarPorPapelEStatus(@Param("role") Role role, @Param("status") StatusUsuario status);
}
