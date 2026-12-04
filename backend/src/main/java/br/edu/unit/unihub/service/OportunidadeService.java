package br.edu.unit.unihub.service;

import br.edu.unit.unihub.domain.Inscricao;
import br.edu.unit.unihub.domain.Oportunidade;
import br.edu.unit.unihub.domain.PerfilAluno;
import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.domain.enums.Role;
import br.edu.unit.unihub.domain.enums.StatusInscricao;
import br.edu.unit.unihub.domain.enums.StatusOportunidade;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import br.edu.unit.unihub.matching.CompatibilidadeService;
import br.edu.unit.unihub.matching.PerfilCompatibilidade;
import br.edu.unit.unihub.matching.RequisitosVaga;
import br.edu.unit.unihub.matching.ResultadoCompatibilidade;
import br.edu.unit.unihub.repository.InscricaoRepository;
import br.edu.unit.unihub.repository.OportunidadeRepository;
import br.edu.unit.unihub.repository.PerfilAlunoRepository;
import br.edu.unit.unihub.repository.UsuarioRepository;
import br.edu.unit.unihub.web.dto.InscricaoDtos;
import br.edu.unit.unihub.web.dto.Mappers;
import br.edu.unit.unihub.web.dto.OportunidadeDtos;
import br.edu.unit.unihub.web.dto.VisaoVaga;
import br.edu.unit.unihub.web.erro.ApiException;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
public class OportunidadeService {

    private final OportunidadeRepository oportunidades;
    private final InscricaoRepository inscricoes;
    private final UsuarioRepository usuarios;
    private final PerfilAlunoRepository perfis;
    private final CompatibilidadeService compatibilidade;
    private final NotificacaoService notificacoes;
    private final ObjectMapper objectMapper;

    public OportunidadeService(OportunidadeRepository oportunidades,
                               InscricaoRepository inscricoes,
                               UsuarioRepository usuarios,
                               PerfilAlunoRepository perfis,
                               CompatibilidadeService compatibilidade,
                               NotificacaoService notificacoes,
                               ObjectMapper objectMapper) {
        this.oportunidades = oportunidades;
        this.inscricoes = inscricoes;
        this.usuarios = usuarios;
        this.perfis = perfis;
        this.compatibilidade = compatibilidade;
        this.notificacoes = notificacoes;
        this.objectMapper = objectMapper;
    }

    // ---------------------------------------------------------------- consultas

    @Transactional(readOnly = true)
    public OportunidadeDtos.PaginaDto<OportunidadeDtos.OportunidadeResumoDto> buscar(
            TipoOportunidade tipo, br.edu.unit.unihub.domain.enums.Curso curso, String q,
            LocalDate prazoAte, int page, int size, UUID usuarioId, Role role) {

        int tamanho = Math.min(Math.max(size, 1), 100);
        String busca = q == null || q.isBlank() ? null : q.trim();
        String qLike = busca == null ? null : "%" + busca.toLowerCase(Locale.ROOT) + "%";
        Page<Oportunidade> pagina = oportunidades.buscarPublicadas(tipo, curso, busca, qLike, prazoAte,
                PageRequest.of(Math.max(page, 0), tamanho));

        PerfilCompatibilidade perfil = role == Role.ALUNO ? perfilDe(usuarioId) : null;
        List<OportunidadeDtos.OportunidadeResumoDto> itens = pagina.getContent().stream()
                .map(vaga -> {
                    VisaoECompatibilidade par = visaoEhCompatibilidade(vaga, perfil);
                    return Mappers.resumo(par.visao(), par.compatibilidade());
                })
                .toList();

        return new OportunidadeDtos.PaginaDto<>(itens, pagina.getNumber(), pagina.getSize(),
                pagina.getTotalElements(), pagina.getTotalPages());
    }

    @Transactional(readOnly = true)
    public List<OportunidadeDtos.OportunidadeResumoDto> recomendadas(UUID alunoId, int limite) {
        int tamanho = Math.min(Math.max(limite, 1), 50);
        PerfilCompatibilidade perfil = perfilDe(alunoId);
        List<Oportunidade> abertas = oportunidades.publicadasAbertas(LocalDate.now());

        if (perfil == null) {
            return abertas.stream().limit(tamanho)
                    .map(vaga -> Mappers.resumo(VisaoVaga.de(vaga, nomeResponsavel(vaga)), null))
                    .toList();
        }

        record Item(Oportunidade vaga, ResultadoCompatibilidade resultado) {
        }

        return abertas.stream()
                .map(vaga -> new Item(vaga, compatibilidade.calcular(perfil, RequisitosVaga.de(vaga))))
                .sorted(Comparator.comparingDouble((Item item) -> item.resultado().percentual()).reversed())
                .limit(tamanho)
                .map(item -> Mappers.resumo(VisaoVaga.de(item.vaga(), nomeResponsavel(item.vaga())),
                        item.resultado()))
                .toList();
    }

    @Transactional(readOnly = true)
    public OportunidadeDtos.OportunidadeDetalheDto detalhe(UUID id, UUID usuarioId, Role role) {
        return montarDetalhe(carregar(id), usuarioId, role);
    }

    @Transactional(readOnly = true)
    public List<OportunidadeDtos.OportunidadeResumoDto> minhas(UUID autorId) {
        return oportunidades.findByResponsavelIdOrderByCriadoEmDesc(autorId).stream()
                .map(vaga -> Mappers.resumo(VisaoVaga.de(vaga, nomeResponsavel(vaga)), null))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OportunidadeDtos.OportunidadeResumoDto> pendenciasCopex() {
        return oportunidades.findByStatusOrderByCriadoEmAsc(StatusOportunidade.EM_ANALISE).stream()
                .map(vaga -> Mappers.resumo(VisaoVaga.de(vaga, nomeResponsavel(vaga)), null))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<InscricaoDtos.CandidatoDto> inscritos(UUID oportunidadeId, UUID autorId) {
        Oportunidade vaga = doAutor(oportunidadeId, autorId);
        RequisitosVaga requisitos = RequisitosVaga.de(vaga);
        return inscricoes.findByOportunidadeIdOrderByCriadoEmAsc(oportunidadeId).stream()
                .map(inscricao -> {
                    Usuario aluno = inscricao.getAluno();
                    PerfilAluno perfil = perfis.findByUsuarioId(aluno.getId()).orElse(null);
                    ResultadoCompatibilidade resultado = perfil == null ? null
                            : compatibilidade.calcular(PerfilCompatibilidade.de(perfil), requisitos);
                    InscricaoDtos.CandidatoAlunoDto alunoDto = new InscricaoDtos.CandidatoAlunoDto(
                            aluno.getId(),
                            aluno.getNomeCompleto(),
                            perfil == null ? null : perfil.getCurso(),
                            perfil == null ? 0 : perfil.getPeriodo(),
                            perfil == null ? null : perfil.getTurno(),
                            aluno.getEmail());
                    return new InscricaoDtos.CandidatoDto(
                            inscricao.getId(),
                            inscricao.getStatus(),
                            inscricao.getCriadoEm(),
                            alunoDto,
                            Mappers.compatResumo(resultado),
                            inscricao.getJustificativaCancelamento());
                })
                .toList();
    }

    // ---------------------------------------------------------------- comandos

    @Transactional
    public OportunidadeDtos.OportunidadeDetalheDto criar(UUID autorId,
                                                         OportunidadeDtos.OportunidadeRequest requisicao) {
        Usuario autor = buscarUsuario(autorId);
        validarPermissao(autor, requisicao.tipo());
        validarRequisitos(requisicao);

        Oportunidade vaga = new Oportunidade();
        aplicar(vaga, requisicao);
        vaga.setResponsavel(autor);

        if (requisicao.tipo() == TipoOportunidade.CARREIRA) {
            vaga.setStatus(StatusOportunidade.PUBLICADA);
            vaga.setPublicadoEm(Instant.now());
        } else {
            vaga.setStatus(StatusOportunidade.RASCUNHO);
        }
        oportunidades.save(vaga);

        if (vaga.getStatus() == StatusOportunidade.PUBLICADA) {
            notificacoes.notificarPublicacao(vaga);
        }
        return montarDetalhe(vaga, autorId, autor.getRole());
    }

    @Transactional
    public OportunidadeDtos.OportunidadeDetalheDto atualizar(UUID id, UUID autorId,
                                                             OportunidadeDtos.OportunidadeRequest requisicao) {
        Oportunidade vaga = doAutor(id, autorId);
        if (!vaga.getStatus().editavelPeloAutor()) {
            throw new ApiException(HttpStatus.CONFLICT, "ESTADO_INVALIDO",
                    "Esta oportunidade não pode ser editada no status atual.");
        }
        Usuario autor = vaga.getResponsavel();
        validarPermissao(autor, requisicao.tipo());
        validarRequisitos(requisicao);

        if (vaga.getStatus() == StatusOportunidade.PUBLICADA
                && vaga.getTipo() != TipoOportunidade.CARREIRA) {
            if (vaga.getVersaoHomologada() == null) {
                vaga.setVersaoHomologada(serializarSnapshot(vaga));
            }
            vaga.setStatus(StatusOportunidade.EM_ANALISE);
            vaga.setParecerCopex(null);
        }

        aplicar(vaga, requisicao);

        if (requisicao.tipo() == TipoOportunidade.CARREIRA) {
            vaga.setStatus(StatusOportunidade.PUBLICADA);
            vaga.setPublicadoEm(Instant.now());
        }

        return montarDetalhe(vaga, autorId, autor.getRole());
    }

    @Transactional
    public OportunidadeDtos.OportunidadeDetalheDto submeter(UUID id, UUID autorId) {
        Oportunidade vaga = doAutor(id, autorId);
        if (vaga.getStatus() != StatusOportunidade.RASCUNHO
                && vaga.getStatus() != StatusOportunidade.DEVOLVIDA) {
            throw new ApiException(HttpStatus.CONFLICT, "ESTADO_INVALIDO",
                    "Apenas rascunhos ou devolvidas podem ser enviados ao COPEX.");
        }
        if (vaga.getPrazoInscricao().isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "PRAZO_ENCERRADO",
                    "O prazo de inscrição desta vaga já encerrou.");
        }
        vaga.setStatus(StatusOportunidade.EM_ANALISE);
        vaga.setParecerCopex(null);
        return montarDetalhe(vaga, autorId, vaga.getResponsavel().getRole());
    }

    @Transactional
    public OportunidadeDtos.OportunidadeDetalheDto encerrar(UUID id, UUID autorId) {
        Oportunidade vaga = doAutor(id, autorId);
        if (vaga.getStatus() != StatusOportunidade.PUBLICADA
                && vaga.getStatus() != StatusOportunidade.EM_ANALISE) {
            throw new ApiException(HttpStatus.CONFLICT, "ESTADO_INVALIDO",
                    "Somente vagas publicadas ou em análise podem ser encerradas.");
        }
        vaga.setStatus(StatusOportunidade.ENCERRADA);
        vaga.setEncerradoEm(Instant.now());
        return montarDetalhe(vaga, autorId, vaga.getResponsavel().getRole());
    }

    @Transactional
    public OportunidadeDtos.OportunidadeDetalheDto aprovar(UUID id, UUID copexId) {
        Oportunidade vaga = carregar(id);
        if (vaga.getStatus() != StatusOportunidade.EM_ANALISE) {
            throw new ApiException(HttpStatus.CONFLICT, "ESTADO_INVALIDO",
                    "Somente vagas em análise podem ser homologadas.");
        }
        vaga.setStatus(StatusOportunidade.PUBLICADA);
        vaga.setPublicadoEm(Instant.now());
        vaga.setParecerCopex(null);
        vaga.setVersaoHomologada(serializarSnapshot(vaga));
        notificacoes.notificarPublicacao(vaga);
        return montarDetalhe(vaga, copexId, Role.COPEX);
    }

    @Transactional
    public OportunidadeDtos.OportunidadeDetalheDto devolver(UUID id, UUID copexId, String justificativa) {
        Oportunidade vaga = carregar(id);
        if (vaga.getStatus() != StatusOportunidade.EM_ANALISE) {
            throw new ApiException(HttpStatus.CONFLICT, "ESTADO_INVALIDO",
                    "Somente vagas em análise podem ser devolvidas.");
        }
        vaga.setStatus(StatusOportunidade.DEVOLVIDA);
        vaga.setParecerCopex(justificativa.trim());
        return montarDetalhe(vaga, copexId, Role.COPEX);
    }

    // ---------------------------------------------------------------- suporte

    private OportunidadeDtos.OportunidadeDetalheDto montarDetalhe(Oportunidade vaga, UUID usuarioId,
                                                                 Role role) {
        boolean autor = vaga.getResponsavel().getId().equals(usuarioId);
        boolean copex = role == Role.COPEX;
        boolean publicada = vaga.getStatus().publicaParaAlunos();
        boolean temSnapshot = vaga.getVersaoHomologada() != null
                && (vaga.getStatus() == StatusOportunidade.EM_ANALISE
                    || vaga.getStatus() == StatusOportunidade.DEVOLVIDA);

        if (!publicada && !autor && !copex && !temSnapshot) {
            throw ApiException.naoEncontrado("Oportunidade não encontrada.");
        }

        String responsavelNome = vaga.getResponsavel().getNomeCompleto();
        VisaoVaga visao;
        if (!publicada && temSnapshot && !autor && !copex) {
            visao = lerSnapshot(vaga.getVersaoHomologada()).paraVisao(responsavelNome);
        } else {
            visao = VisaoVaga.de(vaga, responsavelNome);
        }
        if (!autor && !copex) {
            visao = new VisaoVaga(visao.id(), visao.tipo(), visao.titulo(), visao.descricao(),
                    visao.requisitos(), visao.vagas(), visao.prazoInscricao(), visao.editalUrl(),
                    visao.orientacoesCandidaturaExterna(), visao.status(), visao.responsavelNome(),
                    null, visao.versaoHomologada());
        }

        ResultadoCompatibilidade resultado = null;
        if (role == Role.ALUNO) {
            PerfilCompatibilidade perfil = perfilDe(usuarioId);
            if (perfil != null) {
                resultado = compatibilidade.calcular(perfil, requisitosDe(visao.requisitos()));
            }
        }

        Boolean jaInscrito = null;
        UUID inscricaoId = null;
        if (role == Role.ALUNO) {
            Optional<Inscricao> inscricao = inscricoes
                    .findFirstByAlunoIdAndOportunidadeIdAndStatusNotOrderByCriadoEmDesc(
                            usuarioId, vaga.getId(), StatusInscricao.CANCELADA);
            jaInscrito = inscricao.isPresent();
            inscricaoId = inscricao.map(Inscricao::getId).orElse(null);
        }

        return Mappers.detalhe(visao, resultado, jaInscrito, inscricaoId);
    }

    private record VisaoECompatibilidade(VisaoVaga visao, ResultadoCompatibilidade compatibilidade) {
    }

    private VisaoECompatibilidade visaoEhCompatibilidade(Oportunidade vaga,
                                                         PerfilCompatibilidade perfil) {
        VisaoVaga visao = VisaoVaga.de(vaga, nomeResponsavel(vaga));
        ResultadoCompatibilidade resultado = perfil == null ? null
                : compatibilidade.calcular(perfil, RequisitosVaga.de(vaga));
        return new VisaoECompatibilidade(visao, resultado);
    }

    private void aplicar(Oportunidade vaga, OportunidadeDtos.OportunidadeRequest requisicao) {
        RequisitosVaga requisitos = converterRequisitos(requisicao.requisitos());
        vaga.setTipo(requisicao.tipo());
        vaga.setTitulo(requisicao.titulo().trim());
        vaga.setDescricao(requisicao.descricao().trim());
        vaga.setVagas(requisicao.vagas());
        vaga.setPrazoInscricao(requisicao.prazoInscricao());
        vaga.setEditalUrl(textoOuNull(requisicao.editalUrl()));
        vaga.setOrientacoesCandidaturaExterna(textoOuNull(requisicao.orientacoesCandidaturaExterna()));
        vaga.setCursosElegiveis(new LinkedHashSet<>(requisitos.cursosElegiveis()));
        vaga.setHabilidadesExigidas(new LinkedHashSet<>(requisitos.habilidadesExigidas()));
        vaga.setAreasEixos(new LinkedHashSet<>(requisitos.areasEixos()));
        vaga.setPeriodoMin(requisitos.periodoMin());
        vaga.setPeriodoMax(requisitos.periodoMax());
        vaga.setHorariosExigidos(new LinkedHashSet<>(requisitos.horariosExigidos()));
        vaga.setExperienciasExigidas(new LinkedHashSet<>(requisitos.experienciasExigidas()));
    }

    private RequisitosVaga converterRequisitos(OportunidadeDtos.RequisitosRequest requisitos) {
        if (requisitos == null) {
            return new RequisitosVaga(null, null, null, null, null, null, null);
        }
        return new RequisitosVaga(requisitos.cursosElegiveis(), requisitos.habilidadesExigidas(),
                requisitos.areasEixos(), requisitos.periodoMin(), requisitos.periodoMax(),
                requisitos.horariosExigidos(), requisitos.experienciasExigidas());
    }

    private RequisitosVaga requisitosDe(OportunidadeDtos.RequisitosDto requisitos) {
        return new RequisitosVaga(requisitos.cursosElegiveis(), requisitos.habilidadesExigidas(),
                requisitos.areasEixos(), requisitos.periodoMin(), requisitos.periodoMax(),
                requisitos.horariosExigidos(), requisitos.experienciasExigidas());
    }

    private void validarRequisitos(OportunidadeDtos.OportunidadeRequest requisicao) {
        RequisitosVaga requisitos = converterRequisitos(requisicao.requisitos());
        if (!requisitos.temCriterioExigido()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDACAO",
                    "Configure ao menos um critério de compatibilidade (curso, habilidades, áreas, "
                    + "período, horários ou experiências).");
        }
        if (requisicao.tipo() == TipoOportunidade.CARREIRA
                && (requisicao.orientacoesCandidaturaExterna() == null
                    || requisicao.orientacoesCandidaturaExterna().isBlank())) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDACAO",
                    "Vagas do Setor de Carreiras exigem orientações de candidatura externa.");
        }
        if (requisicao.prazoInscricao().isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDACAO",
                    "O prazo de inscrição deve ser hoje ou futuro.");
        }
        if (requisitos.periodoMin() != null && requisitos.periodoMax() != null
                && requisitos.periodoMin() > requisitos.periodoMax()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDACAO",
                    "O período mínimo não pode ser maior que o máximo.");
        }
    }

    private void validarPermissao(Usuario autor, TipoOportunidade tipo) {
        if (autor.getRole() != Role.PROFESSOR && autor.getRole() != Role.CARREIRAS) {
            throw ApiException.proibido("SEM_PERMISSAO",
                    "Apenas professores/coordenadores e o Setor de Carreiras cadastram vagas.");
        }
        if (tipo == TipoOportunidade.CARREIRA && autor.getRole() != Role.CARREIRAS) {
            throw ApiException.proibido("SEM_PERMISSAO",
                    "Somente o Setor de Carreiras publica vagas de divulgação externa.");
        }
        if (tipo != TipoOportunidade.CARREIRA && autor.getRole() == Role.CARREIRAS) {
            throw ApiException.proibido("SEM_PERMISSAO",
                    "O Setor de Carreiras publica apenas vagas do tipo Carreiras.");
        }
    }

    private Oportunidade carregar(UUID id) {
        return oportunidades.findById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Oportunidade não encontrada."));
    }

    private Oportunidade doAutor(UUID id, UUID autorId) {
        return oportunidades.findByIdAndResponsavelId(id, autorId)
                .orElseThrow(() -> ApiException.naoEncontrado("Oportunidade não encontrada."));
    }

    private Usuario buscarUsuario(UUID id) {
        return usuarios.findById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Usuário não encontrado."));
    }

    private PerfilCompatibilidade perfilDe(UUID usuarioId) {
        return perfis.findByUsuarioId(usuarioId).map(PerfilCompatibilidade::de).orElse(null);
    }

    private String nomeResponsavel(Oportunidade vaga) {
        return vaga.getResponsavel().getNomeCompleto();
    }

    private static String textoOuNull(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }

    private String serializarSnapshot(Oportunidade vaga) {
        try {
            return objectMapper.writeValueAsString(SnapshotVaga.de(vaga));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Falha ao serializar versão homologada", e);
        }
    }

    private SnapshotVaga lerSnapshot(String json) {
        try {
            return objectMapper.readValue(json, SnapshotVaga.class);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Falha ao ler versão homologada", e);
        }
    }

    /** Versão homologada (visível durante revalidação — RN12). */
    public record SnapshotVaga(
            UUID id,
            TipoOportunidade tipo,
            String titulo,
            String descricao,
            OportunidadeDtos.RequisitosDto requisitos,
            int vagas,
            LocalDate prazoInscricao,
            String editalUrl,
            String orientacoesCandidaturaExterna) {

        static SnapshotVaga de(Oportunidade vaga) {
            return new SnapshotVaga(
                    vaga.getId(),
                    vaga.getTipo(),
                    vaga.getTitulo(),
                    vaga.getDescricao(),
                    new OportunidadeDtos.RequisitosDto(
                            new LinkedHashSet<>(vaga.getCursosElegiveis()),
                            new LinkedHashSet<>(vaga.getHabilidadesExigidas()),
                            new LinkedHashSet<>(vaga.getAreasEixos()),
                            vaga.getPeriodoMin(),
                            vaga.getPeriodoMax(),
                            new LinkedHashSet<>(vaga.getHorariosExigidos()),
                            new LinkedHashSet<>(vaga.getExperienciasExigidas())),
                    vaga.getVagas(),
                    vaga.getPrazoInscricao(),
                    vaga.getEditalUrl(),
                    vaga.getOrientacoesCandidaturaExterna());
        }

        VisaoVaga paraVisao(String responsavelNome) {
            return new VisaoVaga(id, tipo, titulo, descricao, requisitos, vagas, prazoInscricao,
                    editalUrl, orientacoesCandidaturaExterna, StatusOportunidade.PUBLICADA,
                    responsavelNome, null, true);
        }
    }
}
