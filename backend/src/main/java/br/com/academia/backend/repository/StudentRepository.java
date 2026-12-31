package br.com.academia.backend.repository;

import java.util.List;
import br.com.academia.backend.entity.Student;

import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {

	List<Student> findByCodeIgnoreCase(String code);

	List<Student> findByCompanyIdAndCodeIgnoreCase(Long companyId, String code);

	List<Student> findByEmailIgnoreCase(String email);
}
