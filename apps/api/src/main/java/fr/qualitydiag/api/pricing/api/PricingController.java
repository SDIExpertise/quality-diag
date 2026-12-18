package fr.qualitydiag.api.pricing.api;

import fr.qualitydiag.api.pricing.PricingSimulationService;
import fr.qualitydiag.api.pricing.api.dto.SimulateRequestDto;
import fr.qualitydiag.api.pricing.api.dto.SimulateResponseDto;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/pricing")
public class PricingController {

    private final PricingSimulationService service;

    public PricingController(PricingSimulationService service) {
        this.service = service;
    }

    @PostMapping("/simulate")
    public SimulateResponseDto simulate(@RequestBody @Valid SimulateRequestDto req) {
        var result = service.simulate(req.diagnosticSlug(), req.surfaceSqm());
        return new SimulateResponseDto(
                result.diagnosticSlug(), result.priceEurCents(), result.label(),
                result.isEstimate(), result.caveat());
    }
}
