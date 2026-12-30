<?php

declare(strict_types=1);

namespace App\Backoffice\EventListener;

use App\Backoffice\Controller\DashboardController;
use EasyCorp\Bundle\EasyAdminBundle\Config\Option\EA;
use EasyCorp\Bundle\EasyAdminBundle\Factory\AdminContextFactory;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\RequestEvent;

/**
 * Custom Symfony routes under /admin/* (e.g. CmsArticleController, BundlePriceGridController)
 * never pass through AdminRouterSubscriber, so ea() returns null in Twig and the EasyAdmin
 * layout breaks on asset(ea.dashboardFaviconPath), ea.templatePath(...), etc.
 *
 * This listener creates the AdminContext for any /admin/* main request that doesn't already
 * have one. Runs after AdminRouterSubscriber (priority 1) so real EasyAdmin routes keep
 * their own context.
 */
#[AsEventListener(event: RequestEvent::class, priority: 0)]
final readonly class AdminContextInitializer
{
    public function __construct(
        private AdminContextFactory $contextFactory,
        private DashboardController $dashboardController,
    ) {
    }

    public function __invoke(RequestEvent $event): void
    {
        if (!$event->isMainRequest()) {
            return;
        }

        $request = $event->getRequest();

        if ($request->attributes->has(EA::CONTEXT_REQUEST_ATTRIBUTE)) {
            return;
        }

        if (!str_starts_with($request->getPathInfo(), '/admin')) {
            return;
        }

        $context = $this->contextFactory->create($request, $this->dashboardController, null);
        $request->attributes->set(EA::CONTEXT_REQUEST_ATTRIBUTE, $context);
    }
}
