package com.example.expensetracker.service.impl;

import com.example.expensetracker.dto.CategoryBreakdownDto;
import com.example.expensetracker.dto.DashboardSummaryDto;
import com.example.expensetracker.dto.MonthlyTrendDto;
import com.example.expensetracker.entity.Transaction;
import com.example.expensetracker.entity.User;
import com.example.expensetracker.exception.BadRequestException;
import com.example.expensetracker.repository.TransactionRepository;
import com.example.expensetracker.service.AuthService;
import com.example.expensetracker.service.DashboardService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final TransactionRepository transactionRepository;
    private final AuthService authService;

    public DashboardServiceImpl(TransactionRepository transactionRepository, AuthService authService) {
        this.transactionRepository = transactionRepository;
        this.authService = authService;
    }

    @Override
    public DashboardSummaryDto getSummary(String monthKey) {
        User currentUser = authService.getCurrentUser();
        Long userId = currentUser.getId();

        String key = (monthKey != null && !monthKey.trim().isEmpty())
                ? monthKey.trim()
                : YearMonth.now().toString();

        YearMonth currentYm = parseYearMonth(key);
        YearMonth prevYm = currentYm.minusMonths(1);

        LocalDate curStart = currentYm.atDay(1);
        LocalDate curEnd = currentYm.atEndOfMonth();

        LocalDate prevStart = prevYm.atDay(1);
        LocalDate prevEnd = prevYm.atEndOfMonth();

        BigDecimal totalBalance = transactionRepository.calculateTotalNetBalance(userId);

        BigDecimal curIncome = transactionRepository.sumAmountByTypeAndDateBetween(userId, "income", curStart, curEnd);
        BigDecimal curExpenses = transactionRepository.sumAmountByTypeAndDateBetween(userId, "expense", curStart, curEnd);
        BigDecimal curSavings = curIncome.subtract(curExpenses);

        BigDecimal prevIncome = transactionRepository.sumAmountByTypeAndDateBetween(userId, "income", prevStart, prevEnd);
        BigDecimal prevExpenses = transactionRepository.sumAmountByTypeAndDateBetween(userId, "expense", prevStart, prevEnd);
        BigDecimal prevSavings = prevIncome.subtract(prevExpenses);

        Long txCount = transactionRepository.countByDateBetween(userId, curStart, curEnd);

        double savingsRate = 0.0;
        if (curIncome.compareTo(BigDecimal.ZERO) > 0) {
            savingsRate = curSavings.divide(curIncome, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue();
        }

        Double incomeDeltaPct = calculatePercentageChange(curIncome, prevIncome);
        Double expenseDeltaPct = calculatePercentageChange(curExpenses, prevExpenses);
        Double savingsDeltaPct = calculatePercentageChange(curSavings, prevSavings);

        return new DashboardSummaryDto(
                key,
                totalBalance,
                curIncome,
                curExpenses,
                curSavings,
                Math.round(savingsRate * 10.0) / 10.0,
                txCount,
                incomeDeltaPct,
                expenseDeltaPct,
                savingsDeltaPct
        );
    }

    @Override
    public List<CategoryBreakdownDto> getCategoryBreakdown(String monthKey, String type) {
        User currentUser = authService.getCurrentUser();
        Long userId = currentUser.getId();

        String cleanType = (type != null && !type.trim().isEmpty()) ? type.trim().toLowerCase() : "expense";
        String key = (monthKey != null && !monthKey.trim().isEmpty()) ? monthKey.trim() : YearMonth.now().toString();

        YearMonth ym = parseYearMonth(key);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<Transaction> transactions = transactionRepository.findByUserIdAndDateBetweenOrderByDateDescIdDesc(userId, start, end)
                .stream()
                .filter(t -> cleanType.equalsIgnoreCase(t.getType()))
                .collect(Collectors.toList());

        BigDecimal totalAmount = transactions.stream()
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, List<Transaction>> grouped = transactions.stream()
                .collect(Collectors.groupingBy(Transaction::getCategory));

        List<CategoryBreakdownDto> result = new ArrayList<>();
        for (Map.Entry<String, List<Transaction>> entry : grouped.entrySet()) {
            String category = entry.getKey();
            List<Transaction> list = entry.getValue();

            BigDecimal categoryTotal = list.stream()
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            double pct = 0.0;
            if (totalAmount.compareTo(BigDecimal.ZERO) > 0) {
                pct = categoryTotal.divide(totalAmount, 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100))
                        .doubleValue();
            }

            result.add(new CategoryBreakdownDto(
                    category,
                    categoryTotal,
                    (long) list.size(),
                    Math.round(pct * 10.0) / 10.0
            ));
        }

        // Sort descending by amount
        result.sort((a, b) -> b.getAmount().compareTo(a.getAmount()));
        return result;
    }

    @Override
    public List<MonthlyTrendDto> getMonthlyTrends(String endMonthKey, Integer monthsCount) {
        User currentUser = authService.getCurrentUser();
        Long userId = currentUser.getId();

        int count = (monthsCount != null && monthsCount > 0) ? Math.min(monthsCount, 24) : 6;
        String key = (endMonthKey != null && !endMonthKey.trim().isEmpty()) ? endMonthKey.trim() : YearMonth.now().toString();

        YearMonth endYm = parseYearMonth(key);
        List<YearMonth> months = new ArrayList<>();
        for (int i = count - 1; i >= 0; i--) {
            months.add(endYm.minusMonths(i));
        }

        DateTimeFormatter labelFormatter = DateTimeFormatter.ofPattern("MMM", Locale.ENGLISH);

        List<MonthlyTrendDto> result = new ArrayList<>();
        for (YearMonth ym : months) {
            LocalDate start = ym.atDay(1);
            LocalDate end = ym.atEndOfMonth();

            BigDecimal income = transactionRepository.sumAmountByTypeAndDateBetween(userId, "income", start, end);
            BigDecimal expenses = transactionRepository.sumAmountByTypeAndDateBetween(userId, "expense", start, end);
            BigDecimal savings = income.subtract(expenses);

            result.add(new MonthlyTrendDto(
                    ym.toString(),
                    ym.format(labelFormatter),
                    income,
                    expenses,
                    savings
            ));
        }

        return result;
    }

    private YearMonth parseYearMonth(String monthKey) {
        try {
            return YearMonth.parse(monthKey);
        } catch (DateTimeParseException | NullPointerException e) {
            throw new BadRequestException("Invalid monthKey format: '" + monthKey + "'. Expected YYYY-MM");
        }
    }

    private Double calculatePercentageChange(BigDecimal current, BigDecimal previous) {
        if (previous == null || previous.compareTo(BigDecimal.ZERO) == 0) {
            return current.compareTo(BigDecimal.ZERO) == 0 ? 0.0 : null;
        }

        BigDecimal diff = current.subtract(previous);
        BigDecimal pct = diff.divide(previous.abs(), 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100));
        return Math.round(pct.doubleValue() * 10.0) / 10.0;
    }
}
