package br.edu.unit.unihub.repository;

import br.edu.unit.unihub.domain.PreferenciaNotificacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PreferenciaNotificacaoRepository extends JpaRepository<PreferenciaNotificacao, UUID> {

    Optional<PreferenciaNotificacao> findByUsuarioId(UUID usuarioId);
}
