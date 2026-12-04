package br.edu.unit.unihub.web.dto;

import br.edu.unit.unihub.domain.enums.FaixaCompatibilidade;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.Map;

public final class CopexDtos {

    private CopexDtos() {
    }

    public record PendenciasDto(
            List<OportunidadeDtos.OportunidadeResumoDto> oportunidades,
            List<UsuarioDto> contas) {
    }

    public record DevolverRequest(
            @NotBlank(message = "Informe a justificativa")
            @Size(min = 10, max = 2000, message = "Justificativa deve ter entre 10 e 2000 caracteres")
            String justificativa) {
    }

    public record RejeitarContaRequest(
            @NotBlank(message = "Informe a justificativa")
            @Size(min = 10, max = 2000, message = "Justificativa deve ter entre 10 e 2000 caracteres")
            String justificativa) {
    }

    public record DistribuicaoDto(String chave, long total) {
    }

    public record FaixaTotalDto(FaixaCompatibilidade faixa, long total) {
    }

    public record MetricasDto(
            long totalAlunosAtivos,
            long totalVagasPublicadas,
            long totalInscricoes,
            long totalCancelamentos,
            long totalAcessos,
            double taxaConversaoPercentual,
            Map<TipoOportunidade, Long> inscricoesPorTipo,
            List<DistribuicaoDto> distribuicaoPorCurso,
            List<DistribuicaoDto> distribuicaoPorTurno,
            List<FaixaTotalDto> distribuicaoCompatibilidade) {
    }
}
