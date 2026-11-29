package com.example.expensetracker.service.impl;

import com.example.expensetracker.dto.TransactionRequestDto;
import com.example.expensetracker.dto.TransactionResponseDto;
import com.example.expensetracker.entity.Transaction;
import com.example.expensetracker.entity.User;
import com.example.expensetracker.exception.BadRequestException;
import com.example.expensetracker.exception.ResourceNotFoundException;
import com.example.expensetracker.repository.TransactionRepository;
import com.example.expensetracker.service.AuthService;
import com.example.expensetracker.service.TransactionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;
    private final AuthService authService;

    public TransactionServiceImpl(TransactionRepository transactionRepository, AuthService authService) {
        this.transactionRepository = transactionRepository;
        this.authService = authService;
    }

    @Override
    public TransactionResponseDto createTransaction(TransactionRequestDto dto) {
        validateTransactionType(dto.getType());

        User currentUser = authService.getCurrentUser();
        BigDecimal amount = dto.getAmount().setScale(2, RoundingMode.HALF_UP);

        Transaction transaction = new Transaction(
                dto.getTitle().trim(),
                amount,
                dto.getType().toLowerCase().trim(),
                dto.getCategory().trim(),
                dto.getDate(),
                dto.getDescription() != null ? dto.getDescription().trim() : null,
                currentUser
        );

        Transaction saved = transactionRepository.save(transaction);
        return mapToDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TransactionResponseDto> getAllTransactions(String type, String category, LocalDate startDate, LocalDate endDate, String search) {
        User currentUser = authService.getCurrentUser();

        String cleanType = (type != null && !type.trim().isEmpty() && !type.equalsIgnoreCase("all")) ? type.trim().toLowerCase() : null;
        String cleanCategory = (category != null && !category.trim().isEmpty() && !category.equalsIgnoreCase("all")) ? category.trim() : null;
        String cleanSearch = (search != null && !search.trim().isEmpty()) ? search.trim() : null;

        List<Transaction> transactions = transactionRepository.searchTransactions(
                currentUser.getId(),
                cleanType,
                cleanCategory,
                startDate,
                endDate,
                cleanSearch
        );

        return transactions.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionResponseDto getTransactionById(Long id) {
        User currentUser = authService.getCurrentUser();
        Transaction transaction = transactionRepository.findById(id)
                .filter(t -> t.getUser() == null || t.getUser().getId().equals(currentUser.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + id));
        return mapToDto(transaction);
    }

    @Override
    public TransactionResponseDto updateTransaction(Long id, TransactionRequestDto dto) {
        validateTransactionType(dto.getType());
        User currentUser = authService.getCurrentUser();

        Transaction transaction = transactionRepository.findById(id)
                .filter(t -> t.getUser() == null || t.getUser().getId().equals(currentUser.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + id));

        BigDecimal amount = dto.getAmount().setScale(2, RoundingMode.HALF_UP);

        transaction.setTitle(dto.getTitle().trim());
        transaction.setAmount(amount);
        transaction.setType(dto.getType().toLowerCase().trim());
        transaction.setCategory(dto.getCategory().trim());
        transaction.setDate(dto.getDate());
        transaction.setDescription(dto.getDescription() != null ? dto.getDescription().trim() : null);

        Transaction updated = transactionRepository.save(transaction);
        return mapToDto(updated);
    }

    @Override
    public void deleteTransaction(Long id) {
        User currentUser = authService.getCurrentUser();
        Transaction transaction = transactionRepository.findById(id)
                .filter(t -> t.getUser() == null || t.getUser().getId().equals(currentUser.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + id));
        transactionRepository.delete(transaction);
    }

    private void validateTransactionType(String type) {
        if (type == null || (!type.equalsIgnoreCase("income") && !type.equalsIgnoreCase("expense"))) {
            throw new BadRequestException("Transaction type must be 'income' or 'expense'");
        }
    }

    private TransactionResponseDto mapToDto(Transaction entity) {
        return new TransactionResponseDto(
                entity.getId(),
                entity.getTitle(),
                entity.getAmount(),
                entity.getType(),
                entity.getCategory(),
                entity.getDate(),
                entity.getDescription(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
