package br.edu.unit.unihub.web.dto;

import br.edu.unit.unihub.domain.enums.Role;
import br.edu.unit.unihub.domain.enums.StatusUsuario;

import java.time.Instant;
import java.util.UUID;

public record UsuarioDto(
        UUID id,
        String nomeCompleto,
        String email,
        String cpfMascarado,
        Role role,
        StatusUsuario status,
        boolean emailConfirmado,
        Instant criadoEm) {
}
