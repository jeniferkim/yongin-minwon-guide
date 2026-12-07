package com.yongin.minwon.service;

import com.yongin.minwon.domain.ServiceGuide;
import com.yongin.minwon.domain.ServiceStats;
import com.yongin.minwon.dto.GuidanceResponse;
import com.yongin.minwon.repository.ServiceGuideRepository;
import com.yongin.minwon.repository.ServiceStatsRepository;
import org.springframework.stereotype.Service;

import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Optional;

@Service
public class GuidanceService {

    private static final String ALL_DEPARTMENTS = "전체";   // service_stats에서 민원 전체를 집계한 줄

    private final ServiceGuideRepository guideRepository;
    private final ServiceStatsRepository statsRepository;
    private final BusinessDayCalculator calculator;

    public GuidanceService(ServiceGuideRepository guideRepository,
                           ServiceStatsRepository statsRepository,
                           BusinessDayCalculator calculator) {
        this.guideRepository = guideRepository;
        this.statsRepository = statsRepository;
        this.calculator = calculator;
    }

    // 코드에 해당하는 안내를 만든다. receivedDate(접수일)부터 근무일을 센다. 없으면 빈 Optional
    public Optional<GuidanceResponse> find(String code, LocalDate receivedDate) {
        Optional<ServiceGuide> guide = guideRepository.findByCode(code);
        if (guide.isEmpty()) {
            return Optional.empty();
        }

        Optional<ServiceStats> stats = statsRepository.findByServiceNameAndDepartment(
                guide.get().getServiceName(), ALL_DEPARTMENTS);
        if (stats.isEmpty()) {
            return Optional.empty();
        }

        return Optional.of(toResponse(guide.get(), stats.get(), receivedDate));
    }

    private GuidanceResponse toResponse(ServiceGuide guide, ServiceStats stats, LocalDate receivedDate) {
        // 범위를 넓게 잡는다: 빠른 쪽은 내림, 늦은 쪽은 올림
        int minDays = stats.getBdP25().setScale(0, RoundingMode.FLOOR).intValue();
        int medianDays = stats.getBdMedian().setScale(0, RoundingMode.CEILING).intValue();   // 추가
        int maxDays = stats.getBdP75().setScale(0, RoundingMode.CEILING).intValue();
        int extendedMedianDays = stats.getBdMedianExtended().setScale(0, RoundingMode.CEILING).intValue();
        int extendedMaxDays = stats.getBdP75Extended().setScale(0, RoundingMode.CEILING).intValue();
        // 법정 처리기간은 접수일을 포함해 센다 (30일 → 접수 다음 날부터 29근무일)
        int legalBusinessDays = guide.getLegalDays() - 1;

        return new GuidanceResponse(
                guide.getCode(),
                guide.getDisplayName(),
                minDays,
                maxDays,
                stats.getBdMedian(),
                receivedDate,                                         // 추가
                calculator.addBusinessDays(receivedDate, minDays),
                calculator.addBusinessDays(receivedDate, medianDays), // 추가
                calculator.addBusinessDays(receivedDate, maxDays),
                calculator.addBusinessDays(receivedDate, legalBusinessDays),
                calculator.addBusinessDays(receivedDate, extendedMedianDays),
                calculator.addBusinessDays(receivedDate, extendedMaxDays),
                stats.getExtendedRate(),
                stats.getNSamples(),
                stats.getOnTimeRate(),
                stats.getRecentSlower(),
                stats.getAsOfDate(),
                guide.getLegalDays(),
                guide.getProcessSteps(),
                guide.getContact()
        );
    }
}