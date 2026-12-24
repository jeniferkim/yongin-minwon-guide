package com.yongin.minwon.service;

import com.yongin.minwon.domain.ServiceGuide;
import com.yongin.minwon.domain.ServiceStats;
import com.yongin.minwon.dto.GuidanceResponse;
import com.yongin.minwon.dto.ServiceSummary;
import com.yongin.minwon.repository.ServiceGuideRepository;
import com.yongin.minwon.repository.ServiceStatsRepository;
import org.springframework.stereotype.Service;

import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;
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

    // 안내할 수 있는 민원 목록 (service_guide에 있는 민원). 화면 이름 가나다순.
    public List<ServiceSummary> list() {
        return guideRepository.findAll().stream()
                .map(g -> new ServiceSummary(g.getCode(), g.getDisplayName()))
                .sorted(Comparator.comparing(ServiceSummary::displayName))
                .toList();
    }

    private GuidanceResponse toResponse(ServiceGuide guide, ServiceStats stats, LocalDate receivedDate) {
        // 범위를 넓게 잡는다: 빠른 쪽은 내림, 늦은 쪽은 올림
        int minDays = stats.getBdP25().setScale(0, RoundingMode.FLOOR).intValue();
        int medianDays = stats.getBdMedian().setScale(0, RoundingMode.CEILING).intValue();   // 추가
        int maxDays = stats.getBdP75().setScale(0, RoundingMode.CEILING).intValue();
        // TODO F (7일차(5)): extension_ok = 'N'인 민원(도로점용 등)은 아래 두 값이 null이다. 지금은 null에 .setScale()을 불러서
        //   NullPointerException → 500 오류가 난다 (확인: curl "http://localhost:8080/api/guidance?service=road-occupancy").
        //   할 일: 연장 값이 null이면 연장 날짜 두 개(expectedExtendedMedian, expectedExtendedTo)도 null로 넘긴다.
        //   힌트 1: int는 null을 담을 수 없다. LocalDate 변수 두 개를 먼저 null로 만들고, if (stats.getBdMedianExtended() != null) 안에서 계산한다.
        //   힌트 2: 아래 new GuidanceResponse(...)에서 calculator.addBusinessDays(receivedDate, extendedMedianDays) 자리를 그 변수로 바꾼다.
        //   extendedRate는 BigDecimal이라 null을 그대로 넘겨도 된다 (고칠 필요 없음).
        LocalDate expectedExtendedMedian = null;
        LocalDate expectedExtendedTo = null;
        if (stats.getBdMedianExtended() != null) {
            int extendedMedianDays = stats.getBdMedianExtended().setScale(0, RoundingMode.CEILING).intValue();
            int extendedMaxDays = stats.getBdP75Extended().setScale(0, RoundingMode.CEILING).intValue();
            expectedExtendedMedian = calculator.addBusinessDays(receivedDate, extendedMedianDays);
            expectedExtendedTo = calculator.addBusinessDays(receivedDate, extendedMaxDays);
        }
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
                expectedExtendedMedian,
                expectedExtendedTo,
                stats.getExtendedRate(),
                stats.getNSamples(),
                stats.getOnTimeRate(),
                stats.getRecentSlower(),
                stats.getAsOfDate(),
                guide.getLegalDays(),
                guide.getProcessSteps(),
                guide.getContact(),
                guide.getWaitType()
        );
    }
}