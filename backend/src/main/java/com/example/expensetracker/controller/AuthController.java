package com.example.expensetracker.controller;

import com.example.expensetracker.dto.AuthResponseDto;
import com.example.expensetracker.dto.LoginRequestDto;
import com.example.expensetracker.dto.RegisterRequestDto;
import com.example.expensetracker.entity.User;
import com.example.expensetracker.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponseDto> register(@Valid @RequestBody RegisterRequestDto requestDto) {
        AuthResponseDto response = authService.register(requestDto);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(@Valid @RequestBody LoginRequestDto requestDto) {
        AuthResponseDto response = authService.login(requestDto);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponseDto> getCurrentUser() {
        User user = authService.getCurrentUser();
        AuthResponseDto response = new AuthResponseDto(null, user.getId(), user.getEmail(), user.getFullName());
        return ResponseEntity.ok(response);
    }
}
