package com.yongin.minwon.controller;

import com.yongin.minwon.dto.GuidanceResponse;
import com.yongin.minwon.service.GuidanceService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(GuidanceController.class)   // Controller만 띄운다 (DB, Service는 띄우지 않음)
class GuidanceControllerTest {

    @Autowired
    private MockMvc mockMvc;   // 서버를 실제로 켜지 않고 요청을 보내 보는 도구

    @MockitoBean
    private GuidanceService guidanceService;   // 진짜 Service 대신 가짜를 넣는다

    @Test
    void 있는_코드면_200과_안내를_돌려준다() throws Exception {
        GuidanceResponse response = new GuidanceResponse(
                "basic-living", "기초생활보장 신청",
                27, 53, new BigDecimal("41.0"),
                LocalDate.of(2027, 1, 13), LocalDate.of(2027, 2, 22),
                1142, new BigDecimal("100.0"), false, LocalDate.of(2026, 8, 20),
                30, "접수 → 처리", "행정복지센터");
        when(guidanceService.find(eq("basic-living"), any())).thenReturn(Optional.of(response));

        mockMvc.perform(get("/api/guidance").param("service", "basic-living"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("basic-living"))
                .andExpect(jsonPath("$.typicalMinDays").value(27))
                .andExpect(jsonPath("$.expectedFrom").value("2027-01-13"));
    }

    @Test
    void 없는_코드면_404와_메시지를_돌려준다() throws Exception {
        when(guidanceService.find(eq("nope"), any())).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/guidance").param("service", "nope"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void service_파라미터가_없으면_400() throws Exception {
        mockMvc.perform(get("/api/guidance"))
                .andExpect(status().isBadRequest());
    }
}