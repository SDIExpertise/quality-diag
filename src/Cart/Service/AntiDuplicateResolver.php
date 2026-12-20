<?php

declare(strict_types=1);

namespace App\Cart\Service;

use App\Cart\Entity\Cart;
use App\Cart\Entity\CartItem;
use App\Cart\Enum\CartItemSource;

/**
 * Removes unit cart items when the same diagnostic is already covered
 * by a package line (PRD §5.6). The package line always wins — the cart
 * represents the services actually performed, not how they were added.
 */
final class AntiDuplicateResolver
{
    /**
     * @return list<CartItem> removed unit items
     */
    public function resolve(Cart $cart): array
    {
        $packagedDiagnostics = [];
        foreach ($cart->items() as $item) {
            if (CartItemSource::PACKAGE === $item->sourceType()) {
                $packagedDiagnostics[(string) $item->diagnosticId()] = true;
            }
        }

        $removed = [];
        foreach ($cart->items() as $item) {
            if (CartItemSource::UNIT !== $item->sourceType()) {
                continue;
            }
            if (isset($packagedDiagnostics[(string) $item->diagnosticId()])) {
                $cart->removeItem($item);
                $removed[] = $item;
            }
        }

        return $removed;
    }
}
