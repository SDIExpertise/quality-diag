<?php

declare(strict_types=1);

namespace App\Backoffice\Command;

use App\Customer\Entity\Customer;
use App\Customer\Repository\CustomerRepository;
use App\Shared\Clock\ClockInterface;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/**
 * Crée ou promeut un administrateur back-office (`ROLE_ADMIN`).
 * Idempotent : peut être exécuté au démarrage du container via `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
 */
#[AsCommand(
    name: 'app:admin:create',
    description: 'Crée ou promeut un compte administrateur back-office (ROLE_ADMIN).',
)]
final class CreateAdminCommand extends Command
{
    public function __construct(
        private readonly CustomerRepository $customers,
        private readonly UserPasswordHasherInterface $passwordHasher,
        private readonly EntityManagerInterface $em,
        private readonly ClockInterface $clock,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addArgument('email', InputArgument::OPTIONAL, 'E-mail administrateur (ou env ADMIN_EMAIL)')
            ->addArgument('password', InputArgument::OPTIONAL, 'Mot de passe administrateur (ou env ADMIN_PASSWORD)');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        $email = trim((string) ($input->getArgument('email') ?: ($_SERVER['ADMIN_EMAIL'] ?? $_ENV['ADMIN_EMAIL'] ?? getenv('ADMIN_EMAIL') ?: '')));
        $password = (string) ($input->getArgument('password') ?: ($_SERVER['ADMIN_PASSWORD'] ?? $_ENV['ADMIN_PASSWORD'] ?? getenv('ADMIN_PASSWORD') ?: ''));

        if ('' === $email || '' === $password) {
            $io->note('ADMIN_EMAIL ou ADMIN_PASSWORD non défini — création admin ignorée.');

            return Command::SUCCESS;
        }

        $now = $this->clock->now();
        $existing = $this->customers->findByEmail($email);

        if (null !== $existing) {
            $existing->grantRole('ROLE_ADMIN', $now);
            $existing->markVerified($now);
            $existing->changePassword($this->passwordHasher->hashPassword($existing, $password), $now);
            $this->em->flush();

            $io->success(sprintf('Compte administrateur mis à jour : %s (ROLE_ADMIN).', $existing->email()));

            return Command::SUCCESS;
        }

        $admin = new Customer($email, 'placeholder', $now);
        $admin->changePassword($this->passwordHasher->hashPassword($admin, $password), $now);
        $admin->grantRole('ROLE_ADMIN', $now);
        $admin->markVerified($now);

        $this->customers->save($admin);
        $this->em->flush();

        $io->success(sprintf('Compte administrateur créé : %s (ROLE_ADMIN).', $admin->email()));

        return Command::SUCCESS;
    }
}
