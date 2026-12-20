<?php

declare(strict_types=1);

namespace App\Checkout\Dto;

use Symfony\Component\Uid\Ulid;

final class DiagnosticsStepInput
{
    /**
     * @param list<Ulid> $diagnosticIds   diagnostics unitaires sélectionnés
     * @param list<Ulid> $packageIds      packs ajoutés
     */
    public function __construct(
        public readonly array $diagnosticIds = [],
        public readonly array $packageIds = [],
        public readonly ?string $promoCode = null,
        public readonly ?Ulid $primaryPackageId = null,
    ) {
    }
}
