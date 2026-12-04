package br.edu.unit.unihub.repository;

import br.edu.unit.unihub.domain.TokenAcesso;
import br.edu.unit.unihub.domain.enums.TipoToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface TokenAcessoRepository extends JpaRepository<TokenAcesso, UUID> {

    Optional<TokenAcesso> findByHashAndTipo(String hash, TipoToken tipo);
}
