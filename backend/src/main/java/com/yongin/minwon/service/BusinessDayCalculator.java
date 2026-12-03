package com.yongin.minwon.service;

import com.yongin.minwon.domain.Holiday;
import com.yongin.minwon.repository.HolidayRepository;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Set;
import java.util.stream.Collectors;

@Component   // Spring이 이 객체를 하나 만들어 두고, 필요한 곳에 넣어 준다
public class BusinessDayCalculator {

    private final Set<LocalDate> holidays;

    // 앱이 켜질 때 한 번만 공휴일 전체를 읽어 둔다
    public BusinessDayCalculator(HolidayRepository holidayRepository) {
        this.holidays = holidayRepository.findAll().stream()
                .map(Holiday::getHolidayDate)
                .collect(Collectors.toSet());
    }

    // start 다음 날부터 근무일을 n개 세었을 때의 날짜 (prepare_data.py와 같은 기준)
    public LocalDate addBusinessDays(LocalDate start, int n) {
        LocalDate date = start;
        int counted = 0;
        while (counted < n) {
            date = date.plusDays(1);
            if (isBusinessDay(date)) {
                counted++;
            }
        }
        return date;
    }

    public boolean isBusinessDay(LocalDate date) {
        DayOfWeek day = date.getDayOfWeek();
        return day != DayOfWeek.SATURDAY
                && day != DayOfWeek.SUNDAY
                && !holidays.contains(date);
    }
}