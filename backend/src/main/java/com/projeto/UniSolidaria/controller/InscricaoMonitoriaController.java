package com.projeto.UniSolidaria.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.projeto.UniSolidaria.model.InscricaoMonitoria;
import com.projeto.UniSolidaria.model.Monitoria;
import com.projeto.UniSolidaria.repository.InscricaoMonitoriaRepository;
import com.projeto.UniSolidaria.repository.MonitoriaRepository;
import com.projeto.UniSolidaria.repository.UsuarioRepository;

@RestController
@RequestMapping("/inscricoes")
@CrossOrigin(origins = "*")
public class InscricaoMonitoriaController {

    private final InscricaoMonitoriaRepository inscricaoRepository;
    private final MonitoriaRepository monitoriaRepository;
    private final UsuarioRepository usuarioRepository;

    public InscricaoMonitoriaController(InscricaoMonitoriaRepository inscricaoRepository,
                                        MonitoriaRepository monitoriaRepository,
                                        UsuarioRepository usuarioRepository) {
        this.inscricaoRepository = inscricaoRepository;
        this.monitoriaRepository = monitoriaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // LISTAR todas as inscrições
    @GetMapping
    public List<InscricaoMonitoria> listar() {
        return inscricaoRepository.findAll();
    }

    // LISTAR as inscrições de um aluno ("minhas monitorias")
    @GetMapping("/usuario/{usuarioId}")
    public List<InscricaoMonitoria> listarPorUsuario(@PathVariable Integer usuarioId) {
        return inscricaoRepository.findByUsuarioId(usuarioId);
    }

    // LISTAR os inscritos de uma monitoria (para a coordenação)
    @GetMapping("/monitoria/{monitoriaId}")
    public List<InscricaoMonitoria> listarPorMonitoria(@PathVariable Integer monitoriaId) {
        return inscricaoRepository.findByMonitoriaId(monitoriaId);
    }

    // INSCREVER um aluno numa monitoria
    @PostMapping
    public ResponseEntity<?> inscrever(@RequestBody InscricaoMonitoria inscricao) {
        Integer usuarioId = inscricao.getUsuarioId();
        Integer monitoriaId = inscricao.getMonitoriaId();

        // 1. Os dois ids foram informados?
        if (usuarioId == null || monitoriaId == null) {
            return ResponseEntity.badRequest().body("Informe o usuário e a monitoria.");
        }

        // 2. O usuário existe?
        if (!usuarioRepository.existsById(usuarioId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuário não encontrado.");
        }

        // 3. A monitoria existe?
        Optional<Monitoria> monitoria = monitoriaRepository.findById(monitoriaId);
        if (monitoria.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Monitoria não encontrada.");
        }

        // 4. O aluno já está inscrito nessa monitoria?
        if (inscricaoRepository.existsByUsuarioIdAndMonitoriaId(usuarioId, monitoriaId)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Você já está inscrito nesta monitoria.");
        }

        // 5. Ainda tem vaga?
        long inscritos = inscricaoRepository.countByMonitoriaId(monitoriaId);
        if (inscritos >= monitoria.get().getVagas()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Esta monitoria não tem mais vagas.");
        }

        // Tudo certo: salva a inscrição
        inscricao.setId(null);
        inscricao.setDataInscricao(LocalDateTime.now());
        InscricaoMonitoria salva = inscricaoRepository.save(inscricao);
        return ResponseEntity.status(HttpStatus.CREATED).body(salva);
    }

    // CANCELAR uma inscrição
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelar(@PathVariable Integer id) {
        if (!inscricaoRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        inscricaoRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
