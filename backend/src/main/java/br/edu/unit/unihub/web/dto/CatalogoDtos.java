package br.edu.unit.unihub.web.dto;

import java.util.List;

public final class CatalogoDtos {

    private CatalogoDtos() {
    }

    public record OpcaoDto(String valor, String rotulo) {
    }

    public record CatalogosDto(
            List<OpcaoDto> cursos,
            List<OpcaoDto> areasInteresse,
            List<OpcaoDto> experiencias,
            List<OpcaoDto> slotsHorario,
            List<OpcaoDto> turnos,
            List<OpcaoDto> tiposOportunidade) {
    }
}
