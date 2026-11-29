package com.example.expensetracker.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "budgets", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "category", "monthKey"})
})
public class Budget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotBlank(message = "Category is required (use 'OVERALL' for entire monthly budget)")
    @Column(nullable = false, length = 60)
    private String category; // e.g. "OVERALL", "Housing", "Groceries", etc.

    @NotNull(message = "Monthly limit is required")
    @DecimalMin(value = "0.00", message = "Budget limit must be non-negative")
    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal monthlyLimit;

    @NotBlank(message = "Month key is required in format YYYY-MM")
    @Column(nullable = false, length = 7)
    private String monthKey; // e.g. "2026-11"

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public Budget() {
    }

    public Budget(String category, BigDecimal monthlyLimit, String monthKey, User user) {
        this.category = category;
        this.monthlyLimit = monthlyLimit;
        this.monthKey = monthKey;
        this.user = user;
    }

    public Budget(String category, BigDecimal monthlyLimit, String monthKey) {
        this(category, monthlyLimit, monthKey, null);
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public BigDecimal getMonthlyLimit() {
        return monthlyLimit;
    }

    public void setMonthlyLimit(BigDecimal monthlyLimit) {
        this.monthlyLimit = monthlyLimit;
    }

    public String getMonthKey() {
        return monthKey;
    }

    public void setMonthKey(String monthKey) {
        this.monthKey = monthKey;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
