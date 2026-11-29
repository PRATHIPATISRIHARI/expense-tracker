package com.example.expensetracker.service;

import com.example.expensetracker.dto.BudgetRequestDto;
import com.example.expensetracker.dto.BudgetResponseDto;
import com.example.expensetracker.entity.Budget;
import com.example.expensetracker.entity.Transaction;
import com.example.expensetracker.entity.User;
import com.example.expensetracker.exception.BadRequestException;
import com.example.expensetracker.repository.BudgetRepository;
import com.example.expensetracker.repository.TransactionRepository;
import com.example.expensetracker.service.AuthService;
import com.example.expensetracker.service.impl.BudgetServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BudgetServiceTest {

    @Mock
    private BudgetRepository budgetRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private AuthService authService;

    @InjectMocks
    private BudgetServiceImpl budgetService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User("demo@spendwise.local", "hash", "Demo User");
        sampleUser.setId(1L);
    }

    @Test
    @DisplayName("Create or update existing budget updates limit without creating duplicate")
    void testCreateOrUpdateBudgetExisting() {
        when(authService.getCurrentUser()).thenReturn(sampleUser);

        Budget existing = new Budget("food", new BigDecimal("5000.00"), "2026-11", sampleUser);
        existing.setId(1L);

        BudgetRequestDto req = new BudgetRequestDto("food", new BigDecimal("7500.00"), "2026-11");

        when(budgetRepository.findByUserIdAndCategoryAndMonthKey(1L, "food", "2026-11"))
                .thenReturn(Optional.of(existing));
        when(budgetRepository.save(any(Budget.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Transaction spentTx = new Transaction("Groceries", new BigDecimal("2100.00"), "expense", "food", LocalDate.of(2026, 11, 10), "", sampleUser);
        when(transactionRepository.findByUserIdAndDateBetweenOrderByDateDescIdDesc(eq(1L), any(), any()))
                .thenReturn(List.of(spentTx));

        BudgetResponseDto response = budgetService.createOrUpdateBudget(req);

        assertEquals(new BigDecimal("7500.00"), response.getMonthlyLimit());
        assertEquals(new BigDecimal("2100.00"), response.getSpent());
        assertEquals(new BigDecimal("5400.00"), response.getRemaining());
        assertEquals("HEALTHY", response.getStatus());
        verify(budgetRepository, times(1)).save(existing);
    }

    @Test
    @DisplayName("Update budget rejects collision when renaming to already existing category and month")
    void testUpdateBudgetCollision() {
        when(authService.getCurrentUser()).thenReturn(sampleUser);

        Budget existing = new Budget("food", new BigDecimal("5000.00"), "2026-11", sampleUser);
        existing.setId(1L);

        Budget another = new Budget("transport", new BigDecimal("3000.00"), "2026-11", sampleUser);
        another.setId(2L);

        BudgetRequestDto req = new BudgetRequestDto("transport", new BigDecimal("4000.00"), "2026-11");

        when(budgetRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(budgetRepository.findByUserIdAndCategoryAndMonthKey(1L, "transport", "2026-11")).thenReturn(Optional.of(another));

        assertThrows(BadRequestException.class, () -> budgetService.updateBudget(1L, req));
    }
}
