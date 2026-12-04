package br.edu.unit.unihub.web.dto;

import br.edu.unit.unihub.domain.enums.AreaInteresse;
import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.Experiencia;
import br.edu.unit.unihub.domain.enums.FaixaCompatibilidade;
import br.edu.unit.unihub.domain.enums.SlotHorario;
import br.edu.unit.unihub.domain.enums.StatusOportunidade;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import br.edu.unit.unihub.matching.CriterioCompatibilidade;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;

public final class OportunidadeDtos {

    private OportunidadeDtos() {
    }

    public record RequisitosRequest(
            Set<Curso> cursosElegiveis,
            Set<String> habilidadesExigidas,
            Set<AreaInteresse> areasEixos,
            Integer periodoMin,
            Integer periodoMax,
            Set<SlotHorario> horariosExigidos,
            Set<Experiencia> experienciasExigidas) {
    }

    public record RequisitosDto(
            Set<Curso> cursosElegiveis,
            Set<String> habilidadesExigidas,
            Set<AreaInteresse> areasEixos,
            Integer periodoMin,
            Integer periodoMax,
            Set<SlotHorario> horariosExigidos,
            Set<Experiencia> experienciasExigidas) {
    }

    public record OportunidadeRequest(
            @NotNull(message = "Informe o tipo da oportunidade") TipoOportunidade tipo,
            @NotBlank(message = "Informe o título")
            @Size(max = 160, message = "Título deve ter no máximo 160 caracteres") String titulo,
            @NotBlank(message = "Informe a descrição")
            @Size(max = 4000, message = "Descrição deve ter no máximo 4000 caracteres") String descricao,
            RequisitosRequest requisitos,
            @Min(value = 1, message = "A vaga deve ter ao menos 1 vaga") int vagas,
            @NotNull(message = "Informe o prazo de inscrição")
            @Future(message = "O prazo de inscrição deve ser futuro") LocalDate prazoInscricao,
            @Size(max = 500) String editalUrl,
            @Size(max = 4000) String orientacoesCandidaturaExterna) {
    }

    public record CriterioDto(
            CriterioCompatibilidade criterio,
            boolean exigido,
            double pesoMaximo,
            double pontosObtidos,
            boolean atendido,
            String detalhe) {
    }

    public record CompatibilidadeResumoDto(double percentual, FaixaCompatibilidade faixa) {
    }

    public record CompatibilidadeDetalheDto(
            double percentual,
            FaixaCompatibilidade faixa,
            List<CriterioDto> criterios) {
    }

    public record OportunidadeResumoDto(
            UUID id,
            TipoOportunidade tipo,
            String titulo,
            String responsavelNome,
            Set<Curso> cursosElegiveis,
            LocalDate prazoInscricao,
            int vagas,
            StatusOportunidade status,
            boolean inscricaoAberta,
            boolean encerramentoIminente,
            CompatibilidadeResumoDto compatibilidade) {
    }

    public record OportunidadeDetalheDto(
            UUID id,
            TipoOportunidade tipo,
            String titulo,
            String descricao,
            String responsavelNome,
            int vagas,
            LocalDate prazoInscricao,
            String editalUrl,
            String orientacoesCandidaturaExterna,
            StatusOportunidade status,
            boolean inscricaoAberta,
            boolean encerramentoIminente,
            RequisitosDto requisitos,
            CompatibilidadeDetalheDto compatibilidade,
            Boolean jaInscrito,
            UUID inscricaoId,
            String parecerCopex,
            Boolean versaoHomologada) {
    }

    public record PaginaDto<T>(List<T> content, int page, int size, long totalElements, int totalPages) {
    }
}
