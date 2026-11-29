package com.example.expensetracker.service;

import com.example.expensetracker.dto.TransactionRequestDto;
import com.example.expensetracker.dto.TransactionResponseDto;
import com.example.expensetracker.entity.Transaction;
import com.example.expensetracker.entity.User;
import com.example.expensetracker.exception.ResourceNotFoundException;
import com.example.expensetracker.repository.TransactionRepository;
import com.example.expensetracker.service.AuthService;
import com.example.expensetracker.service.impl.TransactionServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private AuthService authService;

    @InjectMocks
    private TransactionServiceImpl transactionService;

    private Transaction sampleTx;
    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User("demo@spendwise.local", "hash", "Demo User");
        sampleUser.setId(1L);

        sampleTx = new Transaction(
                "Office Supplies",
                new BigDecimal("1250.50"),
                "expense",
                "utilities",
                LocalDate.of(2026, 11, 15),
                "Keyboard and mouse",
                sampleUser
        );
        sampleTx.setId(100L);
    }

    @Test
    @DisplayName("Create transaction persists entity with exact scale and returns response")
    void testCreateTransaction() {
        when(authService.getCurrentUser()).thenReturn(sampleUser);

        TransactionRequestDto req = new TransactionRequestDto(
                "Office Supplies",
                new BigDecimal("1250.50"),
                "expense",
                "utilities",
                LocalDate.of(2026, 11, 15),
                "Keyboard and mouse"
        );

        when(transactionRepository.save(any(Transaction.class))).thenReturn(sampleTx);

        TransactionResponseDto res = transactionService.createTransaction(req);

        assertNotNull(res);
        assertEquals(100L, res.getId());
        assertEquals(new BigDecimal("1250.50"), res.getAmount());
        assertEquals("expense", res.getType());
        verify(transactionRepository, times(1)).save(any(Transaction.class));
    }

    @Test
    @DisplayName("Get transaction by ID throws ResourceNotFoundException when absent")
    void testGetTransactionNotFound() {
        when(authService.getCurrentUser()).thenReturn(sampleUser);
        when(transactionRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> transactionService.getTransactionById(999L));
        verify(transactionRepository, times(1)).findById(999L);
    }
}
