package br.edu.unit.unihub.integration;

/** Porta de push web (Firebase Cloud Messaging em produção). */
public interface PushSender {

    void enviar(String destinatario, String titulo, String corpo);
}
