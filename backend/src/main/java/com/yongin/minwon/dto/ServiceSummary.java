package com.yongin.minwon.dto;

// 민원 목록의 한 줄: 화면의 검색 목록에 쓴다
public record ServiceSummary(
        String code,          // 안내를 조회할 때 쓰는 코드 (basic-living 등)
        String displayName    // 화면에 보일 이름
) {}
