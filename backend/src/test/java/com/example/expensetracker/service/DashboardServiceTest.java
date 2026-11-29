package com.example.expensetracker.service;

import com.example.expensetracker.dto.DashboardSummaryDto;
import com.example.expensetracker.entity.User;
import com.example.expensetracker.repository.TransactionRepository;
import com.example.expensetracker.service.AuthService;
import com.example.expensetracker.service.impl.DashboardServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private AuthService authService;

    @InjectMocks
    private DashboardServiceImpl dashboardService;

    @Test
    @DisplayName("Dashboard summary accurately handles zero income and calculates savings rate safely")
    void testSummaryWithZeroIncome() {
        User user = new User("demo@spendwise.local", "hashed", "Demo User");
        user.setId(1L);
        when(authService.getCurrentUser()).thenReturn(user);

        when(transactionRepository.calculateTotalNetBalance(1L))
                .thenReturn(new BigDecimal("-1500.00"));
        when(transactionRepository.sumAmountByTypeAndDateBetween(eq(1L), eq("income"), any(), any()))
                .thenReturn(BigDecimal.ZERO);
        when(transactionRepository.sumAmountByTypeAndDateBetween(eq(1L), eq("expense"), any(), any()))
                .thenReturn(new BigDecimal("1500.00"));
        when(transactionRepository.countByDateBetween(eq(1L), any(), any()))
                .thenReturn(4L);

        DashboardSummaryDto res = dashboardService.getSummary("2026-11");

        assertNotNull(res);
        assertEquals(BigDecimal.ZERO, res.getMonthlyIncome());
        assertEquals(new BigDecimal("1500.00"), res.getMonthlyExpenses());
        assertEquals(new BigDecimal("-1500.00"), res.getMonthlySavings());
        assertEquals(0.0, res.getSavingsRate());
        assertEquals(4L, res.getTransactionCount());
    }
}
