package br.edu.unit.unihub.web;

import br.edu.unit.unihub.domain.enums.AreaInteresse;
import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.Experiencia;
import br.edu.unit.unihub.domain.enums.SlotHorario;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import br.edu.unit.unihub.domain.enums.Turno;
import br.edu.unit.unihub.web.dto.CatalogoDtos;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;

@RestController
@RequestMapping("/api/v1/catalogos")
public class CatalogoController {

    @GetMapping
    public CatalogoDtos.CatalogosDto listar() {
        return new CatalogoDtos.CatalogosDto(
                Arrays.stream(Curso.values())
                        .map(e -> new CatalogoDtos.OpcaoDto(e.name(), e.getRotulo())).toList(),
                Arrays.stream(AreaInteresse.values())
                        .map(e -> new CatalogoDtos.OpcaoDto(e.name(), e.getRotulo())).toList(),
                Arrays.stream(Experiencia.values())
                        .map(e -> new CatalogoDtos.OpcaoDto(e.name(), e.getRotulo())).toList(),
                Arrays.stream(SlotHorario.values())
                        .map(e -> new CatalogoDtos.OpcaoDto(e.name(), e.getRotulo())).toList(),
                Arrays.stream(Turno.values())
                        .map(e -> new CatalogoDtos.OpcaoDto(e.name(), e.getRotulo())).toList(),
                Arrays.stream(TipoOportunidade.values())
                        .map(e -> new CatalogoDtos.OpcaoDto(e.name(), e.getRotulo())).toList());
    }
}
