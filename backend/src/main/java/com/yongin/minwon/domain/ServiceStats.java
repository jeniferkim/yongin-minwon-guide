package com.yongin.minwon.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "service_stats")
@IdClass(ServiceStatsId.class)   // 키는 ServiceStatsId 모양이다
public class ServiceStats {

    @Id private String serviceName;   // 키 1
    @Id private String department;    // 키 2

    private Integer nSamples;
    private BigDecimal bdP25;
    private BigDecimal bdMedian;
    private BigDecimal bdP75;
    private BigDecimal onTimeRate;
    private Boolean recentSlower;
    private LocalDate asOfDate;
    private BigDecimal bdMedianExtended;   // 처리 기간이 연장된 건만
    private BigDecimal bdP75Extended;
    private BigDecimal extendedRate;       // 연장된 건의 비율 (%)

    protected ServiceStats() {}

    public String getServiceName() { return serviceName; }
    public String getDepartment() { return department; }
    public Integer getNSamples() { return nSamples; }
    public BigDecimal getBdP25() { return bdP25; }
    public BigDecimal getBdMedian() { return bdMedian; }
    public BigDecimal getBdP75() { return bdP75; }
    public BigDecimal getOnTimeRate() { return onTimeRate; }
    public Boolean getRecentSlower() { return recentSlower; }
    public LocalDate getAsOfDate() { return asOfDate; }
    public BigDecimal getBdMedianExtended() { return bdMedianExtended; }
    public BigDecimal getBdP75Extended() { return bdP75Extended; }
    public BigDecimal getExtendedRate() { return extendedRate; }
}