package com.transitops.repository;

import com.transitops.entity.TripHistory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TripHistoryRepository extends JpaRepository<TripHistory, Long> {
}
