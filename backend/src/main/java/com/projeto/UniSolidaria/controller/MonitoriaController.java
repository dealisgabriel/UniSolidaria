package com.projeto.UniSolidaria.controller;

import java.util.List;
import java.util.Optional;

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
import org.springframework.web.bind.annotation.RestController;

import com.projeto.UniSolidaria.model.Monitoria;
import com.projeto.UniSolidaria.repository.MonitoriaRepository;

@RestController
@RequestMapping("/monitorias")
@CrossOrigin(origins = "*")
public class MonitoriaController {

    private final MonitoriaRepository repository;

    public MonitoriaController(MonitoriaRepository repository) {
        this.repository = repository;
    }

    // LISTAR todas as monitorias
    @GetMapping
    public List<Monitoria> listar() {
        return repository.findAll();
    }

    // BUSCAR uma monitoria pelo id
    @GetMapping("/{id}")
    public ResponseEntity<Monitoria> buscarPorId(@PathVariable Integer id) {
        Optional<Monitoria> monitoria = repository.findById(id);
        if (monitoria.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(monitoria.get());
    }

    // CRIAR uma monitoria
    @PostMapping
    public ResponseEntity<Monitoria> criar(@RequestBody Monitoria monitoria) {
        monitoria.setId(null);
        Monitoria salva = repository.save(monitoria);
        return ResponseEntity.status(HttpStatus.CREATED).body(salva);
    }

    // ATUALIZAR uma monitoria
    @PutMapping("/{id}")
    public ResponseEntity<Monitoria> atualizar(@PathVariable Integer id, @RequestBody Monitoria dados) {
        Optional<Monitoria> existente = repository.findById(id);
        if (existente.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Monitoria monitoria = existente.get();
        monitoria.setArea(dados.getArea());
        monitoria.setMonitor(dados.getMonitor());
        monitoria.setDiaSemana(dados.getDiaSemana());
        monitoria.setHorario(dados.getHorario());
        monitoria.setLocal(dados.getLocal());
        monitoria.setVagas(dados.getVagas());

        Monitoria atualizada = repository.save(monitoria);
        return ResponseEntity.ok(atualizada);
    }

    // REMOVER uma monitoria
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Integer id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
