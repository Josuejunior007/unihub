package br.edu.unit.unihub.web;

import br.edu.unit.unihub.domain.PerfilAluno;
import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.domain.enums.AreaInteresse;
import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.Experiencia;
import br.edu.unit.unihub.domain.enums.Role;
import br.edu.unit.unihub.domain.enums.SlotHorario;
import br.edu.unit.unihub.domain.enums.StatusUsuario;
import br.edu.unit.unihub.domain.enums.Turno;
import br.edu.unit.unihub.repository.AcessoRegistroRepository;
import br.edu.unit.unihub.repository.InscricaoRepository;
import br.edu.unit.unihub.repository.NotificacaoRepository;
import br.edu.unit.unihub.repository.OportunidadeRepository;
import br.edu.unit.unihub.repository.PerfilAlunoRepository;
import br.edu.unit.unihub.repository.PreferenciaNotificacaoRepository;
import br.edu.unit.unihub.repository.TokenAcessoRepository;
import br.edu.unit.unihub.repository.UsuarioRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OportunidadeFlowIntegrationTest {

    private static final String SENHA = "Senha@123";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private PasswordEncoder encoder;
    @Autowired
    private UsuarioRepository usuarios;
    @Autowired
    private PerfilAlunoRepository perfis;
    @Autowired
    private OportunidadeRepository oportunidades;
    @Autowired
    private InscricaoRepository inscricoes;
    @Autowired
    private NotificacaoRepository notificacoes;
    @Autowired
    private PreferenciaNotificacaoRepository preferencias;
    @Autowired
    private TokenAcessoRepository tokens;
    @Autowired
    private AcessoRegistroRepository acessos;

    private String cpfProfessor;
    private String cpfCopex;
    private String cpfAluno;

    @BeforeEach
    void preparar() {
        notificacoes.deleteAll();
        tokens.deleteAll();
        acessos.deleteAll();
        preferencias.deleteAll();
        inscricoes.deleteAll();
        oportunidades.deleteAll();
        perfis.deleteAll();
        usuarios.deleteAll();

        cpfProfessor = "123.456.789-09";
        cpfCopex = "987.654.321-00";
        cpfAluno = "111.444.777-35";

        Usuario professor = criarUsuario(cpfProfessor, "Prof. João Almeida", "prof.teste@unit.br",
                Role.PROFESSOR);
        criarUsuario(cpfCopex, "Coordenação COPEX", "copex.teste@unit.br", Role.COPEX);
        Usuario aluno = criarUsuario(cpfAluno, "Maria Teste", "aluno.teste@unit.br", Role.ALUNO);

        PerfilAluno perfil = new PerfilAluno();
        perfil.setUsuario(aluno);
        perfil.setCurso(Curso.ENGENHARIA_COMPUTACAO);
        perfil.setPeriodo(4);
        perfil.setTurno(Turno.NOITE);
        perfil.setEmailContato(aluno.getEmail());
        perfil.setHabilidades(Set.of("JAVA", "ALGORITMOS", "SQL"));
        perfil.setAreasInteresse(Set.of(AreaInteresse.TECNOLOGIA));
        perfil.setHorariosDisponiveis(Set.of(SlotHorario.SEG_NOITE, SlotHorario.QUA_NOITE));
        perfil.setExperiencias(Set.of(Experiencia.MONITORIA));
        perfis.save(perfil);

        assertThat(professor.getId()).isNotNull();
    }

    @Test
    @DisplayName("fluxo completo: docente cria, COPEX homologa, aluno se inscreve e é avaliado")
    void fluxoCompleto() throws Exception {
        String jwtProfessor = login(cpfProfessor);
        String jwtCopex = login(cpfCopex);
        String jwtAluno = login(cpfAluno);

        Map<String, Object> vaga = vagaJson("MONITORIA", "Monitoria de Algoritmos"); 
        MvcResult criada = mvc.perform(post("/api/v1/oportunidades")
                        .header("Authorization", "Bearer " + jwtProfessor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(vaga)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("RASCUNHO"))
                .andReturn();
        UUID vagaId = UUID.fromString(json.readTree(criada.getResponse().getContentAsString())
                .get("id").asText());

        mvc.perform(post("/api/v1/oportunidades/{id}/submeter", vagaId)
                        .header("Authorization", "Bearer " + jwtProfessor))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_ANALISE"));

        mvc.perform(get("/api/v1/copex/pendencias")
                        .header("Authorization", "Bearer " + jwtCopex))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.oportunidades[0].id").value(vagaId.toString()));

        mvc.perform(post("/api/v1/copex/oportunidades/{id}/aprovar", vagaId)
                        .header("Authorization", "Bearer " + jwtCopex))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PUBLICADA"));

        mvc.perform(get("/api/v1/oportunidades/recomendadas")
                        .header("Authorization", "Bearer " + jwtAluno))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].compatibilidade.percentual").value(100.0))
                .andExpect(jsonPath("$[0].compatibilidade.faixa").value("ALTA"));

        mvc.perform(get("/api/v1/oportunidades/{id}", vagaId)
                        .header("Authorization", "Bearer " + jwtAluno))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.compatibilidade.criterios.length()").value(5))
                .andExpect(jsonPath("$.jaInscrito").value(false))
                .andExpect(jsonPath("$.inscricaoAberta").value(true));

        MvcResult inscricaoCriada = mvc.perform(post("/api/v1/oportunidades/{id}/inscricoes", vagaId)
                        .header("Authorization", "Bearer " + jwtAluno))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ENVIADA"))
                .andReturn();
        UUID inscricaoId = UUID.fromString(json.readTree(
                inscricaoCriada.getResponse().getContentAsString()).get("id").asText());

        mvc.perform(post("/api/v1/oportunidades/{id}/inscricoes", vagaId)
                        .header("Authorization", "Bearer " + jwtAluno))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.codigo").value("INSCRICAO_DUPLICADA"));

        mvc.perform(post("/api/v1/inscricoes/{id}/cancelar", inscricaoId)
                        .header("Authorization", "Bearer " + jwtAluno)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("justificativa", "curta"))))
                .andExpect(status().isBadRequest());

        mvc.perform(post("/api/v1/inscricoes/{id}/cancelar", inscricaoId)
                        .header("Authorization", "Bearer " + jwtAluno)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("justificativa",
                                "Conflito de horários com a disciplina de Cálculo."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELADA"));

        MvcResult reinscricao = mvc.perform(post("/api/v1/oportunidades/{id}/inscricoes", vagaId)
                        .header("Authorization", "Bearer " + jwtAluno))
                .andExpect(status().isCreated())
                .andReturn();
        UUID novaInscricaoId = UUID.fromString(json.readTree(
                reinscricao.getResponse().getContentAsString()).get("id").asText());

        mvc.perform(get("/api/v1/oportunidades/{id}/inscritos", vagaId)
                        .header("Authorization", "Bearer " + jwtProfessor))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[1].aluno.nome").value("Maria Teste"))
                .andExpect(jsonPath("$[1].aluno.curso").value("ENGENHARIA_COMPUTACAO"))
                .andExpect(jsonPath("$[1].compatibilidade.percentual").value(100.0));

        mvc.perform(post("/api/v1/inscricoes/{id}/avaliar", novaInscricaoId)
                        .header("Authorization", "Bearer " + jwtProfessor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "status", "SELECIONADO",
                                "parecer", "Desempenho consistente."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SELECIONADO"));

        MvcResult listaNotificacoes = mvc.perform(get("/api/v1/notificacoes")
                        .header("Authorization", "Bearer " + jwtAluno))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode notificacoesAluno = json.readTree(
                listaNotificacoes.getResponse().getContentAsString()).get("content");
        List<String> titulos = new ArrayList<>();
        notificacoesAluno.forEach(no -> titulos.add(no.get("titulo").asText()));
        assertThat(titulos).anyMatch(titulo -> titulo.contains("Resultado"));
        assertThat(titulos).anyMatch(titulo -> titulo.contains("compatibilidade"));

        mvc.perform(get("/api/v1/inscricoes/minhas")
                        .header("Authorization", "Bearer " + jwtAluno))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    @DisplayName("vaga sem critérios de compatibilidade é rejeitada")
    void vagaSemCriterios() throws Exception {
        String jwtProfessor = login(cpfProfessor);
        Map<String, Object> vaga = vagaJson("MONITORIA", "Vaga sem critérios");
        vaga.put("requisitos", new LinkedHashMap<>());

        mvc.perform(post("/api/v1/oportunidades")
                        .header("Authorization", "Bearer " + jwtProfessor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(vaga)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.codigo").value("VALIDACAO"));
    }

    @Test
    @DisplayName("permissões: papéis não executam ações administrativas")
    void permissoes() throws Exception {
        String jwtProfessor = login(cpfProfessor);
        String jwtAluno = login(cpfAluno);

        mvc.perform(post("/api/v1/oportunidades")
                        .header("Authorization", "Bearer " + jwtAluno)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(vagaJson("MONITORIA", "Tentativa do aluno"))))
                .andExpect(status().isForbidden());

        mvc.perform(get("/api/v1/copex/pendencias")
                        .header("Authorization", "Bearer " + jwtProfessor))
                .andExpect(status().isForbidden());

        Map<String, Object> vagaCarreira = vagaJson("CARREIRA", "Estágio externo");
        vagaCarreira.put("orientacoesCandidaturaExterna", "Candidate-se no portal.");
        mvc.perform(post("/api/v1/oportunidades")
                        .header("Authorization", "Bearer " + jwtProfessor)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(vagaCarreira)))
                .andExpect(status().isForbidden());
    }

    private Usuario criarUsuario(String cpf, String nome, String email, Role role) {
        Usuario usuario = new Usuario();
        usuario.setCpf(cpf.replaceAll("\\D", ""));
        usuario.setNomeCompleto(nome);
        usuario.setEmail(email);
        usuario.setSenhaHash(encoder.encode(SENHA));
        usuario.setRole(role);
        usuario.setStatus(StatusUsuario.ATIVO);
        usuario.setEmailConfirmado(true);
        return usuarios.save(usuario);
    }

    private String login(String cpf) throws Exception {
        String corpo = mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("cpf", cpf, "senha", SENHA))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(corpo).get("token").asText();
    }

    private Map<String, Object> vagaJson(String tipo, String titulo) {
        Map<String, Object> requisitos = new LinkedHashMap<>();
        requisitos.put("cursosElegiveis", List.of("ENGENHARIA_COMPUTACAO"));
        requisitos.put("habilidadesExigidas", List.of("JAVA", "ALGORITMOS"));
        requisitos.put("areasEixos", List.of("TECNOLOGIA"));
        requisitos.put("periodoMin", 2);
        requisitos.put("periodoMax", 6);
        requisitos.put("horariosExigidos", List.of("SEG_NOITE"));
        requisitos.put("experienciasExigidas", List.of());

        Map<String, Object> vaga = new LinkedHashMap<>();
        vaga.put("tipo", tipo);
        vaga.put("titulo", titulo);
        vaga.put("descricao", "Descrição da vaga de teste com requisitos estruturados.");
        vaga.put("requisitos", requisitos);
        vaga.put("vagas", 2);
        vaga.put("prazoInscricao", LocalDate.now().plusDays(15).toString());
        return vaga;
    }
}
