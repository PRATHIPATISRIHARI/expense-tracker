package com.example.expensetracker.repository;

import com.example.expensetracker.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {

    List<Budget> findByUserIdAndMonthKey(Long userId, String monthKey);

    Optional<Budget> findByUserIdAndCategoryAndMonthKey(Long userId, String category, String monthKey);

    List<Budget> findByMonthKey(String monthKey);

    Optional<Budget> findByCategoryAndMonthKey(String category, String monthKey);

    void deleteByCategoryAndMonthKey(String category, String monthKey);
}
