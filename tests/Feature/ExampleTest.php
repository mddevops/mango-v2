<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_sent_to_login()
    {
        $this->get(route('home'))->assertRedirect(route('login'));
    }

    public function test_authenticated_users_are_sent_to_the_dashboard()
    {
        $this->actingAs(\App\Models\User::factory()->create())
            ->get(route('home'))
            ->assertRedirect(route('dashboard'));
    }
}
