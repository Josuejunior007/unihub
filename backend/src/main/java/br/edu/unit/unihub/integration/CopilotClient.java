package br.edu.unit.unihub.integration;

import java.util.List;

/**
 * Porta do UniHub Copilot. O MVP usa {@link StubCopilotClient}; a integração
 * real (Gemini Flash + RAG de editais) substitui esta implementação.
 */
public interface CopilotClient {

    Resposta responder(String pergunta, String dossieVaga);

    record Resposta(String texto, List<String> fontes, boolean requerHumano) {
    }
}
