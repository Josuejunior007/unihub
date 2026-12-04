package br.edu.unit.unihub.integration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(prefix = "unihub.notificacoes", name = "provedor",
        havingValue = "dev", matchIfMissing = true)
public class DevPushSender implements PushSender {

    private static final Logger log = LoggerFactory.getLogger(DevPushSender.class);

    @Override
    public void enviar(String destinatario, String titulo, String corpo) {
        log.info("[push-dev] destinatario={} titulo={} corpo={}", destinatario, titulo, corpo);
    }
}
