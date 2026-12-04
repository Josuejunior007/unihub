package br.edu.unit.unihub.web.dto;

import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.AreaInteresse;
import br.edu.unit.unihub.domain.enums.Experiencia;
import br.edu.unit.unihub.domain.enums.SlotHorario;
import br.edu.unit.unihub.domain.enums.Turno;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public final class PerfilDtos {

    private PerfilDtos() {
    }

    public record PerfilRequest(
            @NotNull(message = "Informe o curso") Curso curso,
            @Min(value = 1, message = "Período mínimo é 1") @Max(value = 12, message = "Período máximo é 12")
            int periodo,
            @NotNull(message = "Informe o turno") Turno turno,
            Set<String> habilidades,
            Set<AreaInteresse> areasInteresse,
            Set<SlotHorario> horariosDisponiveis,
            Set<Experiencia> experiencias,
            @Email(message = "E-mail de contato inválido") String emailContato) {
    }

    public record PerfilDto(
            UUID id,
            Curso curso,
            int periodo,
            Turno turno,
            Set<String> habilidades,
            Set<AreaInteresse> areasInteresse,
            Set<SlotHorario> horariosDisponiveis,
            Set<Experiencia> experiencias,
            String emailContato,
            Instant atualizadoEm) {
    }
}
