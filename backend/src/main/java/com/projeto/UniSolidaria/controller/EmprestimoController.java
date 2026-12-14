package com.projeto.UniSolidaria.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.projeto.UniSolidaria.model.Emprestimo;
import com.projeto.UniSolidaria.model.Laptop;
import com.projeto.UniSolidaria.model.StatusEmprestimo;
import com.projeto.UniSolidaria.model.StatusLaptop;
import com.projeto.UniSolidaria.repository.EmprestimoRepository;
import com.projeto.UniSolidaria.repository.LaptopRepository;
import com.projeto.UniSolidaria.repository.UsuarioRepository;

@RestController
@RequestMapping("/emprestimos")
@CrossOrigin(origins = "*")
public class EmprestimoController {

    private final EmprestimoRepository emprestimoRepository;
    private final LaptopRepository laptopRepository;
    private final UsuarioRepository usuarioRepository;

    public EmprestimoController(EmprestimoRepository emprestimoRepository,
                                LaptopRepository laptopRepository,
                                UsuarioRepository usuarioRepository) {
        this.emprestimoRepository = emprestimoRepository;
        this.laptopRepository = laptopRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // LISTAR todos os empréstimos
    @GetMapping
    public List<Emprestimo> listar() {
        return emprestimoRepository.findAll();
    }

    // BUSCAR um empréstimo pelo id
    @GetMapping("/{id}")
    public ResponseEntity<Emprestimo> buscarPorId(@PathVariable Integer id) {
        Optional<Emprestimo> emprestimo = emprestimoRepository.findById(id);
        if (emprestimo.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(emprestimo.get());
    }

    // LISTAR os empréstimos de um aluno ("meus pedidos")
    @GetMapping("/usuario/{usuarioId}")
    public List<Emprestimo> listarPorUsuario(@PathVariable Integer usuarioId) {
        return emprestimoRepository.findByUsuarioId(usuarioId);
    }

    // CRIAR: o aluno faz o pedido
    @PostMapping
    public ResponseEntity<?> solicitar(@RequestBody Emprestimo pedido) {
        if (pedido.getUsuarioId() == null || pedido.getMotivo() == null || pedido.getMotivo().isBlank()) {
            return ResponseEntity.badRequest().body("Informe o usuário e o motivo do pedido.");
        }
        if (!usuarioRepository.existsById(pedido.getUsuarioId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuário não encontrado.");
        }

        List<StatusEmprestimo> emAndamento = List.of(StatusEmprestimo.PENDENTE, StatusEmprestimo.ATIVO);
        if (emprestimoRepository.existsByUsuarioIdAndStatusIn(pedido.getUsuarioId(), emAndamento)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Você já tem um pedido pendente ou um empréstimo ativo.");
        }

        pedido.setId(null);
        pedido.setLaptopId(null);
        pedido.setStatus(StatusEmprestimo.PENDENTE);
        pedido.setDataSolicitacao(LocalDateTime.now());
        pedido.setDataInicio(null);
        pedido.setDataPrevistaDevolucao(null);
        pedido.setDataDevolucao(null);

        Emprestimo salvo = emprestimoRepository.save(pedido);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    // ATUALIZAR: o aluno edita o motivo (só enquanto está pendente)
    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Integer id, @RequestBody Emprestimo dados) {
        Optional<Emprestimo> existente = emprestimoRepository.findById(id);
        if (existente.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Emprestimo emprestimo = existente.get();
        if (emprestimo.getStatus() != StatusEmprestimo.PENDENTE) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Só é possível editar pedidos pendentes.");
        }

        emprestimo.setMotivo(dados.getMotivo());
        return ResponseEntity.ok(emprestimoRepository.save(emprestimo));
    }

    // ATUALIZAR: a coordenação aprova e escolhe o laptop
    @PutMapping("/{id}/aprovar")
    @Transactional
    public ResponseEntity<?> aprovar(@PathVariable Integer id, @RequestBody Emprestimo dados) {
        Optional<Emprestimo> existente = emprestimoRepository.findById(id);
        if (existente.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Emprestimo emprestimo = existente.get();
        if (emprestimo.getStatus() != StatusEmprestimo.PENDENTE) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Este pedido não está pendente.");
        }

        if (dados.getLaptopId() == null) {
            return ResponseEntity.badRequest().body("Escolha um laptop para o empréstimo.");
        }
        Optional<Laptop> laptopEncontrado = laptopRepository.findById(dados.getLaptopId());
        if (laptopEncontrado.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Laptop não encontrado.");
        }

        Laptop laptop = laptopEncontrado.get();
        if (laptop.getStatus() != StatusLaptop.DISPONIVEL) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Este laptop não está disponível.");
        }

        // Atualiza o empréstimo
        emprestimo.setLaptopId(laptop.getId());
        emprestimo.setStatus(StatusEmprestimo.ATIVO);
        emprestimo.setDataInicio(LocalDate.now());
        if (dados.getDataPrevistaDevolucao() != null) {
            emprestimo.setDataPrevistaDevolucao(dados.getDataPrevistaDevolucao());
        } else {
            emprestimo.setDataPrevistaDevolucao(LocalDate.now().plusDays(30));
        }

        // Atualiza o laptop junto
        laptop.setStatus(StatusLaptop.EMPRESTADO);

        laptopRepository.save(laptop);
        return ResponseEntity.ok(emprestimoRepository.save(emprestimo));
    }

    // ATUALIZAR: a coordenação recusa o pedido
    @PutMapping("/{id}/recusar")
    public ResponseEntity<?> recusar(@PathVariable Integer id) {
        Optional<Emprestimo> existente = emprestimoRepository.findById(id);
        if (existente.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Emprestimo emprestimo = existente.get();
        if (emprestimo.getStatus() != StatusEmprestimo.PENDENTE) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Este pedido não está pendente.");
        }

        emprestimo.setStatus(StatusEmprestimo.RECUSADO);
        return ResponseEntity.ok(emprestimoRepository.save(emprestimo));
    }

    // ATUALIZAR: a coordenação registra a devolução
    @PutMapping("/{id}/devolver")
    @Transactional
    public ResponseEntity<?> devolver(@PathVariable Integer id) {
        Optional<Emprestimo> existente = emprestimoRepository.findById(id);
        if (existente.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Emprestimo emprestimo = existente.get();
        if (emprestimo.getStatus() != StatusEmprestimo.ATIVO) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Este empréstimo não está ativo.");
        }

        // Atualiza o empréstimo
        emprestimo.setStatus(StatusEmprestimo.DEVOLVIDO);
        emprestimo.setDataDevolucao(LocalDate.now());

        // O laptop volta a ficar disponível
        Optional<Laptop> laptop = laptopRepository.findById(emprestimo.getLaptopId());
        if (laptop.isPresent()) {
            laptop.get().setStatus(StatusLaptop.DISPONIVEL);
            laptopRepository.save(laptop.get());
        }

        return ResponseEntity.ok(emprestimoRepository.save(emprestimo));
    }

    // REMOVER: cancelar um pedido ou apagar um registro
    @DeleteMapping("/{id}")
    public ResponseEntity<?> remover(@PathVariable Integer id) {
        Optional<Emprestimo> existente = emprestimoRepository.findById(id);
        if (existente.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        if (existente.get().getStatus() == StatusEmprestimo.ATIVO) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Registre a devolução antes de remover este empréstimo.");
        }

        emprestimoRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
