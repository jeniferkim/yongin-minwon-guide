package com.yongin.minwon.controller;

import com.yongin.minwon.dto.GuidanceResponse;
import com.yongin.minwon.dto.ServiceSummary;
import com.yongin.minwon.service.GuidanceService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController            // 이 클래스의 메서드는 JSON을 돌려준다
@RequestMapping("/api")    // 주소 앞부분
public class GuidanceController {

    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");

    private final GuidanceService guidanceService;

    public GuidanceController(GuidanceService guidanceService) {
        this.guidanceService = guidanceService;
    }

    // GET /api/services → 안내할 수 있는 민원 목록 (화면의 검색 목록)
    @GetMapping("/services")
    public List<ServiceSummary> services() {
        return guidanceService.list();
    }

    // GET /api/guidance?service=basic-living&receivedDate=2026-11-02
    @GetMapping("/guidance")
    public ResponseEntity<?> guidance(@RequestParam String service,
                                      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate receivedDate) { // 응답 내용과 상태 코드를 함께 정할 수 있는 상자
        // 접수일을 안 보내면 오늘 신청한다고 보고 계산한다
        LocalDate baseDate = (receivedDate != null) ? receivedDate : LocalDate.now(SEOUL);
        Optional<GuidanceResponse> result = guidanceService.find(service, baseDate);

        if (result.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "안내 정보가 없는 민원입니다: " + service));
        }
        return ResponseEntity.ok(result.get());
    }
}