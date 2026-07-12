package com.transitops.controller;

import com.transitops.dto.trip.TripCompleteRequest;
import com.transitops.dto.trip.TripRequest;
import com.transitops.dto.trip.TripResponse;
import com.transitops.response.ApiResponse;
import com.transitops.service.TripService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
@RequiredArgsConstructor
public class TripController {
    private final TripService tripService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<TripResponse>>> all() {
        return ResponseEntity.ok(ApiResponse.ok("Trips loaded", tripService.findAll()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TripResponse>> createDraft(@Valid @RequestBody TripRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Trip draft created", tripService.createDraft(request)));
    }

    @PostMapping("/{id}/dispatch")
    public ResponseEntity<ApiResponse<TripResponse>> dispatch(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Trip dispatched", tripService.dispatch(id)));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<TripResponse>> complete(@PathVariable Long id, @Valid @RequestBody TripCompleteRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Trip completed", tripService.complete(id, request)));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<TripResponse>> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Trip cancelled", tripService.cancel(id)));
    }
}
