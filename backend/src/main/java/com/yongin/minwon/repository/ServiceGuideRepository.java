package com.yongin.minwon.repository;

import com.yongin.minwon.domain.ServiceGuide;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ServiceGuideRepository extends JpaRepository<ServiceGuide, String> {
    Optional<ServiceGuide> findByCode(String code);
}