package br.edu.unit.unihub.config;

import br.edu.unit.unihub.domain.Inscricao;
import br.edu.unit.unihub.domain.Notificacao;
import br.edu.unit.unihub.domain.Oportunidade;
import br.edu.unit.unihub.domain.PerfilAluno;
import br.edu.unit.unihub.domain.PreferenciaNotificacao;
import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.domain.enums.AreaInteresse;
import br.edu.unit.unihub.domain.enums.CanalNotificacao;
import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.Experiencia;
import br.edu.unit.unihub.domain.enums.Role;
import br.edu.unit.unihub.domain.enums.SlotHorario;
import br.edu.unit.unihub.domain.enums.StatusInscricao;
import br.edu.unit.unihub.domain.enums.StatusOportunidade;
import br.edu.unit.unihub.domain.enums.StatusUsuario;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import br.edu.unit.unihub.domain.enums.Turno;
import br.edu.unit.unihub.repository.InscricaoRepository;
import br.edu.unit.unihub.repository.NotificacaoRepository;
import br.edu.unit.unihub.repository.OportunidadeRepository;
import br.edu.unit.unihub.repository.PerfilAlunoRepository;
import br.edu.unit.unihub.repository.PreferenciaNotificacaoRepository;
import br.edu.unit.unihub.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Set;

/**
 * Seed de demonstração (perfil dev). Senha de todos os usuários demo: UniHub@123.
 */
@Component
@Profile("dev")
@ConditionalOnProperty(name = "unihub.seed-demo", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UsuarioRepository usuarios;
    private final PerfilAlunoRepository perfis;
    private final OportunidadeRepository oportunidades;
    private final InscricaoRepository inscricoes;
    private final NotificacaoRepository notificacoes;
    private final PreferenciaNotificacaoRepository preferencias;
    private final PasswordEncoder encoder;

    public DataSeeder(UsuarioRepository usuarios,
                      PerfilAlunoRepository perfis,
                      OportunidadeRepository oportunidades,
                      InscricaoRepository inscricoes,
                      NotificacaoRepository notificacoes,
                      PreferenciaNotificacaoRepository preferencias,
                      PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.perfis = perfis;
        this.oportunidades = oportunidades;
        this.inscricoes = inscricoes;
        this.notificacoes = notificacoes;
        this.preferencias = preferencias;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (usuarios.count() > 0) {
            return;
        }
        String senha = encoder.encode("UniHub@123");

        Usuario copex = criarUsuario("98765432100", "Coordenação COPEX", "copex@unit.br",
                Role.COPEX, senha);
        Usuario professor = criarUsuario("12345678909", "Prof. João Almeida", "prof@unit.br",
                Role.PROFESSOR, senha);
        Usuario carreiras = criarUsuario("55566677720", "Setor de Carreiras", "carreiras@unit.br",
                Role.CARREIRAS, senha);
        Usuario aluno = criarUsuario("11144477735", "Maria Souza", "aluno@unit.br",
                Role.ALUNO, senha);

        PerfilAluno perfil = new PerfilAluno();
        perfil.setUsuario(aluno);
        perfil.setCurso(Curso.ENGENHARIA_COMPUTACAO);
        perfil.setPeriodo(4);
        perfil.setTurno(Turno.NOITE);
        perfil.setEmailContato(aluno.getEmail());
        perfil.setHabilidades(Set.of("JAVA", "SQL", "ALGORITMOS"));
        perfil.setAreasInteresse(Set.of(AreaInteresse.TECNOLOGIA, AreaInteresse.ENGENHARIA));
        perfil.setHorariosDisponiveis(Set.of(SlotHorario.SEG_NOITE, SlotHorario.QUA_NOITE,
                SlotHorario.QUI_NOITE));
        perfil.setExperiencias(Set.of(Experiencia.MONITORIA));
        perfis.save(perfil);

        PreferenciaNotificacao preferencia = new PreferenciaNotificacao();
        preferencia.setUsuario(aluno);
        preferencia.setPush(true);
        preferencia.setEmail(true);
        preferencia.setTelegram(false);
        preferencias.save(preferencia);

        Oportunidade monitoria = criarVaga(professor, TipoOportunidade.MONITORIA,
                "Monitoria de Algoritmos",
                "Apoio aos estudantes de Algoritmos e Estruturas de Dados no laboratório, com "
                        + "plantões semanais e correção assistida de listas.",
                3, LocalDate.now().plusDays(20), StatusOportunidade.PUBLICADA,
                Set.of(Curso.ENGENHARIA_COMPUTACAO, Curso.CIENCIA_COMPUTACAO),
                Set.of("JAVA", "ALGORITMOS"),
                Set.of(AreaInteresse.TECNOLOGIA),
                2, 6, Set.of(SlotHorario.SEG_NOITE), Set.of(), null, null);

        criarVaga(professor, TipoOportunidade.INICIACAO_CIENTIFICA,
                "Iniciação Científica em IA aplicada à saúde",
                "Projeto de pesquisa com foco em modelos de visão computacional para apoio ao "
                        + "diagnóstico. Bolsa PIBIC com dedicação de 8 horas semanais.",
                2, LocalDate.now().plusDays(10), StatusOportunidade.PUBLICADA,
                Set.of(Curso.ENGENHARIA_COMPUTACAO, Curso.CIENCIA_COMPUTACAO),
                Set.of("PYTHON", "ESTATISTICA"),
                Set.of(AreaInteresse.TECNOLOGIA),
                1, 8, Set.of(SlotHorario.TER_TARDE), Set.of(Experiencia.INICIACAO_CIENTIFICA),
                "https://unit.br/editais/ic-ia-saude.pdf", null);

        criarVaga(professor, TipoOportunidade.PROJETO_EXTENSAO,
                "Extensão: inclusão digital para a comunidade",
                "Oficinas de letramento digital para jovens da comunidade do entorno, com "
                        + "planejamento pedagógico e relatórios de impacto.",
                5, LocalDate.now().plusDays(30), StatusOportunidade.PUBLICADA,
                Set.of(Curso.ENGENHARIA_COMPUTACAO, Curso.PEDAGOGIA),
                Set.of("ESCRITA_CIENTIFICA"),
                Set.of(AreaInteresse.EDUCACAO, AreaInteresse.TECNOLOGIA),
                1, 10, Set.of(SlotHorario.SEX_TARDE), Set.of(Experiencia.PROJETO_EXTENSAO),
                null, null);

        criarVaga(carreiras, TipoOportunidade.CARREIRA,
                "Estágio em desenvolvimento front-end",
                "Vaga externa divulgada pelo Setor de Carreiras em parceria com empresa parceira. "
                        + "Candidatura diretamente no portal da empresa.",
                1, LocalDate.now().plusDays(25), StatusOportunidade.PUBLICADA,
                Set.of(Curso.ENGENHARIA_COMPUTACAO, Curso.SISTEMAS_INFORMACAO),
                Set.of("JAVASCRIPT", "REACT"),
                Set.of(AreaInteresse.TECNOLOGIA),
                null, null, Set.of(), Set.of(), null,
                "Candidate-se em https://carreiras.unit.br/vagas com a vaga 2026-0421.");

        criarVaga(professor, TipoOportunidade.PROJETO_INTEGRADO,
                "Projeto Integrado: aplicativo de acompanhamento de saúde",
                "Projeto interdisciplinar para construção de um app de monitoramento de sinais "
                        + "vitais com apoio de docentes de Computação e Enfermagem.",
                3, LocalDate.now().plusDays(15), StatusOportunidade.EM_ANALISE,
                Set.of(Curso.ENGENHARIA_COMPUTACAO),
                Set.of("JAVA", "SPRING"),
                Set.of(AreaInteresse.TECNOLOGIA, AreaInteresse.SAUDE),
                3, 8, Set.of(SlotHorario.QUA_NOITE), Set.of(), null, null);

        criarVaga(professor, TipoOportunidade.MONITORIA,
                "Monitoria de Banco de Dados",
                "Apoio em aulas práticas de modelagem e SQL, com atendimento aos alunos em "
                        + "horários de laboratório.",
                2, LocalDate.now().plusDays(40), StatusOportunidade.RASCUNHO,
                Set.of(Curso.ENGENHARIA_COMPUTACAO, Curso.SISTEMAS_INFORMACAO),
                Set.of("SQL", "POSTGRESQL"),
                Set.of(AreaInteresse.TECNOLOGIA),
                2, 8, Set.of(SlotHorario.QUI_NOITE), Set.of(), null, null);

        Inscricao inscricao = new Inscricao();
        inscricao.setOportunidade(monitoria);
        inscricao.setAluno(aluno);
        inscricao.setStatus(StatusInscricao.ENVIADA);
        inscricoes.save(inscricao);

        Notificacao notificacao = new Notificacao();
        notificacao.setUsuario(aluno);
        notificacao.setTitulo("Nova oportunidade com 100,0% de compatibilidade");
        notificacao.setMensagem("Monitoria de Algoritmos · Monitoria. Inscrições até "
                + monitoria.getPrazoInscricao() + ".");
        notificacao.setLink("/oportunidades/" + monitoria.getId());
        notificacao.setCanal(CanalNotificacao.CENTRAL);
        notificacao.setLida(false);
        notificacoes.save(notificacao);

        log.info("[seed] Dados de demonstração criados: {} usuários, {} vagas",
                usuarios.count(), oportunidades.count());
        log.info("[seed] Logins demo (senha UniHub@123) — copex@unit.br / prof@unit.br / "
                + "carreiras@unit.br / aluno@unit.br");
        log.info("[seed] CPFs demo: COPEX 987.654.321-00 | Professor 123.456.789-09 | "
                + "Carreiras 555.666.777-20 | Aluno 111.444.777-35 | id COPEX {}", copex.getId());
    }

    private Usuario criarUsuario(String cpf, String nome, String email, Role role, String senha) {
        Usuario usuario = new Usuario();
        usuario.setCpf(cpf);
        usuario.setNomeCompleto(nome);
        usuario.setEmail(email);
        usuario.setSenhaHash(senha);
        usuario.setRole(role);
        usuario.setStatus(StatusUsuario.ATIVO);
        usuario.setEmailConfirmado(true);
        return usuarios.save(usuario);
    }

    private Oportunidade criarVaga(Usuario responsavel, TipoOportunidade tipo, String titulo,
                                   String descricao, int vagas, LocalDate prazo,
                                   StatusOportunidade status, Set<Curso> cursos,
                                   Set<String> habilidades, Set<AreaInteresse> areas,
                                   Integer periodoMin, Integer periodoMax,
                                   Set<SlotHorario> horarios, Set<Experiencia> experiencias,
                                   String editalUrl, String orientacoes) {
        Oportunidade vaga = new Oportunidade();
        vaga.setResponsavel(responsavel);
        vaga.setTipo(tipo);
        vaga.setTitulo(titulo);
        vaga.setDescricao(descricao);
        vaga.setVagas(vagas);
        vaga.setPrazoInscricao(prazo);
        vaga.setStatus(status);
        vaga.setCursosElegiveis(new java.util.LinkedHashSet<>(cursos));
        vaga.setHabilidadesExigidas(new java.util.LinkedHashSet<>(habilidades));
        vaga.setAreasEixos(new java.util.LinkedHashSet<>(areas));
        vaga.setPeriodoMin(periodoMin);
        vaga.setPeriodoMax(periodoMax);
        vaga.setHorariosExigidos(new java.util.LinkedHashSet<>(horarios));
        vaga.setExperienciasExigidas(new java.util.LinkedHashSet<>(experiencias));
        vaga.setEditalUrl(editalUrl);
        vaga.setOrientacoesCandidaturaExterna(orientacoes);
        if (status == StatusOportunidade.PUBLICADA) {
            vaga.setPublicadoEm(Instant.now());
        }
        return oportunidades.save(vaga);
    }
}
