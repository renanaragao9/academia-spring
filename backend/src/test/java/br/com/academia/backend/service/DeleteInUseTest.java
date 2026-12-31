package br.com.academia.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import br.com.academia.backend.entity.ExpenseType;
import br.com.academia.backend.repository.ExerciseRepository;
import br.com.academia.backend.repository.ExpenseRepository;
import br.com.academia.backend.service.equipmenttype.DeleteEquipmentTypeService;
import br.com.academia.backend.service.equipmenttype.ShowEquipmentTypeService;
import br.com.academia.backend.service.expensetype.DeleteExpenseTypeService;
import br.com.academia.backend.service.expensetype.ShowExpenseTypeService;
import br.com.academia.backend.service.musclegroup.DeleteMuscleGroupService;
import br.com.academia.backend.service.musclegroup.ShowMuscleGroupService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.function.Executable;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class DeleteInUseTest {

	private static void assertConflict(Executable action) {
		assertEquals(HttpStatus.CONFLICT, assertThrows(ResponseStatusException.class, action).getStatusCode());
	}

	@Test
	void refusesToDeleteRecordsInUse() {
		ExpenseRepository expenses = mock(ExpenseRepository.class);
		ExerciseRepository exercises = mock(ExerciseRepository.class);
		when(expenses.existsByExpenseTypeId(1L)).thenReturn(true);
		when(exercises.existsByMuscleGroupId(1L)).thenReturn(true);
		when(exercises.existsByEquipmentTypeId(1L)).thenReturn(true);

		assertConflict(() -> new DeleteExpenseTypeService(mock(ShowExpenseTypeService.class), expenses).run(1L));
		assertConflict(() -> new DeleteMuscleGroupService(mock(ShowMuscleGroupService.class), exercises).run(1L));
		assertConflict(() -> new DeleteEquipmentTypeService(mock(ShowEquipmentTypeService.class), exercises).run(1L));
	}

	@Test
	void deletesRecordsNotInUse() {
		ShowExpenseTypeService show = mock(ShowExpenseTypeService.class);
		ExpenseType type = new ExpenseType();
		when(show.find(2L)).thenReturn(type);

		new DeleteExpenseTypeService(show, mock(ExpenseRepository.class)).run(2L);

		assertNotNull(type.getDeletedAt());
	}
}
