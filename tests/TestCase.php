<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Fortify\Features;

abstract class TestCase extends BaseTestCase
{
    /** Abort before RefreshDatabase can touch a non-test database. */
    public function createApplication()
    {
        $app = parent::createApplication();
        if ($app['config']->get('database.default') !== 'sqlite' ||
            $app['config']->get('database.connections.sqlite.database') !== ':memory:' ||
            $app['config']->get('database.connections.sqlite.url')) {
            throw new \RuntimeException('Refusing to run tests: isolated SQLite :memory: database required.');
        }
        $app['config']->set('inertia.ssr.enabled', false);
        return $app;
    }

    protected function setUp(): void
    {
        parent::setUp();
        if ($this->app) $this->withoutVite();
    }

    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }
}
