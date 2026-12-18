package fr.qualitydiag.api.geography.api.dto;

import fr.qualitydiag.api.geography.Commune;

import java.util.Arrays;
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
        String[] cps = c.getPostalCodes();
        return new CommuneSummaryDto(
                c.getId(),
                c.getInseeCode(),
                c.getName(),
                cps == null ? List.of() : Arrays.asList(cps),
                new DepartmentRef(c.getDepartment().getCode(), c.getDepartment().getName())
        );
    }
}
