package br.edu.unit.unihub.repository;

import br.edu.unit.unihub.domain.AcessoRegistro;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface AcessoRegistroRepository extends JpaRepository<AcessoRegistro, UUID> {
}
