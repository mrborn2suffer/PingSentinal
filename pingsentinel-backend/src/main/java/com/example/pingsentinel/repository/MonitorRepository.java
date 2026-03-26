package com.example.pingsentinel.repository;

import com.example.pingsentinel.model.AppUser;
import com.example.pingsentinel.model.Monitor;
import com.example.pingsentinel.model.MonitorStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface MonitorRepository extends JpaRepository<Monitor, Long> {
    List<Monitor> findByUserOrderByCreatedAtDesc(AppUser user);

    Optional<Monitor> findByIdAndUser(Long id, AppUser user);

    @Query("""
            select m from Monitor m
            where m.status <> :paused
              and m.nextCheckAt <= :now
            order by m.nextCheckAt asc
            """)
    List<Monitor> findDue(@Param("now") Instant now, @Param("paused") MonitorStatus paused);
}

