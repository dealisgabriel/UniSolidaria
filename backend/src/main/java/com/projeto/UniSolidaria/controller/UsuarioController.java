package com.projeto.UniSolidaria.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.projeto.UniSolidaria.model.TipoUsuario;
import com.projeto.UniSolidaria.model.Usuario;
import com.projeto.UniSolidaria.repository.UsuarioRepository;

@RestController
@RequestMapping("/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    private final UsuarioRepository repository;

    public UsuarioController(UsuarioRepository repository) {
        this.repository = repository;
    }

    // LISTAR todos os usuários
    @GetMapping
    public List<Usuario> listar() {
        return repository.findAll();
    }

    // BUSCAR um usuário pelo id
    @GetMapping("/{id}")
    public ResponseEntity<Usuario> buscarPorId(@PathVariable Integer id) {
        Optional<Usuario> usuario = repository.findById(id);
        if (usuario.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(usuario.get());
    }

    // BUSCAR um usuário pelo e-mail (usado para "entrar" no site)
    @GetMapping("/buscar")
    public ResponseEntity<Usuario> buscarPorEmail(@RequestParam String email) {
        Optional<Usuario> usuario = repository.findByEmail(email);
        if (usuario.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(usuario.get());
    }

    // CADASTRAR um usuário
    @PostMapping
    public ResponseEntity<Usuario> criar(@RequestBody Usuario usuario) {
        if (repository.existsByEmail(usuario.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        usuario.setId(null);
        usuario.setDataCadastro(LocalDateTime.now());

        if (usuario.getTipo() == null || usuario.getTipo() == TipoUsuario.COORDENACAO) {
            usuario.setTipo(TipoUsuario.ALUNO);
        }
        if (usuario.getEscolaPublica() == null) {
            usuario.setEscolaPublica(false);
        }
        if (usuario.getPossuiComputador() == null) {
            usuario.setPossuiComputador(false);
        }

        Usuario salvo = repository.save(usuario);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    // ATUALIZAR os dados do perfil
    @PutMapping("/{id}")
    public ResponseEntity<Usuario> atualizar(@PathVariable Integer id, @RequestBody Usuario dados) {
        Optional<Usuario> existente = repository.findById(id);
        if (existente.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Usuario usuario = existente.get();
        // Se trocou o e-mail, verifica se o novo já está em uso
        if (!usuario.getEmail().equals(dados.getEmail()) && repository.existsByEmail(dados.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        usuario.setNome(dados.getNome());
        usuario.setEmail(dados.getEmail());
        usuario.setCurso(dados.getCurso());
        usuario.setPeriodo(dados.getPeriodo());
        if (dados.getEscolaPublica() != null) {
            usuario.setEscolaPublica(dados.getEscolaPublica());
        }
        if (dados.getPossuiComputador() != null) {
            usuario.setPossuiComputador(dados.getPossuiComputador());
        }

        Usuario atualizado = repository.save(usuario);
        return ResponseEntity.ok(atualizado);
    }

    // REMOVER (excluir conta)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Integer id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        try {
            repository.deleteById(id);
            return ResponseEntity.noContent().build();
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
    }
}
