package br.com.academia.backend.dto.resources;

public record AppStudentResponse(String email, String phone, PublicCompanyResponse company, TabletStudentResponse student) {
}
