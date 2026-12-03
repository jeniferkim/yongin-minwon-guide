package com.yongin.minwon.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "holidays")
public class Holiday {

    @Id
    private LocalDate holidayDate;

    protected Holiday() {}

    public LocalDate getHolidayDate() { return holidayDate; }
}