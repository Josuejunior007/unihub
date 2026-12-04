package br.edu.unit.unihub.service;

import br.edu.unit.unihub.domain.Oportunidade;
import br.edu.unit.unihub.domain.PerfilAluno;
import br.edu.unit.unihub.domain.enums.FaixaCompatibilidade;
import br.edu.unit.unihub.domain.enums.Role;
import br.edu.unit.unihub.domain.enums.StatusInscricao;
import br.edu.unit.unihub.domain.enums.StatusOportunidade;
import br.edu.unit.unihub.domain.enums.StatusUsuario;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import br.edu.unit.unihub.matching.CompatibilidadeService;
import br.edu.unit.unihub.matching.PerfilCompatibilidade;
import br.edu.unit.unihub.matching.RequisitosVaga;
import br.edu.unit.unihub.repository.AcessoRegistroRepository;
import br.edu.unit.unihub.repository.InscricaoRepository;
import br.edu.unit.unihub.repository.OportunidadeRepository;
import br.edu.unit.unihub.repository.PerfilAlunoRepository;
import br.edu.unit.unihub.repository.UsuarioRepository;
import br.edu.unit.unihub.web.dto.CopexDtos;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class MetricaService {

    private final UsuarioRepository usuarios;
    private final OportunidadeRepository oportunidades;
    private final InscricaoRepository inscricoes;
    private final AcessoRegistroRepository acessos;
    private final PerfilAlunoRepository perfis;
    private final CompatibilidadeService compatibilidade;

    public MetricaService(UsuarioRepository usuarios,
                          OportunidadeRepository oportunidades,
                          InscricaoRepository inscricoes,
                          AcessoRegistroRepository acessos,
                          PerfilAlunoRepository perfis,
                          CompatibilidadeService compatibilidade) {
        this.usuarios = usuarios;
        this.oportunidades = oportunidades;
        this.inscricoes = inscricoes;
        this.acessos = acessos;
        this.perfis = perfis;
        this.compatibilidade = compatibilidade;
    }

    @Transactional(readOnly = true)
    public CopexDtos.MetricasDto metricas() {
        long totalAlunos = usuarios.countByRoleAndStatus(Role.ALUNO, StatusUsuario.ATIVO);
        long totalVagas = oportunidades.countByStatusIn(
                List.of(StatusOportunidade.PUBLICADA, StatusOportunidade.ENCERRADA));
        long totalInscricoes = inscricoes.countByStatusIn(List.of(
                StatusInscricao.ENVIADA, StatusInscricao.EM_ANALISE,
                StatusInscricao.SELECIONADO, StatusInscricao.NAO_SELECIONADO));
        long totalCancelamentos = inscricoes.countByStatus(StatusInscricao.CANCELADA);
        long totalAcessos = acessos.count();

        double conversao = totalAlunos == 0 ? 0.0
                : Math.round(totalInscricoes * 10000.0 / totalAlunos) / 100.0;

        Map<TipoOportunidade, Long> porTipo = new EnumMap<>(TipoOportunidade.class);
        for (Object[] linha : inscricoes.contarInscricoesPorTipo()) {
            porTipo.put((TipoOportunidade) linha[0], ((Number) linha[1]).longValue());
        }

        List<PerfilAluno> perfisAlunos = perfis.listarPorPapelEStatus(Role.ALUNO, StatusUsuario.ATIVO);
        List<CopexDtos.DistribuicaoDto> porCurso = distribuicao(
                perfisAlunos.stream().map(perfil -> perfil.getCurso().name()).toList());
        List<CopexDtos.DistribuicaoDto> porTurno = distribuicao(
                perfisAlunos.stream().map(perfil -> perfil.getTurno().name()).toList());

        List<Oportunidade> publicadas = oportunidades.publicadasAbertas(LocalDate.now());
        Map<FaixaCompatibilidade, Long> faixas = new EnumMap<>(FaixaCompatibilidade.class);
        for (PerfilAluno perfil : perfisAlunos) {
            double melhor = 0.0;
            boolean encontrou = false;
            PerfilCompatibilidade visao = PerfilCompatibilidade.de(perfil);
            for (Oportunidade vaga : publicadas) {
                double percentual = compatibilidade.calcular(visao, RequisitosVaga.de(vaga)).percentual();
                melhor = Math.max(melhor, percentual);
                encontrou = true;
            }
            if (encontrou) {
                faixas.merge(FaixaCompatibilidade.dePercentual(melhor), 1L, Long::sum);
            }
        }
        List<CopexDtos.FaixaTotalDto> distribuicaoCompatibilidade = new ArrayList<>();
        for (FaixaCompatibilidade faixa : FaixaCompatibilidade.values()) {
            distribuicaoCompatibilidade.add(new CopexDtos.FaixaTotalDto(faixa, faixas.getOrDefault(faixa, 0L)));
        }

        return new CopexDtos.MetricasDto(totalAlunos, totalVagas, totalInscricoes, totalCancelamentos,
                totalAcessos, conversao, porTipo, porCurso, porTurno, distribuicaoCompatibilidade);
    }

    private List<CopexDtos.DistribuicaoDto> distribuicao(List<String> chaves) {
        Map<String, Long> contagem = new LinkedHashMap<>();
        for (String chave : chaves) {
            contagem.merge(chave, 1L, Long::sum);
        }
        return contagem.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .map(entrada -> new CopexDtos.DistribuicaoDto(entrada.getKey(), entrada.getValue()))
                .toList();
    }
}
