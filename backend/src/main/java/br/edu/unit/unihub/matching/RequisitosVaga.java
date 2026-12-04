package br.edu.unit.unihub.matching;

import br.edu.unit.unihub.domain.Oportunidade;
import br.edu.unit.unihub.domain.enums.AreaInteresse;
import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.Experiencia;
import br.edu.unit.unihub.domain.enums.SlotHorario;

import java.util.LinkedHashSet;
import java.util.Set;

/** Fotografia imutável dos requisitos de uma vaga usados no cálculo. */
public record RequisitosVaga(
        Set<Curso> cursosElegiveis,
        Set<String> habilidadesExigidas,
        Set<AreaInteresse> areasEixos,
        Integer periodoMin,
        Integer periodoMax,
        Set<SlotHorario> horariosExigidos,
        Set<Experiencia> experienciasExigidas) {

    public RequisitosVaga {
        cursosElegiveis = cursosElegiveis == null ? Set.of() : Set.copyOf(cursosElegiveis);
        habilidadesExigidas = habilidadesExigidas == null ? Set.of() : Set.copyOf(habilidadesExigidas);
        areasEixos = areasEixos == null ? Set.of() : Set.copyOf(areasEixos);
        horariosExigidos = horariosExigidos == null ? Set.of() : Set.copyOf(horariosExigidos);
        experienciasExigidas = experienciasExigidas == null ? Set.of() : Set.copyOf(experienciasExigidas);
    }

    public static RequisitosVaga de(Oportunidade vaga) {
        return new RequisitosVaga(
                new LinkedHashSet<>(vaga.getCursosElegiveis()),
                new LinkedHashSet<>(vaga.getHabilidadesExigidas()),
                new LinkedHashSet<>(vaga.getAreasEixos()),
                vaga.getPeriodoMin(),
                vaga.getPeriodoMax(),
                new LinkedHashSet<>(vaga.getHorariosExigidos()),
                new LinkedHashSet<>(vaga.getExperienciasExigidas()));
    }

    /** Indica se a vaga configurou ao menos um critério (obrigatório no cadastro). */
    public boolean temCriterioExigido() {
        return !cursosElegiveis.isEmpty()
                || !habilidadesExigidas.isEmpty()
                || !areasEixos.isEmpty()
                || periodoMin != null
                || periodoMax != null
                || !horariosExigidos.isEmpty()
                || !experienciasExigidas.isEmpty();
    }
}
