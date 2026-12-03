package com.yongin.minwon.domain;

import java.io.Serializable;
import java.util.Objects;

// service_stats의 primary key (service_name, department)를 담는 클래스
public class ServiceStatsId implements Serializable {
    private String serviceName;
    private String department;

    protected ServiceStatsId() {}

    public ServiceStatsId(String serviceName, String department) {
        this.serviceName = serviceName;
        this.department = department;
    }

    // 두 키가 "같은 키인지" 비교하는 규칙. JPA가 키를 비교할 때 쓴다
    @Override
    public boolean equals(Object o) {
        if (!(o instanceof ServiceStatsId other)) return false;
        return Objects.equals(serviceName, other.serviceName)
                && Objects.equals(department, other.department);
    }

    @Override
    public int hashCode() {
        return Objects.hash(serviceName, department);
    }
}