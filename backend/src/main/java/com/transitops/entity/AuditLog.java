package com.transitops.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "audit_logs", indexes = @Index(name = "idx_audit_entity", columnList = "entity_name,entity_id"))
public class AuditLog extends BaseAuditable {
    @Column(name = "entity_name", nullable = false, length = 120)
    private String entityName;

    @Column(name = "entity_id", nullable = false)
    private Long entityId;

    @Column(nullable = false, length = 80)
    private String action;

    @Column(name = "actor_email", nullable = false, length = 160)
    private String actorEmail;

    @Lob
    @Column(name = "change_payload")
    private String changePayload;
}
