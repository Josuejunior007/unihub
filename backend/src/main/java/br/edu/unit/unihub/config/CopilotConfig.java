package br.edu.unit.unihub.config;

import br.edu.unit.unihub.integration.CopilotClient;
import br.edu.unit.unihub.integration.DeepSeekCopilotClient;
import br.edu.unit.unihub.integration.StubCopilotClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Escolhe o adaptador do UniHub Copilot.
 *
 * <p>Valores de {@code unihub.copilot.provedor}:
 * <ul>
 *   <li>{@code auto} (padrão) — usa a DeepSeek se houver chave configurada, senão o stub;</li>
 *   <li>{@code deepseek} — força a API da DeepSeek (falha na subida se faltar a chave);</li>
 *   <li>{@code stub} — força as respostas determinísticas, sem chamadas externas.</li>
 * </ul>
 */
@Configuration
public class CopilotConfig {

    private static final Logger log = LoggerFactory.getLogger(CopilotConfig.class);

    private static final String MODO_AUTO = "auto";

    @Bean
    public CopilotClient copilotClient(AppProperties propriedades) {
        AppProperties.Copilot copilot = propriedades.copilot();
        String provedor = copilot == null || copilot.provedor() == null || copilot.provedor().isBlank()
                ? MODO_AUTO : copilot.provedor().strip().toLowerCase();
        String chave = copilot == null || copilot.deepseek() == null
                ? null : copilot.deepseek().apiKey();

        if ("stub".equals(provedor)) {
            return new StubCopilotClient();
        }
        if ("deepseek".equals(provedor)) {
            return new DeepSeekCopilotClient(propriedades);
        }
        if (!MODO_AUTO.equals(provedor)) {
            log.warn("unihub.copilot.provedor='{}' desconhecido; usando o modo automático.", provedor);
        }
        if (chave != null && !chave.isBlank()) {
            return new DeepSeekCopilotClient(propriedades);
        }
        log.info("""
                UniHub Copilot em modo STUB (respostas determinísticas, sem IA).
                Para ativar a IA, defina a variável de ambiente DEEPSEEK_API_KEY e reinicie a aplicação.""");
        return new StubCopilotClient();
    }
}
