package br.edu.unit.unihub.web.dto;

import br.edu.unit.unihub.domain.enums.AreaInteresse;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.Set;
import java.util.UUID;

public final class CopilotDtos {

    private CopilotDtos() {
    }

    public record CopilotRequest(
            @NotBlank(message = "Informe a mensagem")
            @Size(max = 2000, message = "Mensagem deve ter no máximo 2000 caracteres") String mensagem,
            UUID oportunidadeId) {
    }

    public record CopilotRespostaDto(String resposta, List<String> fontes, boolean requerHumano) {
    }

    public record AssistenteDescricaoRequest(
            @NotBlank(message = "Informe os tópicos")
            @Size(min = 3, max = 1000, message = "Tópicos devem ter entre 3 e 1000 caracteres")
            String topicos) {
    }

    public record RequisitosSugeridosDto(Set<String> habilidades, Set<AreaInteresse> areasEixos) {
    }

    public record AssistenteDescricaoResponse(
            String descricaoSugerida,
            RequisitosSugeridosDto requisitosSugeridos) {
    }
}
