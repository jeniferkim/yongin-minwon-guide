package com.yongin.minwon.repository;

import com.yongin.minwon.domain.ServiceStats;
import com.yongin.minwon.domain.ServiceStatsId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ServiceStatsRepository extends JpaRepository<ServiceStats, ServiceStatsId> {
    Optional<ServiceStats> findByServiceNameAndDepartment(String serviceName, String department);
}