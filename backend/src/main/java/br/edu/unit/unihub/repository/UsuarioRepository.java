package br.edu.unit.unihub.repository;

import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.domain.enums.Role;
import br.edu.unit.unihub.domain.enums.StatusUsuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UsuarioRepository extends JpaRepository<Usuario, UUID> {

    Optional<Usuario> findByCpf(String cpf);

    Optional<Usuario> findByEmail(String email);

    boolean existsByCpf(String cpf);

    boolean existsByEmail(String email);

    List<Usuario> findByRoleAndStatus(Role role, StatusUsuario status);

    List<Usuario> findByRoleInAndStatus(Collection<Role> roles, StatusUsuario status);

    List<Usuario> findByStatus(StatusUsuario status);

    long countByRoleAndStatus(Role role, StatusUsuario status);
}
