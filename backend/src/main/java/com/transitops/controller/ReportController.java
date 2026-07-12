package com.transitops.controller;

import com.transitops.dto.report.ReportSummary;
import com.transitops.response.ApiResponse;
import com.transitops.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {
    private final ReportService reportService;

    @GetMapping
    public ResponseEntity<ApiResponse<ReportSummary>> summary() {
        return ResponseEntity.ok(ApiResponse.ok("Report summary loaded", reportService.summary()));
    }

    @GetMapping("/vehicle-utilization.csv")
    public ResponseEntity<String> vehicleUtilizationCsv() {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=vehicle-utilization.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(reportService.vehicleUtilizationCsv());
    }
}
