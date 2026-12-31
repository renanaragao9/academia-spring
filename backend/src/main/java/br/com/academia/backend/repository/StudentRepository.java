package br.com.academia.backend.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import br.com.academia.backend.entity.Student;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudentRepository extends JpaRepository<Student, Long> {

	record Milestone(Long id, String name, String imagePath, LocalDate birthDate, LocalDate entryDate) {
	}

	@Query("""
			select new br.com.academia.backend.repository.StudentRepository$Milestone(s.id, s.name, s.imagePath, s.birthDate, s.entryDate)
			from Student s
			where s.company.id = :companyId and s.isActive = true and (s.birthDate is not null or s.entryDate is not null)
			""")
	List<Milestone> milestones(@Param("companyId") Long companyId);

	Optional<Student> findByIdAndCompanyId(Long id, Long companyId);

	List<Student> findByCodeIgnoreCase(String code);

	List<Student> findByCompanyIdAndCodeIgnoreCase(Long companyId, String code);

	List<Student> findByEmailIgnoreCase(String email);
}
