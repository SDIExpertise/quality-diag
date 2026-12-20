<?php

use Symfony\Component\Dotenv\Dotenv;

require dirname(__DIR__).'/vendor/autoload.php';

if (method_exists(Dotenv::class, 'bootEnv')) {
    // bootstrap.php runs before PHPUnit applies <server> vars, so the Docker container
    // APP_ENV=dev would reach Dotenv first. Force test here — this file is test-only.
    $_SERVER['APP_ENV'] = $_ENV['APP_ENV'] = 'test';
    putenv('APP_ENV=test');
    (new Dotenv())->bootEnv(dirname(__DIR__).'/.env');
}

if ($_SERVER['APP_DEBUG']) {
    umask(0000);
}
