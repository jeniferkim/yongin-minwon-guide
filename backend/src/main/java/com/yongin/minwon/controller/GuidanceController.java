package com.yongin.minwon.controller;

import com.yongin.minwon.dto.GuidanceResponse;
import com.yongin.minwon.service.GuidanceService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.ZoneId;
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

    // GET /api/guidance?service=basic-living
    @GetMapping("/guidance")
    public ResponseEntity<?> guidance(@RequestParam String service) { // 응답 내용과 상태 코드를 함께 정할 수 있는 상자
        Optional<GuidanceResponse> result = guidanceService.find(service, LocalDate.now(SEOUL));

        if (result.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "안내 정보가 없는 민원입니다: " + service));
        }
        return ResponseEntity.ok(result.get());
    }
}