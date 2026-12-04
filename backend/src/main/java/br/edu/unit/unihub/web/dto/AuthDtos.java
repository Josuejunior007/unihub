package br.edu.unit.unihub.web.dto;

import br.edu.unit.unihub.domain.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegistroRequest(
            @NotBlank(message = "Informe o CPF")
            @Pattern(regexp = "\\d{3}\\.?\\d{3}\\.?\\d{3}-?\\d{2}", message = "CPF inválido")
            String cpf,
            @NotBlank(message = "Informe o nome completo")
            @Size(min = 3, max = 150, message = "Nome deve ter entre 3 e 150 caracteres")
            String nomeCompleto,
            @NotBlank(message = "Informe o e-mail")
            @Email(message = "E-mail inválido")
            @Size(max = 180)
            String email,
            @NotBlank(message = "Informe a senha")
            @Size(min = 8, max = 72, message = "Senha deve ter entre 8 e 72 caracteres")
            String senha,
            Role role) {
    }

    public record LoginRequest(
            @NotBlank(message = "Informe o CPF") String cpf,
            @NotBlank(message = "Informe a senha") String senha) {
    }

    public record TokenRequest(@NotBlank(message = "Informe o token") String token) {
    }

    public record RecuperarSenhaRequest(
            @NotBlank(message = "Informe o e-mail")
            @Email(message = "E-mail inválido")
            String email) {
    }

    public record RedefinirSenhaRequest(
            @NotBlank(message = "Informe o token") String token,
            @NotBlank(message = "Informe a nova senha")
            @Size(min = 8, max = 72, message = "Senha deve ter entre 8 e 72 caracteres")
            String novaSenha) {
    }

    public record RegistroResponse(UsuarioDto usuario, String mensagem) {
    }

    public record LoginResponse(String token, Instant expiraEm, UsuarioDto usuario) {
    }

    public record MeResponse(UsuarioDto usuario, PerfilDtos.PerfilDto perfil) {
    }

    public record MensagemResponse(String mensagem) {
    }

    public record AtualizarUsuarioRequest(
            @NotBlank(message = "Informe o nome completo")
            @Size(min = 3, max = 150, message = "Nome deve ter entre 3 e 150 caracteres")
            String nomeCompleto,
            @Email(message = "E-mail de contato inválido") String emailContato) {
    }

    public record AlterarSenhaRequest(
            @NotBlank(message = "Informe a senha atual") String senhaAtual,
            @NotBlank(message = "Informe a nova senha")
            @Size(min = 8, max = 72, message = "Senha deve ter entre 8 e 72 caracteres")
            String novaSenha) {
    }
}
