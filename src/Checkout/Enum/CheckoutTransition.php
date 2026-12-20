<?php

declare(strict_types=1);

namespace App\Checkout\Enum;

enum CheckoutTransition: string
{
    case COMPLETE_PROJECT = 'complete_project';
    case COMPLETE_PROPERTY = 'complete_property';
    case COMPLETE_QUALIFICATION = 'complete_qualification';
    case CONFIGURE_CART = 'configure_cart';
    case SELECT_APPOINTMENT = 'select_appointment';
    case COMPLETE_CUSTOMER_INFORMATION = 'complete_customer_information';
    case REQUEST_PAYMENT = 'request_payment';
    case COMPLETE = 'complete';
    case ABANDON = 'abandon';
    case EXPIRE = 'expire';
}
