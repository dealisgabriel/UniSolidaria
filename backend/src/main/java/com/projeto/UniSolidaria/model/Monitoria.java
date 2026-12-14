package com.projeto.UniSolidaria.model;

import java.time.LocalTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "monitorias")
public class Monitoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Enumerated(EnumType.STRING)
    @Column(name = "area")
    private AreaMonitoria area;

    @Column(name = "monitor")
    private String monitor;

    @Column(name = "dia_semana")
    private String diaSemana;

    @Column(name = "horario")
    private LocalTime horario;

    @Column(name = "local")
    private String local;

    @Column(name = "vagas")
    private Integer vagas;

    // ===== Getters e Setters =====

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public AreaMonitoria getArea() { return area; }
    public void setArea(AreaMonitoria area) { this.area = area; }

    public String getMonitor() { return monitor; }
    public void setMonitor(String monitor) { this.monitor = monitor; }

    public String getDiaSemana() { return diaSemana; }
    public void setDiaSemana(String diaSemana) { this.diaSemana = diaSemana; }

    public LocalTime getHorario() { return horario; }
    public void setHorario(LocalTime horario) { this.horario = horario; }

    public String getLocal() { return local; }
    public void setLocal(String local) { this.local = local; }

    public Integer getVagas() { return vagas; }
    public void setVagas(Integer vagas) { this.vagas = vagas; }
}
