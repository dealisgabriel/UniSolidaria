package com.projeto.UniSolidaria.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.projeto.UniSolidaria.model.InscricaoMonitoria;

public interface InscricaoMonitoriaRepository extends JpaRepository<InscricaoMonitoria, Integer> {

    List<InscricaoMonitoria> findByUsuarioId(Integer usuarioId);

    List<InscricaoMonitoria> findByMonitoriaId(Integer monitoriaId);

    boolean existsByUsuarioIdAndMonitoriaId(Integer usuarioId, Integer monitoriaId);

    long countByMonitoriaId(Integer monitoriaId);
}
