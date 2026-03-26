package com.example.pingsentinel.controller;

import com.example.pingsentinel.dto.OverviewDtos;
import com.example.pingsentinel.model.MonitorStatus;
import com.example.pingsentinel.repository.MonitorRepository;
import com.example.pingsentinel.repository.PingLogRepository;
import com.example.pingsentinel.service.CurrentUserService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/overview")
public class OverviewController {
    private final CurrentUserService currentUserService;
    private final MonitorRepository monitorRepository;
    private final PingLogRepository pingLogRepository;

    public OverviewController(CurrentUserService currentUserService, MonitorRepository monitorRepository, PingLogRepository pingLogRepository) {
        this.currentUserService = currentUserService;
        this.monitorRepository = monitorRepository;
        this.pingLogRepository = pingLogRepository;
    }

    @GetMapping
    public OverviewDtos.OverviewResponse overview() {
        var user = currentUserService.requireCurrentUser();
        var monitors = monitorRepository.findByUserOrderByCreatedAtDesc(user);

        int total = monitors.size();
        int active = (int) monitors.stream().filter(m -> m.getStatus() != MonitorStatus.PAUSED).count();
        int down = (int) monitors.stream().filter(m -> m.getStatus() == MonitorStatus.DOWN).count();

        Instant now = Instant.now();
        Instant from = now.minus(24, ChronoUnit.HOURS);

        long okCount = 0;
        long totalCount = 0;
        long latencySum = 0;
        long latencyCount = 0;

        // Build a light "all monitors" series: 24 points, hourly buckets; use avg latency of OK checks.
        List<List<Integer>> bucketLatencies = new ArrayList<>();
        List<List<Integer>> bucketDownLatencies = new ArrayList<>();
        for (int i = 0; i < 24; i++) {
            bucketLatencies.add(new ArrayList<>());
            bucketDownLatencies.add(new ArrayList<>());
        }

        for (var m : monitors) {
            var logs = pingLogRepository.findSince(m, from);
            for (var p : logs) {
                totalCount++;
                if (p.isOk()) okCount++;
                if (p.getResponseTimeMs() != null) {
                    latencySum += p.getResponseTimeMs();
                    latencyCount++;
                }
                int idx = (int) Math.min(23, Math.max(0, ChronoUnit.HOURS.between(from, p.getCheckedAt())));
                if (p.getResponseTimeMs() != null) {
                    if (p.isOk()) bucketLatencies.get(idx).add(p.getResponseTimeMs());
                    else bucketDownLatencies.get(idx).add(p.getResponseTimeMs());
                }
            }
        }

        double uptime = totalCount == 0 ? 1.0 : (okCount * 1.0 / totalCount);
        int avgLatency = latencyCount == 0 ? 0 : (int) Math.round(latencySum * 1.0 / latencyCount);

        List<OverviewDtos.LatencyPoint> series = new ArrayList<>();
        for (int i = 0; i < 24; i++) {
            Instant t = from.plus(i, ChronoUnit.HOURS);
            Integer upAvg = avg(bucketLatencies.get(i));
            Integer downAvg = avg(bucketDownLatencies.get(i));
            series.add(new OverviewDtos.LatencyPoint(t, upAvg, downAvg));
        }

        return new OverviewDtos.OverviewResponse(
                total,
                active,
                down,
                uptime,
                avgLatency,
                series
        );
    }

    private static Integer avg(List<Integer> xs) {
        if (xs == null || xs.isEmpty()) return null;
        long s = 0;
        for (int x : xs) s += x;
        return (int) Math.round(s * 1.0 / xs.size());
    }
}

