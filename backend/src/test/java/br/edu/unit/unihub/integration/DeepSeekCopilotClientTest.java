package br.edu.unit.unihub.integration;

import br.edu.unit.unihub.config.AppProperties;
import br.edu.unit.unihub.web.erro.ApiException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.ClientHttpRequestFactory;
import org.springframework.mock.http.client.MockClientHttpRequest;
import org.springframework.mock.http.client.MockClientHttpResponse;

import java.io.IOException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Testes do adaptador DeepSeek sem rede: uma fábrica de requisições falsa
 * captura o corpo enviado e devolve a resposta canônica da API.
 */
class DeepSeekCopilotClientTest {

    private static final String DOSSIE = """
            Título: Monitoria de Algoritmos
            Tipo: Monitoria
            Prazo de inscrição: 2026-12-20
            Edital: https://unit.br/editais/monitoria.pdf""";

    private static final String RESPOSTA_OK = """
            {"id":"chatcmpl-1","object":"chat.completion","created":1,"model":"deepseek-flash",
             "choices":[{"index":0,"finish_reason":"stop",
                         "message":{"role":"assistant","content":"A monitoria exige Java e Algoritmos."}}]}
            """;

    private final ObjectMapper jackson = new ObjectMapper();
    private final AtomicReference<MockClientHttpRequest> capturada = new AtomicReference<>();

    @Test
    void enviaContratoEsperadoEPreservaFontes() throws Exception {
        DeepSeekCopilotClient cliente = cliente(RESPOSTA_OK, HttpStatus.OK);

        CopilotClient.Resposta resposta = cliente.responder(
                "Quais são os pré-requisitos desta vaga?", DOSSIE);

        MockClientHttpRequest requisicao = capturada.get();
        assertThat(requisicao.getURI().getPath()).isEqualTo("/chat/completions");
        assertThat(requisicao.getMethod()).isEqualTo(HttpMethod.POST);
        assertThat(requisicao.getHeaders().getFirst(HttpHeaders.AUTHORIZATION))
                .isEqualTo("Bearer chave-de-teste");

        JsonNode corpo = jackson.readTree(requisicao.getBodyAsString());
        assertThat(corpo.path("model").asText()).isEqualTo("deepseek-flash");
        assertThat(corpo.path("max_tokens").asInt()).isEqualTo(120);
        assertThat(corpo.path("thinking").path("type").asText()).isEqualTo("disabled");
        assertThat(corpo.path("stream").asBoolean()).isFalse();
        assertThat(corpo.path("messages").get(0).path("role").asText()).isEqualTo("system");
        assertThat(corpo.path("messages").get(1).path("content").asText())
                .contains("Monitoria de Algoritmos")
                .contains("Quais são os pré-requisitos desta vaga?");

        assertThat(resposta.texto()).isEqualTo("A monitoria exige Java e Algoritmos.");
        assertThat(resposta.fontes())
                .containsExactly("Metadados oficiais da vaga", "Edital anexo");
        assertThat(resposta.requerHumano()).isFalse();
    }

    @Test
    void mascaraPiiAntesDeEnviarParaAApi() throws Exception {
        DeepSeekCopilotClient cliente = cliente(RESPOSTA_OK, HttpStatus.OK);

        cliente.responder(
                "Meu CPF é 111.444.777-35, e-mail aluno@unit.br, telefone (11) 98765-4321",
                DOSSIE);

        String enviado = capturada.get().getBodyAsString();
        assertThat(enviado)
                .doesNotContain("111.444.777-35")
                .doesNotContain("aluno@unit.br")
                .doesNotContain("98765-4321")
                .contains("[CPF]")
                .contains("[e-mail]")
                .contains("[telefone]");
    }

    @Test
    void removeMarcadorEAcionaEncaminhamentoHumano() throws Exception {
        String respostaComMarcador = """
                {"choices":[{"message":{"role":"assistant",
                 "content":"Essa regra não consta nos metadados.\\n[ENCAMINHAR]"}}]}
                """;
        DeepSeekCopilotClient cliente = cliente(respostaComMarcador, HttpStatus.OK);

        CopilotClient.Resposta resposta = cliente.responder("É eliminatório?", DOSSIE);

        assertThat(resposta.texto()).isEqualTo("Essa regra não consta nos metadados.");
        assertThat(resposta.requerHumano()).isTrue();
    }

    @Test
    void semDossieNaoCitaFontes() {
        DeepSeekCopilotClient cliente = cliente(RESPOSTA_OK, HttpStatus.OK);

        CopilotClient.Resposta resposta = cliente.responder("Como faço minha inscrição?", null);

        assertThat(resposta.fontes()).isEmpty();
        assertThat(capturada.get().getBodyAsString())
                .contains("Nenhuma oportunidade específica foi selecionada");
    }

    @Test
    void falhaDaApiViraErroDeGatewaySemVazarDetalhes() {
        DeepSeekCopilotClient cliente = cliente(
                "{\"error\":{\"message\":\"Authentication Fails\"}}", HttpStatus.UNAUTHORIZED);

        assertThatThrownBy(() -> cliente.responder("Oi", null))
                .isInstanceOf(ApiException.class)
                .satisfies(erro -> {
                    ApiException api = (ApiException) erro;
                    assertThat(api.status()).isEqualTo(HttpStatus.BAD_GATEWAY);
                    assertThat(api.codigo()).isEqualTo("COPILOT_INDISPONIVEL");
                });
    }

    @Test
    void exigeChaveQuandoProvedorEDeepseek() {
        AppProperties semChave = propriedades("");

        assertThatThrownBy(() -> new DeepSeekCopilotClient(semChave))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("DEEPSEEK_API_KEY");
    }

    private DeepSeekCopilotClient cliente(String corpoResposta, HttpStatus status) {
        return new DeepSeekCopilotClient(propriedades("chave-de-teste"),
                fabricaFalsa(corpoResposta, status));
    }

    private AppProperties propriedades(String chave) {
        return new AppProperties(null, null, null, null, null,
                new AppProperties.Copilot("deepseek",
                        new AppProperties.Copilot.Deepseek(chave, "https://api.deepseek.test",
                                "deepseek-flash", 5, 120, 0.0d)));
    }

    private ClientHttpRequestFactory fabricaFalsa(String corpoResposta, HttpStatus status) {
        return new ClientHttpRequestFactory() {
            @Override
            public org.springframework.http.client.ClientHttpRequest createRequest(
                    URI uri, HttpMethod httpMethod) throws IOException {
                MockClientHttpRequest requisicao = new MockClientHttpRequest(httpMethod, uri);
                MockClientHttpResponse resposta = new MockClientHttpResponse(
                        corpoResposta.getBytes(StandardCharsets.UTF_8), status);
                resposta.getHeaders().setContentType(MediaType.APPLICATION_JSON);
                requisicao.setResponse(resposta);
                capturada.set(requisicao);
                return requisicao;
            }
        };
    }
}
