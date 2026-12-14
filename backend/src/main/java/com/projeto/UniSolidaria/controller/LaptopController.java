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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.dao.DataIntegrityViolationException;

import com.projeto.UniSolidaria.model.Laptop;
import com.projeto.UniSolidaria.model.StatusLaptop;
import com.projeto.UniSolidaria.repository.LaptopRepository;

@RestController
@RequestMapping("/laptops")
@CrossOrigin(origins = "*")
public class LaptopController {

    private final LaptopRepository repository;

    public LaptopController(LaptopRepository repository) {
        this.repository = repository;
    }

    // LISTAR todos os laptops
    @GetMapping
    public List<Laptop> listar() {
        return repository.findAll();
    }

    // BUSCAR um laptop pelo id
    @GetMapping("/{id}")
    public ResponseEntity<Laptop> buscarPorId(@PathVariable Integer id) {
        Optional<Laptop> laptop = repository.findById(id);
        if (laptop.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(laptop.get());
    }

    // CRIAR (doar) um laptop
    @PostMapping
    public ResponseEntity<Laptop> criar(@RequestBody Laptop laptop) {
        laptop.setId(null);
        laptop.setStatus(StatusLaptop.EM_ANALISE);
        laptop.setDataDoacao(LocalDateTime.now());
        Laptop salvo = repository.save(laptop);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    // ATUALIZAR um laptop
    @PutMapping("/{id}")
    public ResponseEntity<Laptop> atualizar(@PathVariable Integer id, @RequestBody Laptop dados) {
        Optional<Laptop> existente = repository.findById(id);
        if (existente.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Laptop laptop = existente.get();
        laptop.setModelo(dados.getModelo());
        laptop.setEstadoConservacao(dados.getEstadoConservacao());
        laptop.setObservacao(dados.getObservacao());
        if (dados.getStatus() != null) {
            laptop.setStatus(dados.getStatus());
        }

        Laptop atualizado = repository.save(laptop);
        return ResponseEntity.ok(atualizado);
    }

        // REMOVER um laptop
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
