package br.edu.unit.unihub.integration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(prefix = "unihub.notificacoes", name = "provedor",
        havingValue = "dev", matchIfMissing = true)
public class DevTelegramSender implements TelegramSender {

    private static final Logger log = LoggerFactory.getLogger(DevTelegramSender.class);

    @Override
    public void enviar(String chatId, String texto) {
        log.info("[telegram-dev] chatId={} texto={}", chatId, texto);
    }
}
