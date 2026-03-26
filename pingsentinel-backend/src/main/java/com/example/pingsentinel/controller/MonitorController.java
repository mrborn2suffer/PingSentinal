package com.example.pingsentinel.controller;

import com.example.pingsentinel.dto.MonitorDtos;
import com.example.pingsentinel.model.Monitor;
import com.example.pingsentinel.model.MonitorStatus;
import com.example.pingsentinel.repository.MonitorRepository;
import com.example.pingsentinel.repository.PingLogRepository;
import com.example.pingsentinel.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/monitors")
public class MonitorController {
    private final CurrentUserService currentUserService;
    private final MonitorRepository monitorRepository;
    private final PingLogRepository pingLogRepository;

    public MonitorController(CurrentUserService currentUserService, MonitorRepository monitorRepository, PingLogRepository pingLogRepository) {
        this.currentUserService = currentUserService;
        this.monitorRepository = monitorRepository;
        this.pingLogRepository = pingLogRepository;
    }

    @GetMapping
    public List<MonitorDtos.MonitorRow> list() {
        var user = currentUserService.requireCurrentUser();
        return monitorRepository.findByUserOrderByCreatedAtDesc(user).stream()
                .map(MonitorController::toRow)
                .toList();
    }

    @PostMapping
    public MonitorDtos.MonitorRow create(@Valid @RequestBody MonitorDtos.CreateMonitorRequest req) {
        var user = currentUserService.requireCurrentUser();
        Instant now = Instant.now();

        Monitor m = new Monitor();
        m.setUser(user);
        m.setName(req.name());
        m.setUrl(req.url());
        m.setCheckIntervalMinutes(req.checkIntervalMinutes());
        m.setStatus(MonitorStatus.UP);
        m.setCreatedAt(now);
        m.setLastStatusChangeAt(now);
        m.setNextCheckAt(now);

        return toRow(monitorRepository.save(m));
    }

    @PatchMapping("/{id}")
    public MonitorDtos.MonitorRow update(@PathVariable Long id, @Valid @RequestBody MonitorDtos.UpdateMonitorRequest req) {
        var user = currentUserService.requireCurrentUser();
        Monitor m = monitorRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new IllegalArgumentException("Monitor not found"));

        if (req.name() != null && !req.name().isBlank()) m.setName(req.name());
        if (req.url() != null && !req.url().isBlank()) m.setUrl(req.url());
        if (req.checkIntervalMinutes() != null) m.setCheckIntervalMinutes(req.checkIntervalMinutes());
        if (req.status() != null) m.setStatus(req.status());

        return toRow(monitorRepository.save(m));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        var user = currentUserService.requireCurrentUser();
        Monitor m = monitorRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new IllegalArgumentException("Monitor not found"));
        monitorRepository.delete(m);
    }

    record LogPoint(Instant t, Integer status, Integer latencyMs, boolean ok) {}

    @GetMapping("/{id}/logs")
    public List<LogPoint> logs(@PathVariable Long id, @RequestParam(defaultValue = "144") int limit) {
        var user = currentUserService.requireCurrentUser();
        Monitor m = monitorRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new IllegalArgumentException("Monitor not found"));
        int safeLimit = Math.max(1, Math.min(2000, limit));
        return pingLogRepository.findLatest(m, PageRequest.of(0, safeLimit)).stream()
                .sorted((a, b) -> a.getCheckedAt().compareTo(b.getCheckedAt()))
                .map(p -> new LogPoint(p.getCheckedAt(), p.getHttpStatusCode(), p.getResponseTimeMs(), p.isOk()))
                .toList();
    }

    private static MonitorDtos.MonitorRow toRow(Monitor m) {
        return new MonitorDtos.MonitorRow(
                m.getId(),
                m.getName(),
                m.getUrl(),
                m.getStatus(),
                m.getLastCheckedAt(),
                m.getLastHttpStatus(),
                m.getLastLatencyMs(),
                m.getCheckIntervalMinutes()
        );
    }
}

