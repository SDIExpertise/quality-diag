<?php

declare(strict_types=1);

namespace App\Tests\Qualification\Rule;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Enum\DiagnosticCategory;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Project\Entity\Project;
use App\Project\Enum\ProjectType;
use App\Property\Entity\Property;
use App\Property\Enum\PropertyType;
use App\Qualification\Dto\QualificationResult;
use App\Qualification\Entity\QualificationRule;
use App\Qualification\Enum\RecommendationLevel;
use App\Qualification\Repository\QualificationRuleRepository;
use App\Qualification\Rule\RuleEvaluator;
use App\Qualification\Rule\RuleVersioning;
use App\Shared\Address\Address;
use PHPUnit\Framework\Attributes\AllowMockObjectsWithoutExpectations;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

#[AllowMockObjectsWithoutExpectations]
final class RuleEvaluatorTest extends TestCase
{
    private RuleEvaluator $evaluator;

    /** @var QualificationRuleRepository&MockObject */
    private QualificationRuleRepository $ruleRepo;

    /** @var DiagnosticRepository&MockObject */
    private DiagnosticRepository $diagRepo;

    protected function setUp(): void
    {
        $this->ruleRepo  = $this->createMock(QualificationRuleRepository::class);
        $this->diagRepo  = $this->createMock(DiagnosticRepository::class);
        $versioning      = new RuleVersioning($this->ruleRepo);
        $this->evaluator = new RuleEvaluator($versioning, $this->diagRepo);

        $this->diagRepo
            ->method('findOneByReference')
            ->willReturnCallback(fn (string $ref) => $this->diagnostic($ref));
    }

    public function testApplicableWhenAllConditionsMet(): void
    {
        $rule    = $this->rule('DPE', ['project_types' => ['sale', 'rental']], 'applicable');
        $project = new Project(ProjectType::SALE);
        $result  = $this->evaluator->evaluateRule($rule, $project, $this->property());

        self::assertSame(RecommendationLevel::APPLICABLE, $result->recommendation);
        self::assertSame('DPE', $result->diagnosticReference);
    }

    public function testNotApplicableWhenProjectTypeMismatch(): void
    {
        $rule    = $this->rule('LOI-BOUTIN', ['project_types' => ['rental']], 'applicable');
        $project = new Project(ProjectType::SALE);
        $result  = $this->evaluator->evaluateRule($rule, $project, $this->property());

        self::assertSame(RecommendationLevel::NOT_APPLICABLE, $result->recommendation);
    }

    public function testNotApplicableWhenPropertyTypeMismatch(): void
    {
        $rule    = $this->rule('LOI-CARREZ', ['project_types' => ['sale'], 'property_types' => ['apartment']], 'applicable');
        $project = new Project(ProjectType::SALE);
        $result  = $this->evaluator->evaluateRule($rule, $project, $this->property(PropertyType::HOUSE));

        self::assertSame(RecommendationLevel::NOT_APPLICABLE, $result->recommendation);
    }

    public function testApplicableWhenPropertyTypeMatches(): void
    {
        $rule    = $this->rule('LOI-CARREZ', ['project_types' => ['sale'], 'property_types' => ['apartment']], 'applicable');
        $project = new Project(ProjectType::SALE);
        $result  = $this->evaluator->evaluateRule($rule, $project, $this->property(PropertyType::APARTMENT));

        self::assertSame(RecommendationLevel::APPLICABLE, $result->recommendation);
    }

    public function testInsufficientDataWhenYearMissingAndConstraintDefined(): void
    {
        $rule    = $this->rule('PLOMB-CREP', ['project_types' => ['sale', 'rental'], 'construction_year_before' => 1949], 'applicable');
        $project = new Project(ProjectType::SALE);
        $result  = $this->evaluator->evaluateRule($rule, $project, $this->property(constructionYear: null));

        self::assertSame(RecommendationLevel::INSUFFICIENT_DATA, $result->recommendation);
    }

    public function testApplicableWhenYearBeforeThreshold(): void
    {
        $rule    = $this->rule('PLOMB-CREP', ['project_types' => ['sale', 'rental'], 'construction_year_before' => 1949], 'applicable');
        $project = new Project(ProjectType::SALE);
        $result  = $this->evaluator->evaluateRule($rule, $project, $this->property(constructionYear: 1935));

        self::assertSame(RecommendationLevel::APPLICABLE, $result->recommendation);
    }

    public function testNotApplicableWhenYearAfterThreshold(): void
    {
        $rule    = $this->rule('PLOMB-CREP', ['project_types' => ['sale', 'rental'], 'construction_year_before' => 1949], 'applicable');
        $project = new Project(ProjectType::SALE);
        $result  = $this->evaluator->evaluateRule($rule, $project, $this->property(constructionYear: 1980));

        self::assertSame(RecommendationLevel::NOT_APPLICABLE, $result->recommendation);
    }

    public function testNotApplicableWhenDepartmentCodeMismatch(): void
    {
        $rule    = $this->rule('TERMITES', ['project_types' => ['sale'], 'department_codes' => ['13', '30']], 'applicable');
        $project = new Project(ProjectType::SALE);
        $result  = $this->evaluator->evaluateRule($rule, $project, $this->property(postalCode: '75001'));

        self::assertSame(RecommendationLevel::NOT_APPLICABLE, $result->recommendation);
    }

    public function testApplicableWhenDepartmentCodeMatches(): void
    {
        $rule    = $this->rule('TERMITES', ['project_types' => ['sale'], 'department_codes' => ['13', '30']], 'applicable');
        $project = new Project(ProjectType::SALE);
        $result  = $this->evaluator->evaluateRule($rule, $project, $this->property(postalCode: '13001'));

        self::assertSame(RecommendationLevel::APPLICABLE, $result->recommendation);
    }

    public function testEvaluateAllSortsResultsByPriority(): void
    {
        $rules = [
            $this->ruleWithPriority('ERP',    ['project_types' => ['sale']], 'applicable', 9),
            $this->ruleWithPriority('DPE',    ['project_types' => ['sale']], 'applicable', 1),
            $this->ruleWithPriority('CARREZ', ['project_types' => ['rental']], 'applicable', 10),
        ];

        $this->ruleRepo->method('findActiveAt')->willReturn($rules);

        $project = new Project(ProjectType::SALE);
        $results = $this->evaluator->evaluateAll($project, $this->property(), new \DateTimeImmutable());

        self::assertSame('DPE', $results[0]->diagnosticReference);
        self::assertSame('ERP', $results[1]->diagnosticReference);
        // CARREZ is NOT_APPLICABLE (rental rule, sale project) → still returned but last
        self::assertSame(RecommendationLevel::NOT_APPLICABLE, $results[2]->recommendation);
    }

    // ── Helpers ───────────────────────────────────────────────────────────

    /** @param array<string, mixed> $conditions */
    private function rule(string $ref, array $conditions, string $recommendation, int $priority = 10): QualificationRule
    {
        return new QualificationRule(
            version: 'v1.0',
            name: "Règle {$ref}",
            diagnosticReference: $ref,
            conditions: $conditions,
            result: ['recommendation' => $recommendation],
            priority: $priority,
            effectiveFrom: new \DateTimeImmutable('2026-01-01'),
            effectiveTo: null,
        );
    }

    /** @param array<string, mixed> $conditions */
    private function ruleWithPriority(string $ref, array $conditions, string $recommendation, int $priority): QualificationRule
    {
        return $this->rule($ref, $conditions, $recommendation, $priority);
    }

    private function property(
        PropertyType $type = PropertyType::APARTMENT,
        ?int $constructionYear = 1960,
        string $postalCode = '75001',
    ): Property {
        return new Property(
            customer: null,
            address: new Address('1 rue Test', $postalCode, 'Paris', 'France'),
            type: $type,
            constructionYear: $constructionYear,
        );
    }

    private function diagnostic(string $ref): Diagnostic
    {
        return new Diagnostic(
            reference: $ref,
            name: "Diagnostic {$ref}",
            description: 'Test',
            category: DiagnosticCategory::DPE,
            durationMinutes: 60,
            eligibilityMetadata: [],
            createdAt: new \DateTimeImmutable(),
        );
    }
}
