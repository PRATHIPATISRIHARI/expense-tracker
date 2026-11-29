package com.example.expensetracker.config;

import com.example.expensetracker.entity.Budget;
import com.example.expensetracker.entity.Transaction;
import com.example.expensetracker.entity.User;
import com.example.expensetracker.repository.BudgetRepository;
import com.example.expensetracker.repository.TransactionRepository;
import com.example.expensetracker.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Configuration
public class DataLoader {

    @Bean
    public CommandLineRunner initData(
            TransactionRepository transactionRepository,
            BudgetRepository budgetRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            User demoUser = userRepository.findByEmailIgnoreCase("demo@spendwise.local")
                    .map(existing -> {
                        existing.setPasswordHash(passwordEncoder.encode("demo123"));
                        return userRepository.save(existing);
                    })
                    .orElseGet(() -> userRepository.save(new User(
                            "demo@spendwise.local",
                            passwordEncoder.encode("demo123"),
                            "SpendWise Demo User"
                    )));

            if (transactionRepository.count() == 0) {
                List<Transaction> seedTransactions = List.of(
                        new Transaction("Northstar Systems Payroll", new BigDecimal("125000.00"), "income", "Salary", LocalDate.parse("2026-11-01"), "Monthly salary deposit", demoUser),
                        new Transaction("Alderwood Apartment Rent", new BigDecimal("25000.00"), "expense", "Housing", LocalDate.parse("2026-11-02"), "November apartment rent", demoUser),
                        new Transaction("Nature Basket Groceries", new BigDecimal("3850.00"), "expense", "Groceries", LocalDate.parse("2026-11-04"), "Weekly groceries", demoUser),
                        new Transaction("Electricity & Gas Utility Bill", new BigDecimal("2850.00"), "expense", "Utilities", LocalDate.parse("2026-11-06"), "Power and gas", demoUser),
                        new Transaction("Kestrel Advisory Project", new BigDecimal("35000.00"), "income", "Freelance", LocalDate.parse("2026-11-08"), "UI/UX consultation milestone", demoUser),
                        new Transaction("Metro Smart Card Recharge", new BigDecimal("1500.00"), "expense", "Transport", LocalDate.parse("2026-11-10"), "Metro card recharge", demoUser),
                        new Transaction("Barbeque Nation Dinner", new BigDecimal("2450.00"), "expense", "Dining", LocalDate.parse("2026-11-12"), "Team dinner", demoUser),
                        new Transaction("Supermarket Grocery Run", new BigDecimal("4200.00"), "expense", "Groceries", LocalDate.parse("2026-11-14"), "Household groceries", demoUser),
                        new Transaction("Airtel Broadband & Mobile", new BigDecimal("1899.00"), "expense", "Utilities", LocalDate.parse("2026-11-15"), "Fiber internet", demoUser),
                        new Transaction("Software & Cloud Subscriptions", new BigDecimal("1499.00"), "expense", "Subscriptions", LocalDate.parse("2026-11-17"), "Software licenses", demoUser),
                        new Transaction("Apollo Health Checkup & Medicine", new BigDecimal("2200.00"), "expense", "Healthcare", LocalDate.parse("2026-11-19"), "Health checkup", demoUser),
                        new Transaction("Myntra Apparel & Studio Lamp", new BigDecimal("5490.00"), "expense", "Shopping", LocalDate.parse("2026-11-21"), "Shopping & lamp", demoUser),
                        new Transaction("Mutual Fund Dividend Distribution", new BigDecimal("6500.00"), "income", "Investments", LocalDate.parse("2026-11-23"), "Quarterly dividend yield", demoUser),
                        new Transaction("Weekend Cafe & Brunch", new BigDecimal("1450.00"), "expense", "Dining", LocalDate.parse("2026-11-24"), "Coffee and snacks", demoUser),
                        new Transaction("Fresh Vegetables & Milk", new BigDecimal("2150.00"), "expense", "Groceries", LocalDate.parse("2026-11-26"), "Fresh dairy", demoUser),
                        new Transaction("Fuel & Highway Fastag Tolls", new BigDecimal("3200.00"), "expense", "Transport", LocalDate.parse("2026-11-27"), "Petrol refill", demoUser),
                        new Transaction("Annual Professional Membership", new BigDecimal("2800.00"), "expense", "Subscriptions", LocalDate.parse("2026-11-28"), "Association renewal", demoUser),

                        // October 2026
                        new Transaction("Northstar Systems Payroll", new BigDecimal("125000.00"), "income", "Salary", LocalDate.parse("2026-10-01"), "Monthly salary deposit", demoUser),
                        new Transaction("Alderwood Apartment Rent", new BigDecimal("25000.00"), "expense", "Housing", LocalDate.parse("2026-10-02"), "October apartment rent", demoUser),
                        new Transaction("Monthly Supermarket Groceries", new BigDecimal("12400.00"), "expense", "Groceries", LocalDate.parse("2026-10-06"), "Monthly groceries", demoUser),
                        new Transaction("Utility Bills", new BigDecimal("4600.00"), "expense", "Utilities", LocalDate.parse("2026-10-11"), "Power and gas", demoUser),
                        new Transaction("Kestrel Advisory Project", new BigDecimal("28000.00"), "income", "Freelance", LocalDate.parse("2026-10-15"), "Consultation fee", demoUser),
                        new Transaction("Family Dining & Outing", new BigDecimal("5200.00"), "expense", "Dining", LocalDate.parse("2026-10-18"), "Weekend dining", demoUser),
                        new Transaction("Commuter Fuel & Travel", new BigDecimal("4800.00"), "expense", "Transport", LocalDate.parse("2026-10-22"), "Travel expenses", demoUser),
                        new Transaction("Festival Shopping & Gifts", new BigDecimal("8900.00"), "expense", "Shopping", LocalDate.parse("2026-10-26"), "Festive gifts", demoUser),
                        new Transaction("Pharmacy & Health Tests", new BigDecimal("2600.00"), "expense", "Healthcare", LocalDate.parse("2026-10-28"), "Diagnostic tests", demoUser)
                );

                transactionRepository.saveAll(seedTransactions);
            }

            if (budgetRepository.count() == 0) {
                List<Budget> seedBudgets = List.of(
                        new Budget("OVERALL", new BigDecimal("85000.00"), "2026-11", demoUser),
                        new Budget("Housing", new BigDecimal("25000.00"), "2026-11", demoUser),
                        new Budget("Groceries", new BigDecimal("15000.00"), "2026-11", demoUser),
                        new Budget("Dining", new BigDecimal("8000.00"), "2026-11", demoUser),
                        new Budget("Transport", new BigDecimal("6000.00"), "2026-11", demoUser),
                        new Budget("Utilities", new BigDecimal("5000.00"), "2026-11", demoUser),
                        new Budget("Healthcare", new BigDecimal("4000.00"), "2026-11", demoUser),
                        new Budget("Shopping", new BigDecimal("10000.00"), "2026-11", demoUser),
                        new Budget("Subscriptions", new BigDecimal("3000.00"), "2026-11", demoUser)
                );

                budgetRepository.saveAll(seedBudgets);
            }
        };
    }
}
