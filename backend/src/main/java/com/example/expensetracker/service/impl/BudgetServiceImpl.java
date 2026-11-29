package com.example.expensetracker.service.impl;

import com.example.expensetracker.dto.BudgetRequestDto;
import com.example.expensetracker.dto.BudgetResponseDto;
import com.example.expensetracker.entity.Budget;
import com.example.expensetracker.entity.Transaction;
import com.example.expensetracker.entity.User;
import com.example.expensetracker.exception.BadRequestException;
import com.example.expensetracker.exception.ResourceNotFoundException;
import com.example.expensetracker.repository.BudgetRepository;
import com.example.expensetracker.repository.TransactionRepository;
import com.example.expensetracker.service.AuthService;
import com.example.expensetracker.service.BudgetService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final AuthService authService;

    public BudgetServiceImpl(
            BudgetRepository budgetRepository,
            TransactionRepository transactionRepository,
            AuthService authService
    ) {
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
        this.authService = authService;
    }

    @Override
    public BudgetResponseDto createOrUpdateBudget(BudgetRequestDto dto) {
        validateMonthKey(dto.getMonthKey());
        User currentUser = authService.getCurrentUser();

        BigDecimal limit = dto.getMonthlyLimit().setScale(2, RoundingMode.HALF_UP);
        String category = dto.getCategory().trim();
        String monthKey = dto.getMonthKey().trim();

        Optional<Budget> existing = budgetRepository.findByUserIdAndCategoryAndMonthKey(currentUser.getId(), category, monthKey);

        Budget budget;
        if (existing.isPresent()) {
            budget = existing.get();
            budget.setMonthlyLimit(limit);
        } else {
            budget = new Budget(category, limit, monthKey, currentUser);
        }

        Budget saved = budgetRepository.save(budget);
        return enrichBudgetDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BudgetResponseDto> getBudgetsByMonth(String monthKey) {
        String key = (monthKey != null && !monthKey.trim().isEmpty())
                ? monthKey.trim()
                : YearMonth.now().toString();

        validateMonthKey(key);
        User currentUser = authService.getCurrentUser();

        List<Budget> budgets = budgetRepository.findByUserIdAndMonthKey(currentUser.getId(), key);

        YearMonth ym = YearMonth.parse(key);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<Transaction> expenses = transactionRepository.findByUserIdAndDateBetweenOrderByDateDescIdDesc(currentUser.getId(), start, end)
                .stream()
                .filter(t -> "expense".equalsIgnoreCase(t.getType()))
                .collect(Collectors.toList());

        BigDecimal totalExpenses = expenses.stream()
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> expenseByCategory = expenses.stream()
                .collect(Collectors.groupingBy(
                        Transaction::getCategory,
                        Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
                ));

        return budgets.stream().map(b -> {
            BigDecimal spent = "OVERALL".equalsIgnoreCase(b.getCategory())
                    ? totalExpenses
                    : expenseByCategory.getOrDefault(b.getCategory(), BigDecimal.ZERO);
            return toBudgetResponse(b, spent);
        }).collect(Collectors.toList());
    }

    @Override
    public BudgetResponseDto updateBudget(Long id, BudgetRequestDto dto) {
        validateMonthKey(dto.getMonthKey());
        User currentUser = authService.getCurrentUser();

        Budget budget = budgetRepository.findById(id)
                .filter(b -> b.getUser() == null || b.getUser().getId().equals(currentUser.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found with id: " + id));

        String category = dto.getCategory().trim();
        String monthKey = dto.getMonthKey().trim();

        Optional<Budget> existing = budgetRepository.findByUserIdAndCategoryAndMonthKey(currentUser.getId(), category, monthKey);
        if (existing.isPresent() && !existing.get().getId().equals(id)) {
            throw new BadRequestException("A budget for category '" + category + "' and month '" + monthKey + "' already exists");
        }

        budget.setCategory(category);
        budget.setMonthlyLimit(dto.getMonthlyLimit().setScale(2, RoundingMode.HALF_UP));
        budget.setMonthKey(monthKey);

        Budget updated = budgetRepository.save(budget);
        return enrichBudgetDto(updated);
    }

    @Override
    public void deleteBudget(Long id) {
        User currentUser = authService.getCurrentUser();
        Budget budget = budgetRepository.findById(id)
                .filter(b -> b.getUser() == null || b.getUser().getId().equals(currentUser.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found with id: " + id));
        budgetRepository.delete(budget);
    }

    private void validateMonthKey(String monthKey) {
        try {
            YearMonth.parse(monthKey);
        } catch (DateTimeParseException | NullPointerException e) {
            throw new BadRequestException("Invalid monthKey format: '" + monthKey + "'. Expected YYYY-MM");
        }
    }

    private BudgetResponseDto enrichBudgetDto(Budget budget) {
        YearMonth ym = YearMonth.parse(budget.getMonthKey());
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        Long userId = budget.getUser() != null ? budget.getUser().getId() : 1L;

        BigDecimal spent;
        if ("OVERALL".equalsIgnoreCase(budget.getCategory())) {
            spent = transactionRepository.sumAmountByTypeAndDateBetween(userId, "expense", start, end);
        } else {
            List<Transaction> list = transactionRepository.findByUserIdAndDateBetweenOrderByDateDescIdDesc(userId, start, end);
            spent = list.stream()
                    .filter(t -> "expense".equalsIgnoreCase(t.getType()) && budget.getCategory().equalsIgnoreCase(t.getCategory()))
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }

        return toBudgetResponse(budget, spent);
    }

    private BudgetResponseDto toBudgetResponse(Budget b, BigDecimal spent) {
        BigDecimal limit = b.getMonthlyLimit();
        BigDecimal remaining = limit.subtract(spent);

        double pctUsed = 0.0;
        if (limit.compareTo(BigDecimal.ZERO) > 0) {
            pctUsed = spent.divide(limit, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue();
        }

        String status;
        if (limit.compareTo(BigDecimal.ZERO) <= 0) {
            status = "UNSET";
        } else if (spent.compareTo(limit) > 0) {
            status = "EXCEEDED";
        } else if (pctUsed >= 85.0) {
            status = "WARNING";
        } else {
            status = "HEALTHY";
        }

        return new BudgetResponseDto(
                b.getId(),
                b.getCategory(),
                limit,
                spent,
                remaining,
                Math.round(pctUsed * 10.0) / 10.0,
                status,
                b.getMonthKey(),
                b.getCreatedAt(),
                b.getUpdatedAt()
        );
    }
}
