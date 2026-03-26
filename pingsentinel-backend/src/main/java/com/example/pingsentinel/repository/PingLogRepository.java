package com.example.pingsentinel.repository;

import com.example.pingsentinel.model.Monitor;
import com.example.pingsentinel.model.PingLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface PingLogRepository extends JpaRepository<PingLog, Long> {
    @Query("""
            select p from PingLog p
            where p.monitor = :monitor
              and p.checkedAt >= :from
            order by p.checkedAt asc
            """)
    List<PingLog> findSince(@Param("monitor") Monitor monitor, @Param("from") Instant from);

    @Query("""
            select p from PingLog p
            where p.monitor = :monitor
            order by p.checkedAt desc
            """)
    List<PingLog> findLatest(@Param("monitor") Monitor monitor, Pageable pageable);
}

