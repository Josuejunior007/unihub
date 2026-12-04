package br.edu.unit.unihub.service;

import br.edu.unit.unihub.domain.PerfilAluno;
import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.domain.enums.Role;
import br.edu.unit.unihub.repository.PerfilAlunoRepository;
import br.edu.unit.unihub.repository.UsuarioRepository;
import br.edu.unit.unihub.web.dto.Mappers;
import br.edu.unit.unihub.web.dto.PerfilDtos;
import br.edu.unit.unihub.web.erro.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class PerfilService {

    private final UsuarioRepository usuarios;
    private final PerfilAlunoRepository perfis;

    public PerfilService(UsuarioRepository usuarios, PerfilAlunoRepository perfis) {
        this.usuarios = usuarios;
        this.perfis = perfis;
    }

    @Transactional(readOnly = true)
    public PerfilDtos.PerfilDto obter(UUID usuarioId) {
        PerfilAluno perfil = perfis.findByUsuarioId(usuarioId)
                .orElseThrow(() -> ApiException.naoEncontrado("Perfil ainda não preenchido."));
        return Mappers.perfil(perfil);
    }

    @Transactional
    public PerfilDtos.PerfilDto salvar(UUID usuarioId, PerfilDtos.PerfilRequest requisicao) {
        Usuario usuario = usuarios.findById(usuarioId)
                .orElseThrow(() -> ApiException.naoEncontrado("Usuário não encontrado."));
        if (usuario.getRole() != Role.ALUNO) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "REGRA_NEGOCIO",
                    "Apenas alunos possuem perfil dinâmico.");
        }

        PerfilAluno perfil = perfis.findByUsuarioId(usuarioId).orElseGet(() -> {
            PerfilAluno novo = new PerfilAluno();
            novo.setUsuario(usuario);
            return novo;
        });

        perfil.setCurso(requisicao.curso());
        perfil.setPeriodo(requisicao.periodo());
        perfil.setTurno(requisicao.turno());
        perfil.setHabilidades(normalizarHabilidades(requisicao.habilidades()));
        perfil.setAreasInteresse(copiar(requisicao.areasInteresse()));
        perfil.setHorariosDisponiveis(copiar(requisicao.horariosDisponiveis()));
        perfil.setExperiencias(copiar(requisicao.experiencias()));
        if (requisicao.emailContato() != null && !requisicao.emailContato().isBlank()) {
            perfil.setEmailContato(requisicao.emailContato().trim());
        }
        perfis.save(perfil);
        return Mappers.perfil(perfil);
    }

    private Set<String> normalizarHabilidades(Set<String> habilidades) {
        if (habilidades == null) {
            return new LinkedHashSet<>();
        }
        Set<String> vistos = new LinkedHashSet<>();
        Set<String> resultado = new LinkedHashSet<>();
        for (String habilidade : habilidades) {
            if (habilidade == null || habilidade.isBlank()) {
                continue;
            }
            String limpa = habilidade.trim();
            if (vistos.add(limpa.toLowerCase(Locale.ROOT))) {
                resultado.add(limpa);
            }
        }
        return resultado;
    }

    private static <T> Set<T> copiar(Set<T> origem) {
        return origem == null ? new LinkedHashSet<>() : new LinkedHashSet<>(origem);
    }
}
