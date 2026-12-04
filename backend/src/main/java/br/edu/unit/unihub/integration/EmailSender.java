package br.edu.unit.unihub.integration;

/** Porta de envio de e-mail transacional (Brevo em produção). */
public interface EmailSender {

    void enviar(String para, String assunto, String corpo);
}
