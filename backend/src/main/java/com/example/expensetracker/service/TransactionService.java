package com.example.expensetracker.service;

import com.example.expensetracker.dto.TransactionRequestDto;
import com.example.expensetracker.dto.TransactionResponseDto;

import java.time.LocalDate;
import java.util.List;

public interface TransactionService {

    TransactionResponseDto createTransaction(TransactionRequestDto requestDto);

    List<TransactionResponseDto> getAllTransactions(String type, String category, LocalDate startDate, LocalDate endDate, String search);

    TransactionResponseDto getTransactionById(Long id);

    TransactionResponseDto updateTransaction(Long id, TransactionRequestDto requestDto);

    void deleteTransaction(Long id);
}
