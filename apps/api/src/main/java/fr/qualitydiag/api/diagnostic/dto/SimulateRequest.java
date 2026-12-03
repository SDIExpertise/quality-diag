package fr.qualitydiag.api.diagnostic.dto;

import java.math.BigDecimal;

public record SimulateRequest(
        String projectType,
        String propertyType,
        Integer constructionYear,
        BigDecimal surface,
        String departmentCode
) {}
