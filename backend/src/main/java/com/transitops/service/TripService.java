package com.transitops.service;

import com.transitops.dto.trip.TripCompleteRequest;
import com.transitops.dto.trip.TripRequest;
import com.transitops.dto.trip.TripResponse;

import java.util.List;

public interface TripService {
    List<TripResponse> findAll();

    TripResponse createDraft(TripRequest request);

    TripResponse dispatch(Long id);

    TripResponse complete(Long id, TripCompleteRequest request);

    TripResponse cancel(Long id);
}
