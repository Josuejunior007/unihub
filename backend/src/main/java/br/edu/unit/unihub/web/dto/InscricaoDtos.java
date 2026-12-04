package br.edu.unit.unihub.web.dto;

import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.StatusInscricao;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import br.edu.unit.unihub.domain.enums.Turno;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class InscricaoDtos {

    private InscricaoDtos() {
    }

    public record InscricaoResumoDto(
            UUID id,
            UUID oportunidadeId,
            String oportunidadeTitulo,
            TipoOportunidade tipo,
            StatusInscricao status,
            Instant criadaEm,
            Instant atualizadaEm,
            String justificativaCancelamento,
            String parecer) {
    }

    public record CandidatoAlunoDto(
            UUID id,
            String nome,
            Curso curso,
            int periodo,
            Turno turno,
            String email) {
    }

    public record CandidatoDto(
            UUID inscricaoId,
            StatusInscricao status,
            Instant criadaEm,
            CandidatoAlunoDto aluno,
            OportunidadeDtos.CompatibilidadeResumoDto compatibilidade,
            String justificativaCancelamento) {
    }

    public record CancelarInscricaoRequest(
            @NotBlank(message = "Informe a justificativa")
            @Size(min = 15, max = 500, message = "Justificativa deve ter entre 15 e 500 caracteres")
            String justificativa) {
    }

    public record AvaliarInscricaoRequest(
            @NotNull(message = "Informe o resultado") StatusInscricao status,
            @Size(max = 500, message = "Parecer deve ter no máximo 500 caracteres") String parecer) {
    }
}
