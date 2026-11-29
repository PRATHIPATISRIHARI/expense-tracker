package com.example.expensetracker.repository;

import com.example.expensetracker.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findAllByOrderByDateDescIdDesc();

    List<Transaction> findByDateBetweenOrderByDateDescIdDesc(LocalDate startDate, LocalDate endDate);

    List<Transaction> findByTypeOrderByDateDescIdDesc(String type);

    List<Transaction> findByCategoryOrderByDateDescIdDesc(String category);

    @Query("SELECT t FROM Transaction t WHERE " +
           "t.user.id = :userId AND " +
           "(cast(:type as string) IS NULL OR LOWER(t.type) = LOWER(cast(:type as string))) AND " +
           "(cast(:category as string) IS NULL OR LOWER(t.category) = LOWER(cast(:category as string))) AND " +
           "(cast(:startDate as date) IS NULL OR t.date >= :startDate) AND " +
           "(cast(:endDate as date) IS NULL OR t.date <= :endDate) AND " +
           "(cast(:search as string) IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', cast(:search as string), '%')) OR LOWER(COALESCE(t.description, '')) LIKE LOWER(CONCAT('%', cast(:search as string), '%'))) " +
           "ORDER BY t.date DESC, t.id DESC")
    List<Transaction> searchTransactions(
            @Param("userId") Long userId,
            @Param("type") String type,
            @Param("category") String category,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("search") String search
    );

    @Query("SELECT COALESCE(SUM(CASE WHEN LOWER(t.type) = 'income' THEN t.amount ELSE -t.amount END), 0) FROM Transaction t WHERE t.user.id = :userId")
    BigDecimal calculateTotalNetBalance(@Param("userId") Long userId);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.user.id = :userId AND LOWER(t.type) = :type AND t.date BETWEEN :startDate AND :endDate")
    BigDecimal sumAmountByTypeAndDateBetween(
            @Param("userId") Long userId,
            @Param("type") String type,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.user.id = :userId AND t.date BETWEEN :startDate AND :endDate")
    Long countByDateBetween(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    List<Transaction> findByUserIdAndDateBetweenOrderByDateDescIdDesc(Long userId, LocalDate startDate, LocalDate endDate);
}
