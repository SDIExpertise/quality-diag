<?php

declare(strict_types=1);

namespace App\Checkout\Command;

use App\Checkout\Message\ExpireCheckoutSessions;
use App\Checkout\MessageHandler\ExpireCheckoutSessionsHandler;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'app:checkout:expire',
    description: 'Transition expired checkout sessions to the Expired state.',
)]
final class ExpireCheckoutSessionsCommand extends Command
{
    public function __construct(private readonly ExpireCheckoutSessionsHandler $handler)
    {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this->addOption('batch', null, InputOption::VALUE_REQUIRED, 'Maximum sessions per run', '100');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $batch = max(1, (int) $input->getOption('batch'));

        $count = ($this->handler)(new ExpireCheckoutSessions($batch));

        $io->success(sprintf('%d checkout session(s) expired.', $count));

        return Command::SUCCESS;
    }
}
