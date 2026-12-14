package com.projeto.UniSolidaria.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.projeto.UniSolidaria.model.Emprestimo;
import com.projeto.UniSolidaria.model.StatusEmprestimo;

public interface EmprestimoRepository extends JpaRepository<Emprestimo, Integer> {

    List<Emprestimo> findByUsuarioId(Integer usuarioId);

    boolean existsByUsuarioIdAndStatusIn(Integer usuarioId, List<StatusEmprestimo> status);
}
