package br.edu.unit.unihub.matching;

import br.edu.unit.unihub.domain.enums.AreaInteresse;
import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.Experiencia;
import br.edu.unit.unihub.domain.enums.FaixaCompatibilidade;
import br.edu.unit.unihub.domain.enums.SlotHorario;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class CompatibilidadeServiceTest {

    private final CompatibilidadeService service = new CompatibilidadeService();

    @Test
    @DisplayName("reproduz o exemplo do levantamento: 82,5% com 2 de 4 habilidades e sem experiência")
    void exemploDoLevantamento() {
        PerfilCompatibilidade perfil = new PerfilCompatibilidade(
                Curso.ENGENHARIA_COMPUTACAO,
                4,
                Set.of("JAVA", "SQL", "ALGORITMOS", "ESTRUTURAS_DE_DADOS"),
                Set.of(AreaInteresse.TECNOLOGIA),
                Set.of(SlotHorario.SEG_NOITE, SlotHorario.QUA_NOITE),
                Set.of());

        RequisitosVaga vaga = new RequisitosVaga(
                Set.of(Curso.ENGENHARIA_COMPUTACAO),
                Set.of("JAVA", "SQL", "PYTHON", "ESTATISTICA"),
                Set.of(AreaInteresse.TECNOLOGIA),
                2, 6,
                Set.of(SlotHorario.SEG_NOITE),
                Set.of(Experiencia.INICIACAO_CIENTIFICA));

        ResultadoCompatibilidade resultado = service.calcular(perfil, vaga);

        assertThat(resultado.percentual()).isEqualTo(82.5);
        assertThat(resultado.faixa()).isEqualTo(FaixaCompatibilidade.ALTA);
        assertThat(resultado.criterios()).hasSize(6);

        CriterioAvaliado habilidades = resultado.criterios().stream()
                .filter(c -> c.criterio() == CriterioCompatibilidade.HABILIDADES)
                .findFirst().orElseThrow();
        assertThat(habilidades.pontosObtidos()).isEqualTo(12.5);
        assertThat(habilidades.detalhe()).contains("2 de 4");

        CriterioAvaliado experiencias = resultado.criterios().stream()
                .filter(c -> c.criterio() == CriterioCompatibilidade.EXPERIENCIAS)
                .findFirst().orElseThrow();
        assertThat(experiencias.pontosObtidos()).isZero();
    }

    @Test
    @DisplayName("critérios não exigidos ficam fora do denominador")
    void criteriosNaoExigidosNaoEntramNoDenominador() {
        PerfilCompatibilidade perfil = new PerfilCompatibilidade(
                Curso.ENGENHARIA_COMPUTACAO, 4,
                Set.of(), Set.of(), Set.of(), Set.of());

        RequisitosVaga vaga = new RequisitosVaga(
                Set.of(Curso.ENGENHARIA_COMPUTACAO), null, null, 3, 5, null, null);

        ResultadoCompatibilidade resultado = service.calcular(perfil, vaga);

        assertThat(resultado.percentual()).isEqualTo(100.0);
        assertThat(resultado.faixa()).isEqualTo(FaixaCompatibilidade.ALTA);
        assertThat(resultado.criterios()).hasSize(2);
    }

    @Test
    @DisplayName("vaga sem critérios configurados resulta em 0%")
    void vagaSemCriterios() {
        PerfilCompatibilidade perfil = new PerfilCompatibilidade(
                Curso.DIREITO, 2, Set.of(), Set.of(), Set.of(), Set.of());
        RequisitosVaga vaga = new RequisitosVaga(null, null, null, null, null, null, null);

        ResultadoCompatibilidade resultado = service.calcular(perfil, vaga);

        assertThat(resultado.percentual()).isZero();
        assertThat(resultado.criterios()).isEmpty();
    }

    @Test
    @DisplayName("habilidades comparadas sem acento e sem caixa")
    void normalizacaoDeHabilidades() {
        PerfilCompatibilidade perfil = new PerfilCompatibilidade(
                Curso.ENGENHARIA_COMPUTACAO, 1,
                Set.of(" java ", "Banco de Dados"), Set.of(), Set.of(), Set.of());
        RequisitosVaga vaga = new RequisitosVaga(null,
                Set.of("JAVA", "BANCO DE DADOS"), null, null, null, null, null);

        ResultadoCompatibilidade resultado = service.calcular(perfil, vaga);

        assertThat(resultado.percentual()).isEqualTo(100.0);
    }

    @Test
    @DisplayName("horários exigem cobertura integral da carga")
    void horariosExigemCoberturaIntegral() {
        PerfilCompatibilidade perfil = new PerfilCompatibilidade(
                Curso.ENGENHARIA_COMPUTACAO, 4, Set.of(), Set.of(),
                Set.of(SlotHorario.SEG_NOITE), Set.of());
        RequisitosVaga vaga = new RequisitosVaga(null, null, null, null, null,
                Set.of(SlotHorario.SEG_NOITE, SlotHorario.QUA_NOITE), null);

        ResultadoCompatibilidade resultado = service.calcular(perfil, vaga);

        assertThat(resultado.percentual()).isZero();
        assertThat(resultado.criterios().getFirst().detalhe()).contains("1 de 2");
    }

    @Test
    @DisplayName("percentual arredondado em uma casa decimal")
    void arredondamento() {
        PerfilCompatibilidade perfil = new PerfilCompatibilidade(
                Curso.ENGENHARIA_COMPUTACAO, 4,
                Set.of("A", "B"), Set.of(), Set.of(), Set.of());
        RequisitosVaga vaga = new RequisitosVaga(null, Set.of("A", "B", "C"), null,
                null, null, null, null);

        ResultadoCompatibilidade resultado = service.calcular(perfil, vaga);

        assertThat(resultado.criterios().getFirst().pontosObtidos()).isEqualTo(16.7);
        assertThat(resultado.percentual()).isEqualTo(66.7);
        assertThat(resultado.faixa()).isEqualTo(FaixaCompatibilidade.MEDIA);
    }

    @Test
    @DisplayName("faixas: alta >= 80, média >= 60, baixa < 60")
    void faixas() {
        assertThat(FaixaCompatibilidade.dePercentual(80.0)).isEqualTo(FaixaCompatibilidade.ALTA);
        assertThat(FaixaCompatibilidade.dePercentual(79.9)).isEqualTo(FaixaCompatibilidade.MEDIA);
        assertThat(FaixaCompatibilidade.dePercentual(60.0)).isEqualTo(FaixaCompatibilidade.MEDIA);
        assertThat(FaixaCompatibilidade.dePercentual(59.9)).isEqualTo(FaixaCompatibilidade.BAIXA);
    }
}
