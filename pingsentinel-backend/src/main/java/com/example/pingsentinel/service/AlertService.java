package com.example.pingsentinel.service;

import com.example.pingsentinel.model.Monitor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class AlertService {
    private static final Logger log = LoggerFactory.getLogger(AlertService.class);

    private final JavaMailSender mailSender;

    public AlertService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendDownAlert(String toEmail, Monitor monitor, String reason) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(toEmail);
            msg.setSubject("PingSentinel alert: DOWN - " + monitor.getName());
            msg.setText("""
                    Monitor is DOWN.

                    Name: %s
                    URL: %s
                    Reason: %s
                    """.formatted(monitor.getName(), monitor.getUrl(), reason));
            mailSender.send(msg);
        } catch (Exception e) {
            log.warn("Failed to send email alert (continuing). to={}, monitorId={}, err={}",
                    toEmail, monitor.getId(), e.toString());
        }
    }
}

