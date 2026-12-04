package br.edu.unit.unihub.web.dto;

import br.edu.unit.unihub.domain.enums.CanalNotificacao;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public final class NotificacaoDtos {

    private NotificacaoDtos() {
    }

    public record NotificacaoDto(
            UUID id,
            String titulo,
            String mensagem,
            String link,
            CanalNotificacao canal,
            boolean lida,
            Instant criadaEm) {
    }

    public record PreferenciasDto(
            boolean push,
            boolean email,
            boolean telegram,
            Set<TipoOportunidade> tiposInteresse,
            boolean telegramVinculado) {
    }

    public record PreferenciasRequest(
            boolean push,
            boolean email,
            boolean telegram,
            Set<TipoOportunidade> tiposInteresse) {
    }

    public record VincularTelegramRequest(
            @NotBlank(message = "Informe o chatId do Telegram")
            @Size(max = 40) String chatId) {
    }

    public record TelegramStatusDto(boolean vinculado, String chatIdMascarado) {
    }

    public record ContagemDto(long total) {
    }
}
