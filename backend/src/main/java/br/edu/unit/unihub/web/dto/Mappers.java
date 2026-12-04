package br.edu.unit.unihub.web.dto;

import br.edu.unit.unihub.domain.CpfValidator;
import br.edu.unit.unihub.domain.Inscricao;
import br.edu.unit.unihub.domain.Notificacao;
import br.edu.unit.unihub.domain.PerfilAluno;
import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.matching.CriterioAvaliado;
import br.edu.unit.unihub.matching.ResultadoCompatibilidade;

import java.util.List;

/** Conversões entidade -> DTO da API. */
public final class Mappers {

    private Mappers() {
    }

    public static UsuarioDto usuario(Usuario u) {
        return new UsuarioDto(
                u.getId(),
                u.getNomeCompleto(),
                u.getEmail(),
                CpfValidator.mascarar(u.getCpf()),
                u.getRole(),
                u.getStatus(),
                u.isEmailConfirmado(),
                u.getCriadoEm());
    }

    public static PerfilDtos.PerfilDto perfil(PerfilAluno p) {
        return new PerfilDtos.PerfilDto(
                p.getId(),
                p.getCurso(),
                p.getPeriodo(),
                p.getTurno(),
                new java.util.LinkedHashSet<>(p.getHabilidades()),
                new java.util.LinkedHashSet<>(p.getAreasInteresse()),
                new java.util.LinkedHashSet<>(p.getHorariosDisponiveis()),
                new java.util.LinkedHashSet<>(p.getExperiencias()),
                p.getEmailContato(),
                p.getAtualizadoEm());
    }

    public static OportunidadeDtos.CompatibilidadeResumoDto compatResumo(ResultadoCompatibilidade r) {
        return r == null ? null : new OportunidadeDtos.CompatibilidadeResumoDto(r.percentual(), r.faixa());
    }

    public static OportunidadeDtos.CompatibilidadeDetalheDto compatDetalhe(ResultadoCompatibilidade r) {
        if (r == null) {
            return null;
        }
        List<OportunidadeDtos.CriterioDto> criterios = r.criterios().stream()
                .map(Mappers::criterio)
                .toList();
        return new OportunidadeDtos.CompatibilidadeDetalheDto(r.percentual(), r.faixa(), criterios);
    }

    private static OportunidadeDtos.CriterioDto criterio(CriterioAvaliado c) {
        return new OportunidadeDtos.CriterioDto(c.criterio(), c.exigido(), c.pesoMaximo(),
                c.pontosObtidos(), c.atendido(), c.detalhe());
    }

    public static OportunidadeDtos.OportunidadeResumoDto resumo(VisaoVaga v,
                                                                ResultadoCompatibilidade compat) {
        return new OportunidadeDtos.OportunidadeResumoDto(
                v.id(),
                v.tipo(),
                v.titulo(),
                v.responsavelNome(),
                v.requisitos().cursosElegiveis(),
                v.prazoInscricao(),
                v.vagas(),
                v.status(),
                v.aceitaInscricao(),
                v.encerramentoIminente(),
                compatResumo(compat));
    }

    public static OportunidadeDtos.OportunidadeDetalheDto detalhe(VisaoVaga v,
                                                                  ResultadoCompatibilidade compat,
                                                                  Boolean jaInscrito,
                                                                  java.util.UUID inscricaoId) {
        return new OportunidadeDtos.OportunidadeDetalheDto(
                v.id(),
                v.tipo(),
                v.titulo(),
                v.descricao(),
                v.responsavelNome(),
                v.vagas(),
                v.prazoInscricao(),
                v.editalUrl(),
                v.orientacoesCandidaturaExterna(),
                v.status(),
                v.aceitaInscricao(),
                v.encerramentoIminente(),
                v.requisitos(),
                compatDetalhe(compat),
                jaInscrito,
                inscricaoId,
                v.parecerCopex(),
                v.versaoHomologada());
    }

    public static InscricaoDtos.InscricaoResumoDto inscricao(Inscricao i) {
        return new InscricaoDtos.InscricaoResumoDto(
                i.getId(),
                i.getOportunidade().getId(),
                i.getOportunidade().getTitulo(),
                i.getOportunidade().getTipo(),
                i.getStatus(),
                i.getCriadoEm(),
                i.getAtualizadoEm(),
                i.getJustificativaCancelamento(),
                i.getParecerAvaliacao());
    }

    public static NotificacaoDtos.NotificacaoDto notificacao(Notificacao n) {
        return new NotificacaoDtos.NotificacaoDto(
                n.getId(),
                n.getTitulo(),
                n.getMensagem(),
                n.getLink(),
                n.getCanal(),
                n.isLida(),
                n.getCriadaEm());
    }
}
