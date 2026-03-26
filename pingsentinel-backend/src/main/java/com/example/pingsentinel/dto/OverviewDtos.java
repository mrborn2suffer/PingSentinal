package com.example.pingsentinel.dto;

import java.time.Instant;
import java.util.List;

public class OverviewDtos {
    public record OverviewResponse(
            int totalMonitors,
            int activeMonitors,
            int downMonitors,
            double overallUptime24h,
            int avgLatency24hMs,
            List<LatencyPoint> latencySeries24h
    ) {}

    public record LatencyPoint(Instant t, Integer upLatencyMs, Integer downLatencyMs) {}
}

