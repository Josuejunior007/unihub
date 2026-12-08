package br.edu.unit.unihub.config;

import br.edu.unit.unihub.integration.CopilotClient;
import br.edu.unit.unihub.integration.DeepSeekCopilotClient;
import org.springframework.boot.actuate.info.Info;
import org.springframework.boot.actuate.info.InfoContributor;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Expõe em {@code GET /actuator/info} qual adaptador do Copilot está ativo,
 * para diagnosticar rapidamente se a IA foi realmente habilitada.
 * Nunca inclui a chave da API.
 */
@Component
public class CopilotInfoContributor implements InfoContributor {

    private final CopilotClient copilotClient;

    public CopilotInfoContributor(CopilotClient copilotClient) {
        this.copilotClient = copilotClient;
    }

    @Override
    public void contribute(Info.Builder builder) {
        Map<String, Object> detalhe = new LinkedHashMap<>();
        if (copilotClient instanceof DeepSeekCopilotClient deepSeek) {
            detalhe.put("modo", "deepseek");
            detalhe.put("modelo", deepSeek.modelo());
        } else {
            detalhe.put("modo", "stub");
        }
        builder.withDetail("copilot", detalhe);
    }
}
