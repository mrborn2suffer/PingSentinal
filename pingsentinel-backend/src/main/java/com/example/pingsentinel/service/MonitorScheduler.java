package com.example.pingsentinel.service;

import com.example.pingsentinel.model.Monitor;
import com.example.pingsentinel.model.MonitorStatus;
import com.example.pingsentinel.model.PingLog;
import com.example.pingsentinel.repository.MonitorRepository;
import com.example.pingsentinel.repository.PingLogRepository;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class MonitorScheduler {
    private static final Logger log = LoggerFactory.getLogger(MonitorScheduler.class);

    private final MonitorRepository monitorRepository;
    private final PingLogRepository pingLogRepository;
    private final HttpPingClient httpPingClient;
    private final AlertService alertService;

    public MonitorScheduler(
            MonitorRepository monitorRepository,
            PingLogRepository pingLogRepository,
            HttpPingClient httpPingClient,
            AlertService alertService
    ) {
        this.monitorRepository = monitorRepository;
        this.pingLogRepository = pingLogRepository;
        this.httpPingClient = httpPingClient;
        this.alertService = alertService;
    }

    @Scheduled(fixedDelayString = "PT30S")
    @Transactional
    public void tick() {
        Instant now = Instant.now();
        List<Monitor> due = monitorRepository.findDue(now, MonitorStatus.PAUSED);
        if (due.isEmpty()) {
            return;
        }
        for (Monitor m : due) {
            checkOne(m, now);
        }
        log.debug("Checked {} monitor(s)", due.size());
    }

    private void checkOne(Monitor m, Instant now) {
        MonitorStatus prev = m.getStatus();
        Integer http = null;
        Integer latency = null;
        boolean ok = false;
        String reason = "Unknown";

        try {
            HttpPingClient.PingResult res = httpPingClient.ping(m.getUrl());
            http = res.statusCode();
            latency = res.latencyMs();
            ok = http >= 200 && http < 400;
            reason = "HTTP " + http;
        } catch (Exception e) {
            ok = false;
            reason = e.getClass().getSimpleName();
        }

        PingLog pl = new PingLog();
        pl.setMonitor(m);
        pl.setCheckedAt(now);
        pl.setHttpStatusCode(http);
        pl.setResponseTimeMs(latency);
        pl.setOk(ok);
        pingLogRepository.save(pl);

        m.setLastCheckedAt(now);
        m.setLastHttpStatus(http);
        m.setLastLatencyMs(latency);
        m.setNextCheckAt(now.plus(m.getCheckIntervalMinutes(), ChronoUnit.MINUTES));

        MonitorStatus next = ok ? MonitorStatus.UP : MonitorStatus.DOWN;
        if (prev != next) {
            m.setStatus(next);
            m.setLastStatusChangeAt(now);
            if (prev == MonitorStatus.UP && next == MonitorStatus.DOWN) {
                alertService.sendDownAlert(m.getUser().getEmail(), m, reason);
            }
        }

        monitorRepository.save(m);
    }
}

