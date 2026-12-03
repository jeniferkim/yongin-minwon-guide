package com.yongin.minwon.service;

import com.yongin.minwon.domain.Holiday;
import com.yongin.minwon.repository.HolidayRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class BusinessDayCalculatorTest {

    private BusinessDayCalculator calculator;

    @BeforeEach   // 테스트 하나를 실행할 때마다 먼저 실행된다
    void setUp() {
        // 가짜 공휴일: 성탄절 하나만 있다고 치자
        Holiday christmas = mock(Holiday.class);
        when(christmas.getHolidayDate()).thenReturn(LocalDate.of(2026, 12, 25));

        // 가짜 Repository: findAll()을 부르면 성탄절 목록을 돌려준다
        HolidayRepository repository = mock(HolidayRepository.class);
        when(repository.findAll()).thenReturn(List.of(christmas));

        calculator = new BusinessDayCalculator(repository);
    }

    @Test
    void 접수일_다음_날부터_센다() {
        // 12/3(목) + 1근무일 = 12/4(금)
        assertThat(calculator.addBusinessDays(LocalDate.of(2026, 12, 3), 1))
                .isEqualTo(LocalDate.of(2026, 12, 4));
    }

    @Test
    void 주말을_건너뛴다() {
        // 12/3(목) + 2근무일 = 12/7(월)
        assertThat(calculator.addBusinessDays(LocalDate.of(2026, 12, 3), 2))
                .isEqualTo(LocalDate.of(2026, 12, 7));
    }

    @Test
    void 공휴일을_건너뛴다() {
        // 12/24(목) + 1근무일 = 12/28(월): 25일 성탄절, 26·27일 주말
        assertThat(calculator.addBusinessDays(LocalDate.of(2026, 12, 24), 1))
                .isEqualTo(LocalDate.of(2026, 12, 28));
    }

    @Test
    void 영_근무일이면_같은_날이다() {
        assertThat(calculator.addBusinessDays(LocalDate.of(2026, 12, 3), 0))
                .isEqualTo(LocalDate.of(2026, 12, 3));
    }
}