package com.projeto.UniSolidaria.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.projeto.UniSolidaria.model.Laptop;

public interface LaptopRepository extends JpaRepository<Laptop, Integer> {
}