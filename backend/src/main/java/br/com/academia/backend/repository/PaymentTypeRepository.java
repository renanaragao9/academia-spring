package br.com.academia.backend.repository;

import br.com.academia.backend.entity.PaymentType;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentTypeRepository extends JpaRepository<PaymentType, Long> {
}
