package br.edu.unit.unihub.integration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

/**
 * Adaptador de desenvolvimento: registra o e-mail em log e em memória.
 * Usado nos testes para recuperar tokens de confirmação/recuperação.
 */
@Component
@ConditionalOnProperty(prefix = "unihub.notificacoes", name = "provedor",
        havingValue = "dev", matchIfMissing = true)
public class DevEmailSender implements EmailSender {

    private static final Logger log = LoggerFactory.getLogger(DevEmailSender.class);

    private final List<Mensagem> enviadas = Collections.synchronizedList(new ArrayList<>());

    @Override
    public void enviar(String para, String assunto, String corpo) {
        Mensagem mensagem = new Mensagem(para, assunto, corpo, Instant.now());
        enviadas.add(mensagem);
        log.info("[email-dev] para={} assunto={} corpo={}", para, assunto, corpo);
    }

    public List<Mensagem> enviadas() {
        synchronized (enviadas) {
            return List.copyOf(enviadas);
        }
    }

    public Optional<Mensagem> ultimaPara(String email) {
        synchronized (enviadas) {
            return enviadas.stream()
                    .filter(m -> m.para().equalsIgnoreCase(email))
                    .reduce((primeira, segunda) -> segunda);
        }
    }

    public record Mensagem(String para, String assunto, String corpo, Instant em) {
    }
}
