package com.transitops.service;

import com.transitops.dto.report.ReportSummary;

public interface ReportService {
    ReportSummary summary();

    String vehicleUtilizationCsv();
}
