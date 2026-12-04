package br.edu.unit.unihub.matching;

import br.edu.unit.unihub.domain.enums.FaixaCompatibilidade;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Motor de compatibilidade ponderado (RF04).
 *
 * <p>Compatibilidade (%) = pontos obtidos ÷ soma dos pesos dos critérios exigidos × 100.
 * Apenas critérios configurados na vaga entram no denominador.</p>
 *
 * <p>Componente puro (sem dependências de persistência) para ser testado isoladamente.</p>
 */
@Service
public class CompatibilidadeService {

    public ResultadoCompatibilidade calcular(PerfilCompatibilidade perfil, RequisitosVaga vaga) {
        List<CriterioAvaliado> criterios = new ArrayList<>();
        double somaPesos = 0;
        double pontos = 0;

        if (!vaga.cursosElegiveis().isEmpty()) {
            double peso = CriterioCompatibilidade.CURSO.getPeso();
            boolean atendido = perfil.curso() != null && vaga.cursosElegiveis().contains(perfil.curso());
            somaPesos += peso;
            pontos += atendido ? peso : 0;
            criterios.add(new CriterioAvaliado(CriterioCompatibilidade.CURSO, true, peso,
                    atendido ? peso : 0, atendido,
                    atendido ? "Curso compatível com a vaga"
                            : "Curso do aluno não está entre os elegíveis"));
        }

        if (!vaga.habilidadesExigidas().isEmpty()) {
            double peso = CriterioCompatibilidade.HABILIDADES.getPeso();
            Set<String> exigidas = vaga.habilidadesExigidas().stream()
                    .map(TextoNormalizador::normalizar)
                    .filter(s -> !s.isBlank())
                    .collect(Collectors.toSet());
            Set<String> aluno = perfil.habilidades().stream()
                    .map(TextoNormalizador::normalizar)
                    .collect(Collectors.toSet());
            long atendidas = exigidas.stream().filter(aluno::contains).count();
            double obtidos = exigidas.isEmpty() ? peso : peso * atendidas / exigidas.size();
            somaPesos += peso;
            pontos += obtidos;
            criterios.add(new CriterioAvaliado(CriterioCompatibilidade.HABILIDADES, true, peso,
                    arredondar(obtidos), atendidas == exigidas.size() && !exigidas.isEmpty(),
                    atendidas + " de " + exigidas.size() + " habilidades atendidas"));
        }

        if (!vaga.areasEixos().isEmpty()) {
            double peso = CriterioCompatibilidade.AREAS.getPeso();
            boolean atendido = perfil.areasInteresse().stream().anyMatch(vaga.areasEixos()::contains);
            somaPesos += peso;
            pontos += atendido ? peso : 0;
            criterios.add(new CriterioAvaliado(CriterioCompatibilidade.AREAS, true, peso,
                    atendido ? peso : 0, atendido,
                    atendido ? "Área de interesse em comum com o eixo da vaga"
                            : "Nenhuma área de interesse em comum"));
        }

        if (vaga.periodoMin() != null || vaga.periodoMax() != null) {
            double peso = CriterioCompatibilidade.PERIODO.getPeso();
            int min = vaga.periodoMin() != null ? vaga.periodoMin() : 1;
            int max = vaga.periodoMax() != null ? vaga.periodoMax() : 12;
            boolean atendido = perfil.periodo() >= min && perfil.periodo() <= max;
            somaPesos += peso;
            pontos += atendido ? peso : 0;
            criterios.add(new CriterioAvaliado(CriterioCompatibilidade.PERIODO, true, peso,
                    atendido ? peso : 0, atendido,
                    atendido ? "Período dentro da faixa exigida (" + min + "º a " + max + "º)"
                            : "Período fora da faixa exigida (" + min + "º a " + max + "º)"));
        }

        if (!vaga.horariosExigidos().isEmpty()) {
            double peso = CriterioCompatibilidade.HORARIOS.getPeso();
            long cobertos = vaga.horariosExigidos().stream()
                    .filter(perfil.horariosDisponiveis()::contains)
                    .count();
            boolean atendido = cobertos == vaga.horariosExigidos().size();
            somaPesos += peso;
            pontos += atendido ? peso : 0;
            criterios.add(new CriterioAvaliado(CriterioCompatibilidade.HORARIOS, true, peso,
                    atendido ? peso : 0, atendido,
                    atendido ? "Disponibilidade cobre todos os horários exigidos"
                            : "Disponibilidade insuficiente (" + cobertos + " de "
                              + vaga.horariosExigidos().size() + " horários)"));
        }

        if (!vaga.experienciasExigidas().isEmpty()) {
            double peso = CriterioCompatibilidade.EXPERIENCIAS.getPeso();
            long atendidas = vaga.experienciasExigidas().stream()
                    .filter(perfil.experiencias()::contains)
                    .count();
            double obtidos = peso * atendidas / vaga.experienciasExigidas().size();
            somaPesos += peso;
            pontos += obtidos;
            criterios.add(new CriterioAvaliado(CriterioCompatibilidade.EXPERIENCIAS, true, peso,
                    arredondar(obtidos), atendidas == vaga.experienciasExigidas().size(),
                    atendidas + " de " + vaga.experienciasExigidas().size()
                            + " experiências compatíveis"));
        }

        if (somaPesos == 0) {
            return new ResultadoCompatibilidade(0.0, FaixaCompatibilidade.BAIXA, criterios);
        }

        double percentual = arredondar(pontos / somaPesos * 100.0);
        return new ResultadoCompatibilidade(percentual, FaixaCompatibilidade.dePercentual(percentual), criterios);
    }

    private static double arredondar(double valor) {
        return Math.round(valor * 10.0) / 10.0;
    }
}
