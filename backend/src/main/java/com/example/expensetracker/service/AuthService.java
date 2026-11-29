package com.example.expensetracker.service;

import com.example.expensetracker.dto.AuthResponseDto;
import com.example.expensetracker.dto.LoginRequestDto;
import com.example.expensetracker.dto.RegisterRequestDto;
import com.example.expensetracker.entity.User;

public interface AuthService {

    AuthResponseDto register(RegisterRequestDto dto);

    AuthResponseDto login(LoginRequestDto dto);

    User getCurrentUser();
}
