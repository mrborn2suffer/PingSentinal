package com.example.pingsentinel.dto;

import com.example.pingsentinel.model.MonitorStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public class MonitorDtos {
    public record CreateMonitorRequest(
            @NotBlank String name,
            @NotBlank String url,
            @NotNull @Min(1) @Max(1440) Integer checkIntervalMinutes
    ) {}

    public record UpdateMonitorRequest(
            String name,
            String url,
            @Min(1) @Max(1440) Integer checkIntervalMinutes,
            MonitorStatus status
    ) {}

    public record MonitorRow(
            Long id,
            String name,
            String url,
            MonitorStatus status,
            Instant lastCheckedAt,
            Integer lastHttpStatus,
            Integer lastLatencyMs,
            Integer checkIntervalMinutes
    ) {}
}

