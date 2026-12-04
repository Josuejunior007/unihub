package br.edu.unit.unihub.service;

import br.edu.unit.unihub.domain.Inscricao;
import br.edu.unit.unihub.domain.Oportunidade;
import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.domain.enums.StatusInscricao;
import br.edu.unit.unihub.domain.enums.StatusOportunidade;
import br.edu.unit.unihub.repository.InscricaoRepository;
import br.edu.unit.unihub.repository.OportunidadeRepository;
import br.edu.unit.unihub.repository.PerfilAlunoRepository;
import br.edu.unit.unihub.repository.UsuarioRepository;
import br.edu.unit.unihub.web.dto.InscricaoDtos;
import br.edu.unit.unihub.web.dto.Mappers;
import br.edu.unit.unihub.web.erro.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class InscricaoService {

    private final InscricaoRepository inscricoes;
    private final OportunidadeRepository oportunidades;
    private final UsuarioRepository usuarios;
    private final PerfilAlunoRepository perfis;
    private final NotificacaoService notificacoes;

    public InscricaoService(InscricaoRepository inscricoes,
                            OportunidadeRepository oportunidades,
                            UsuarioRepository usuarios,
                            PerfilAlunoRepository perfis,
                            NotificacaoService notificacoes) {
        this.inscricoes = inscricoes;
        this.oportunidades = oportunidades;
        this.usuarios = usuarios;
        this.perfis = perfis;
        this.notificacoes = notificacoes;
    }

    @Transactional
    public InscricaoDtos.InscricaoResumoDto inscrever(UUID oportunidadeId, UUID alunoId) {
        Usuario aluno = usuarios.findById(alunoId)
                .orElseThrow(() -> ApiException.naoEncontrado("Usuário não encontrado."));
        Oportunidade vaga = oportunidades.findById(oportunidadeId)
                .orElseThrow(() -> ApiException.naoEncontrado("Oportunidade não encontrada."));

        if (vaga.getTipo() != null && !vaga.getTipo().aceitaInscricaoNoUnihub()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "REGRA_NEGOCIO",
                    "Vagas do Setor de Carreiras usam candidatura externa.");
        }
        if (!abertaParaInscricao(vaga)) {
            throw new ApiException(HttpStatus.CONFLICT, "PRAZO_ENCERRADO",
                    "As inscrições desta oportunidade estão encerradas.");
        }
        if (!perfis.existsByUsuarioId(alunoId)) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "PERFIL_INCOMPLETO",
                    "Complete seu perfil dinâmico antes de se inscrever.");
        }
        boolean jaInscrito = inscricoes.existsByAlunoIdAndOportunidadeIdAndStatusNot(
                alunoId, oportunidadeId, StatusInscricao.CANCELADA);
        if (jaInscrito) {
            throw new ApiException(HttpStatus.CONFLICT, "INSCRICAO_DUPLICADA",
                    "Você já possui uma inscrição ativa nesta oportunidade.");
        }

        Inscricao inscricao = new Inscricao();
        inscricao.setOportunidade(vaga);
        inscricao.setAluno(aluno);
        inscricao.setStatus(StatusInscricao.ENVIADA);
        inscricoes.save(inscricao);
        return Mappers.inscricao(inscricao);
    }

    @Transactional(readOnly = true)
    public List<InscricaoDtos.InscricaoResumoDto> minhas(UUID alunoId) {
        return inscricoes.findByAlunoIdOrderByCriadoEmDesc(alunoId).stream()
                .map(Mappers::inscricao)
                .toList();
    }

    @Transactional
    public InscricaoDtos.InscricaoResumoDto cancelar(UUID inscricaoId, UUID alunoId,
                                                     String justificativa) {
        Inscricao inscricao = carregar(inscricaoId);
        if (!inscricao.getAluno().getId().equals(alunoId)) {
            throw ApiException.naoEncontrado("Inscrição não encontrada.");
        }
        if (inscricao.getStatus().resultadoHomologado()) {
            throw new ApiException(HttpStatus.CONFLICT, "ESTADO_INVALIDO",
                    "O resultado desta inscrição já foi homologado.");
        }
        if (!inscricao.getStatus().ativa()) {
            throw new ApiException(HttpStatus.CONFLICT, "ESTADO_INVALIDO",
                    "Esta inscrição não está ativa.");
        }
        if (justificativa == null || justificativa.trim().length() < 15) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDACAO",
                    "A justificativa deve ter no mínimo 15 caracteres.");
        }
        inscricao.setStatus(StatusInscricao.CANCELADA);
        inscricao.setJustificativaCancelamento(justificativa.trim());
        inscricao.setCanceladaEm(Instant.now());
        return Mappers.inscricao(inscricao);
    }

    @Transactional
    public InscricaoDtos.InscricaoResumoDto avaliar(UUID inscricaoId, UUID autorId,
                                                    InscricaoDtos.AvaliarInscricaoRequest requisicao) {
        Inscricao inscricao = carregar(inscricaoId);
        if (!inscricao.getOportunidade().getResponsavel().getId().equals(autorId)) {
            throw ApiException.naoEncontrado("Inscrição não encontrada.");
        }
        if (inscricao.getStatus().resultadoHomologado()) {
            throw new ApiException(HttpStatus.CONFLICT, "JA_AVALIADA",
                    "Esta inscrição já foi avaliada.");
        }
        if (!inscricao.getStatus().ativa()) {
            throw new ApiException(HttpStatus.CONFLICT, "ESTADO_INVALIDO",
                    "Inscrições canceladas não podem ser avaliadas.");
        }
        if (requisicao.status() == StatusInscricao.ENVIADA
                || requisicao.status() == StatusInscricao.CANCELADA) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "VALIDACAO",
                    "Resultado inválido para avaliação.");
        }

        inscricao.setStatus(requisicao.status());
        inscricao.setParecerAvaliacao(requisicao.parecer());
        inscricao.setAvaliador(usuarios.getReferenceById(autorId));
        inscricao.setAvaliadaEm(Instant.now());
        notificacoes.notificarResultado(inscricao);
        return Mappers.inscricao(inscricao);
    }

    private boolean abertaParaInscricao(Oportunidade vaga) {
        if (vaga.prazoEncerrado()) {
            return false;
        }
        if (vaga.getStatus() == StatusOportunidade.PUBLICADA) {
            return true;
        }
        return (vaga.getStatus() == StatusOportunidade.EM_ANALISE
                || vaga.getStatus() == StatusOportunidade.DEVOLVIDA)
                && vaga.getVersaoHomologada() != null;
    }

    private Inscricao carregar(UUID id) {
        return inscricoes.findById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Inscrição não encontrada."));
    }
}
