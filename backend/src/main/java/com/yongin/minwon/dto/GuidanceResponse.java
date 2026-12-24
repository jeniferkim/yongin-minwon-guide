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

        // 두 경우로 나눈 안내 (12/6 추가)
        LocalDate legalDue,                // 법정 처리기간이 끝나는 날. 연장되지 않은 건은 모두 이 안에 끝났다
        LocalDate expectedExtendedMedian,  // 처리 기간이 연장된 건의 중앙값
        LocalDate expectedExtendedTo,      // 처리 기간이 연장된 건의 75% 지점
        BigDecimal extendedRate,           // 연장된 건의 비율 (%)

        // 믿을 만한지 판단할 재료
        int sampleSize,
        BigDecimal onTimeRate,
        boolean recentSlower,
        LocalDate asOfDate,

        // 안내 문구
        int legalDays,
        String processSteps,
        String contact,

        // 기다리는 사람이 궁금한 것 (7일차(8)): payment / schedule / completion / support
        // 화면은 이 값으로 문구의 틀을 고르고, 민원별로 확인된 문구가 있으면 그것으로 덮어쓴다
        String waitType
) {}