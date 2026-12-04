package br.edu.unit.unihub.web;

import br.edu.unit.unihub.integration.DevEmailSender;
import br.edu.unit.unihub.repository.AcessoRegistroRepository;
import br.edu.unit.unihub.repository.NotificacaoRepository;
import br.edu.unit.unihub.repository.PerfilAlunoRepository;
import br.edu.unit.unihub.repository.PreferenciaNotificacaoRepository;
import br.edu.unit.unihub.repository.TokenAcessoRepository;
import br.edu.unit.unihub.repository.UsuarioRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthFlowIntegrationTest {

    private static final Pattern TOKEN = Pattern.compile("token=([A-Za-z0-9_-]+)");
    private static final String SENHA = "Senha@123";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private DevEmailSender emailSender;
    @Autowired
    private UsuarioRepository usuarios;
    @Autowired
    private PerfilAlunoRepository perfis;
    @Autowired
    private NotificacaoRepository notificacoes;
    @Autowired
    private PreferenciaNotificacaoRepository preferencias;
    @Autowired
    private TokenAcessoRepository tokens;
    @Autowired
    private AcessoRegistroRepository acessos;

    @BeforeEach
    void limpar() {
        notificacoes.deleteAll();
        tokens.deleteAll();
        acessos.deleteAll();
        preferencias.deleteAll();
        perfis.deleteAll();
        usuarios.deleteAll();
    }

    @Test
    @DisplayName("cadastro exige confirmação de e-mail e libera o login")
    void cadastroConfirmacaoELogin() throws Exception {
        String cpf = "111.444.777-35";
        String email = "aluno.fluxo@unit.br";

        mvc.perform(post("/api/v1/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "cpf", cpf,
                                "nomeCompleto", "Maria Teste",
                                "email", email,
                                "senha", SENHA))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.usuario.status").value("PENDENTE_EMAIL"));

        mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("cpf", cpf, "senha", SENHA))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.codigo").value("EMAIL_NAO_CONFIRMADO"));

        String corpo = emailSender.ultimaPara(email).orElseThrow().corpo();
        String token = extrairToken(corpo);

        mvc.perform(post("/api/v1/auth/confirmar-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("token", token))))
                .andExpect(status().isNoContent());

        String jwt = login(cpf);

        mvc.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + jwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.usuario.email").value(email))
                .andExpect(jsonPath("$.usuario.role").value("ALUNO"))
                .andExpect(jsonPath("$.perfil").value((Object) null));
    }

    @Test
    @DisplayName("rejeita CPF inválido e CPF duplicado")
    void validacoesDeCadastro() throws Exception {
        mvc.perform(post("/api/v1/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "cpf", "111.111.111-11",
                                "nomeCompleto", "CPF Inválido",
                                "email", "invalido@unit.br",
                                "senha", SENHA))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.codigo").value("VALIDACAO"));

        mvc.perform(post("/api/v1/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "cpf", "123.456.789-09",
                                "nomeCompleto", "Primeiro Cadastro",
                                "email", "primeiro@unit.br",
                                "senha", SENHA))))
                .andExpect(status().isCreated());

        mvc.perform(post("/api/v1/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "cpf", "123.456.789-09",
                                "nomeCompleto", "Segundo Cadastro",
                                "email", "segundo@unit.br",
                                "senha", SENHA))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.codigo").value("CONFLITO"));
    }

    @Test
    @DisplayName("senha incorreta retorna 401")
    void senhaIncorreta() throws Exception {
        String cpf = "987.654.321-00";
        cadastrarEConfirmar(cpf, "senha.errada@unit.br");

        mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("cpf", cpf, "senha", "Errada@123"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.codigo").value("NAO_AUTENTICADO"));
    }

    @Test
    @DisplayName("recuperação de senha redefine credenciais")
    void recuperacaoDeSenha() throws Exception {
        String cpf = "555.666.777-20";
        String email = "recuperacao@unit.br";
        cadastrarEConfirmar(cpf, email);

        mvc.perform(post("/api/v1/auth/recuperar-senha")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", email))))
                .andExpect(status().isAccepted());

        String corpo = emailSender.ultimaPara(email).orElseThrow().corpo();
        String token = extrairToken(corpo);
        assertThat(token).isNotBlank();

        mvc.perform(post("/api/v1/auth/redefinir-senha")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "token", token, "novaSenha", "NovaSenha@456"))))
                .andExpect(status().isNoContent());

        mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("cpf", cpf, "senha", "NovaSenha@456"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    @DisplayName("e-mail desconhecido na recuperação não revela a existência")
    void recuperacaoNaoEnumeraUsuarios() throws Exception {
        mvc.perform(post("/api/v1/auth/recuperar-senha")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", "nao.existe@unit.br"))))
                .andExpect(status().isAccepted());
    }

    private void cadastrarEConfirmar(String cpf, String email) throws Exception {
        mvc.perform(post("/api/v1/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "cpf", cpf,
                                "nomeCompleto", "Usuário Teste",
                                "email", email,
                                "senha", SENHA))))
                .andExpect(status().isCreated());
        String token = extrairToken(emailSender.ultimaPara(email).orElseThrow().corpo());
        mvc.perform(post("/api/v1/auth/confirmar-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("token", token))))
                .andExpect(status().isNoContent());
    }

    private String login(String cpf) throws Exception {
        String corpo = mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("cpf", cpf, "senha", SENHA))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(corpo).get("token").asText();
    }

    private static String extrairToken(String corpo) {
        Matcher matcher = TOKEN.matcher(corpo);
        assertThat(matcher.find()).as("token no corpo do e-mail").isTrue();
        return matcher.group(1);
    }
}
