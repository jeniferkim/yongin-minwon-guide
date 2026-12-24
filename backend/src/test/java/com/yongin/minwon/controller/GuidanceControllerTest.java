package com.yongin.minwon.controller;

import com.yongin.minwon.dto.GuidanceResponse;
import com.yongin.minwon.dto.ServiceSummary;
import com.yongin.minwon.service.GuidanceService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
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
                LocalDate.of(2026, 12, 3),                                   // receivedDate
                LocalDate.of(2027, 1, 13), LocalDate.of(2027, 1, 27),        // expectedFrom, expectedMedian
                LocalDate.of(2027, 2, 22),                                   // expectedTo
                LocalDate.of(2027, 1, 15),                                   // legalDue
                LocalDate.of(2027, 2, 17), LocalDate.of(2027, 2, 25),        // expectedExtendedMedian, expectedExtendedTo
                new BigDecimal("71.8"),                                      // extendedRate
                1142, new BigDecimal("100.0"), false, LocalDate.of(2026, 8, 20),
                30, "접수 → 처리", "행정복지센터", "payment");
        when(guidanceService.find(eq("basic-living"), any())).thenReturn(Optional.of(response));

        mockMvc.perform(get("/api/guidance").param("service", "basic-living"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("basic-living"))
                .andExpect(jsonPath("$.typicalMinDays").value(27))
                .andExpect(jsonPath("$.expectedFrom").value("2027-01-13"))
                .andExpect(jsonPath("$.expectedMedian").value("2027-01-27"))
                .andExpect(jsonPath("$.legalDue").value("2027-01-15"))
                .andExpect(jsonPath("$.extendedRate").value(71.8))
                .andExpect(jsonPath("$.waitType").value("payment"));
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

    @Test
    void 접수일을_보내면_그_날짜로_계산한다() throws Exception {
        mockMvc.perform(get("/api/guidance")
                        .param("service", "basic-living")
                        .param("receivedDate", "2026-11-02"))
                .andExpect(status().isNotFound());   // 가짜 Service가 빈 값을 돌려주므로 404

        // Controller가 Service에 접수일을 그대로 넘겼는지 확인
        verify(guidanceService).find("basic-living", LocalDate.of(2026, 11, 2));
    }

    @Test
    void 접수일_형식이_틀리면_400() throws Exception {
        mockMvc.perform(get("/api/guidance")
                        .param("service", "basic-living")
                        .param("receivedDate", "2026/11/02"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void 민원_목록은_코드와_화면_이름을_돌려준다() throws Exception {
        when(guidanceService.list()).thenReturn(List.of(
                new ServiceSummary("basic-pension", "기초연금 신청"),
                new ServiceSummary("basic-living", "기초생활보장 신청")));

        mockMvc.perform(get("/api/services"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].code").value("basic-pension"))
                .andExpect(jsonPath("$[0].displayName").value("기초연금 신청"));
    }
}
