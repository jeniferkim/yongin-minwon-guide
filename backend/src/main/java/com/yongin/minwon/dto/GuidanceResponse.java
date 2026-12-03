package com.yongin.minwon.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record GuidanceResponse(
        // 무슨 민원인지
        String code,
        String displayName,

        // 보통 걸리는 기간 (근무일)
        int typicalMinDays,      // p25 내림
        int typicalMaxDays,      // p75 올림
        BigDecimal medianDays,

        // 접수일(기준일)과 보통 끝나는 날짜
        LocalDate receivedDate,      // 계산 기준으로 쓴 접수일
        LocalDate expectedFrom,      // p25
        LocalDate expectedMedian,    // 중앙값 (새로 추가)
        LocalDate expectedTo,        // p75

        // 믿을 만한지 판단할 재료
        int sampleSize,
        BigDecimal onTimeRate,
        boolean recentSlower,
        LocalDate asOfDate,

        // 안내 문구
        int legalDays,
        String processSteps,
        String contact
) {}