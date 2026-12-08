package br.edu.unit.unihub.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "unihub")
public record AppProperties(
        String frontendUrl,
        Jwt jwt,
        Institucional institucional,
        Cors cors,
        Notificacoes notificacoes,
        Copilot copilot) {

    public record Jwt(String secret, int expiracaoHoras) {
    }

    public record Institucional(List<String> dominios) {
    }

    public record Cors(List<String> origins) {
    }

    public record Notificacoes(String provedor, int limiteCompatibilidade) {
    }

    public record Copilot(String provedor, Deepseek deepseek) {

        /**
         * Credenciais e ajustes da API DeepSeek (formato OpenAI). {@code apiKey} vem
         * sempre de variável de ambiente e nunca é versionada.
         */
        public record Deepseek(
                String apiKey,
                String baseUrl,
                String modelo,
                Integer timeoutSegundos,
                Integer maxTokens,
                Double temperatura) {
        }
    }
}
