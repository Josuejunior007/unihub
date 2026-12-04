package br.edu.unit.unihub.matching;

import br.edu.unit.unihub.domain.PerfilAluno;
import br.edu.unit.unihub.domain.enums.AreaInteresse;
import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.Experiencia;
import br.edu.unit.unihub.domain.enums.SlotHorario;

import java.util.LinkedHashSet;
import java.util.Set;

/** Fotografia imutável dos dados do aluno relevantes ao cálculo de compatibilidade. */
public record PerfilCompatibilidade(
        Curso curso,
        int periodo,
        Set<String> habilidades,
        Set<AreaInteresse> areasInteresse,
        Set<SlotHorario> horariosDisponiveis,
        Set<Experiencia> experiencias) {

    public PerfilCompatibilidade {
        habilidades = habilidades == null ? Set.of() : Set.copyOf(habilidades);
        areasInteresse = areasInteresse == null ? Set.of() : Set.copyOf(areasInteresse);
        horariosDisponiveis = horariosDisponiveis == null ? Set.of() : Set.copyOf(horariosDisponiveis);
        experiencias = experiencias == null ? Set.of() : Set.copyOf(experiencias);
    }

    public static PerfilCompatibilidade de(PerfilAluno perfil) {
        return new PerfilCompatibilidade(
                perfil.getCurso(),
                perfil.getPeriodo(),
                new LinkedHashSet<>(perfil.getHabilidades()),
                new LinkedHashSet<>(perfil.getAreasInteresse()),
                new LinkedHashSet<>(perfil.getHorariosDisponiveis()),
                new LinkedHashSet<>(perfil.getExperiencias()));
    }
}
