package com.yongin.minwon.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity                          // 이 클래스는 DB 테이블과 연결된다
@Table(name = "service_guide")   // 연결할 테이블 이름
public class ServiceGuide {

    @Id                          // primary key 열
    private String serviceName;

    private String code;
    private String displayName;
    private String processSteps;
    private Integer legalDays;
    private String contact;
    private String waitType;     // 7일차(8)

    protected ServiceGuide() {}  // JPA가 객체를 만들 때 필요한 빈 생성자

    public String getServiceName() { return serviceName; }
    public String getCode() { return code; }
    public String getDisplayName() { return displayName; }
    public String getProcessSteps() { return processSteps; }
    public Integer getLegalDays() { return legalDays; }
    public String getContact() { return contact; }
    public String getWaitType() { return waitType; }
}