package com.transitops.repository;

import com.transitops.entity.VehicleDocument;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VehicleDocumentRepository extends JpaRepository<VehicleDocument, Long> {
}
