package fr.qualitydiag.api.geography.api.dto;

import fr.qualitydiag.api.geography.Commune;

import java.util.List;
import java.util.UUID;

public record CommuneSummaryDto(
        UUID id,
        String inseeCode,
        String name,
        List<String> postalCodes,
        DepartmentRef department
) {
    public record DepartmentRef(String code, String name) {}

    public static CommuneSummaryDto from(Commune c) {
        return new CommuneSummaryDto(
                c.getId(),
                c.getInseeCode(),
                c.getName(),
                c.getPostalCodes(),
                new DepartmentRef(c.getDepartment().getCode(), c.getDepartment().getName())
        );
    }
}
