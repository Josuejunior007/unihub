package br.edu.unit.unihub.service;

import br.edu.unit.unihub.domain.Oportunidade;
import br.edu.unit.unihub.domain.enums.AreaInteresse;
import br.edu.unit.unihub.domain.enums.Role;
import br.edu.unit.unihub.domain.enums.StatusOportunidade;
import br.edu.unit.unihub.integration.CopilotClient;
import br.edu.unit.unihub.repository.OportunidadeRepository;
import br.edu.unit.unihub.web.dto.CopilotDtos;
import br.edu.unit.unihub.web.erro.ApiException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CopilotService {

    private final OportunidadeRepository oportunidades;
    private final CopilotClient copilotClient;

    public CopilotService(OportunidadeRepository oportunidades, CopilotClient copilotClient) {
        this.oportunidades = oportunidades;
        this.copilotClient = copilotClient;
    }

    @Transactional(readOnly = true)
    public CopilotDtos.CopilotRespostaDto responder(Role role, CopilotDtos.CopilotRequest requisicao) {
        String dossie = null;
        if (requisicao.oportunidadeId() != null) {
            Oportunidade vaga = oportunidades.findById(requisicao.oportunidadeId())
                    .orElseThrow(() -> ApiException.naoEncontrado("Oportunidade não encontrada."));
            if (vaga.getStatus().publicaParaAlunos()
                    || vaga.getStatus() == StatusOportunidade.EM_ANALISE
                    || vaga.getStatus() == StatusOportunidade.DEVOLVIDA
                    || role == Role.COPEX
                    || role == Role.PROFESSOR
                    || role == Role.CARREIRAS) {
                dossie = montarDossie(vaga);
            }
        }
        CopilotClient.Resposta resposta = copilotClient.responder(requisicao.mensagem(), dossie);
        return new CopilotDtos.CopilotRespostaDto(resposta.texto(), resposta.fontes(),
                resposta.requerHumano());
    }

    public CopilotDtos.AssistenteDescricaoResponse sugerirDescricao(String topicos) {
        List<String> temas = Arrays.stream(topicos.split("[,;\\n]"))
                .map(String::trim)
                .filter(tema -> !tema.isBlank())
                .toList();
        String foco = temas.isEmpty() ? "oportunidade acadêmica" : temas.get(0);
        String descricao = "A presente oportunidade tem como foco " + foco.toLowerCase(Locale.ROOT)
                + ". O estudante selecionado atuará em atividades relacionadas a "
                + foco.toLowerCase(Locale.ROOT)
                + ", com acompanhamento do responsável e carga compatível com o período letivo. "
                + "Requisitos: interesse nas áreas citadas, disponibilidade nos horários informados "
                + "e comprometimento com as entregas.";

        Set<String> habilidades = temas.stream()
                .flatMap(tema -> Arrays.stream(tema.split("\\s+")))
                .map(String::trim)
                .filter(palavra -> palavra.length() > 2)
                .filter(palavra -> !palavra.matches("(?i)de|da|do|das|dos|com|para|por|em|na|no"))
                .map(palavra -> palavra.toUpperCase(Locale.ROOT))
                .limit(6)
                .collect(Collectors.toCollection(LinkedHashSet::new));

        Set<AreaInteresse> areas = new LinkedHashSet<>();
        String texto = topicos.toLowerCase(Locale.ROOT);
        if (texto.contains("saúde") || texto.contains("saude")) {
            areas.add(AreaInteresse.SAUDE);
        }
        if (texto.contains("educação") || texto.contains("educacao") || texto.contains("ensino")) {
            areas.add(AreaInteresse.EDUCACAO);
        }
        if (texto.contains("gestão") || texto.contains("gestao") || texto.contains("administra")) {
            areas.add(AreaInteresse.GESTAO);
        }
        if (texto.contains("direito") || texto.contains("jurídic") || texto.contains("juridic")) {
            areas.add(AreaInteresse.JURIDICA);
        }
        if (texto.contains("design") || texto.contains("arte")) {
            areas.add(AreaInteresse.ARTES_DESIGN);
        }
        if (areas.isEmpty()) {
            areas.add(AreaInteresse.TECNOLOGIA);
        }

        return new CopilotDtos.AssistenteDescricaoResponse(descricao,
                new CopilotDtos.RequisitosSugeridosDto(habilidades, areas));
    }

    private String montarDossie(Oportunidade vaga) {
        StringBuilder dossie = new StringBuilder();
        dossie.append("Título: ").append(vaga.getTitulo()).append('\n');
        dossie.append("Tipo: ").append(vaga.getTipo().getRotulo()).append('\n');
        dossie.append("Descrição: ").append(vaga.getDescricao()).append('\n');
        dossie.append("Vagas: ").append(vaga.getVagas()).append('\n');
        dossie.append("Prazo de inscrição: ").append(vaga.getPrazoInscricao()).append('\n');
        if (!vaga.getCursosElegiveis().isEmpty()) {
            dossie.append("Cursos elegíveis: ").append(vaga.getCursosElegiveis().stream()
                    .map(curso -> curso.getRotulo()).toList()).append('\n');
        }
        if (!vaga.getHabilidadesExigidas().isEmpty()) {
            dossie.append("Habilidades exigidas: ").append(vaga.getHabilidadesExigidas()).append('\n');
        }
        if (vaga.getPeriodoMin() != null || vaga.getPeriodoMax() != null) {
            dossie.append("Período: ").append(vaga.getPeriodoMin() == null ? "1" : vaga.getPeriodoMin())
                    .append(" a ").append(vaga.getPeriodoMax() == null ? "12" : vaga.getPeriodoMax())
                    .append('\n');
        }
        if (!vaga.getHorariosExigidos().isEmpty()) {
            dossie.append("Horários exigidos: ").append(vaga.getHorariosExigidos().stream()
                    .map(horario -> horario.getRotulo()).toList()).append('\n');
        }
        if (vaga.getEditalUrl() != null) {
            dossie.append("Edital: ").append(vaga.getEditalUrl()).append('\n');
        }
        if (vaga.getOrientacoesCandidaturaExterna() != null) {
            dossie.append("Candidatura externa: ").append(vaga.getOrientacoesCandidaturaExterna())
                    .append('\n');
        }
        return dossie.toString();
    }
}
