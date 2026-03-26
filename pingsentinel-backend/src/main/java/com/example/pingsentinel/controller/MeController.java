package com.example.pingsentinel.controller;

import com.example.pingsentinel.service.CurrentUserService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me")
public class MeController {
    private final CurrentUserService currentUserService;

    public MeController(CurrentUserService currentUserService) {
        this.currentUserService = currentUserService;
    }

    record MeResponse(Long id, String email) {}

    @GetMapping
    public MeResponse me() {
        var u = currentUserService.requireCurrentUser();
        return new MeResponse(u.getId(), u.getEmail());
    }
}

