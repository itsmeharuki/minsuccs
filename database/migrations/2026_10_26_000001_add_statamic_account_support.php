<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The student profile photo migration may already have added `avatar`.
        $hasAvatar = Schema::hasColumn('users', 'avatar');
        Schema::table('users', function (Blueprint $t) use ($hasAvatar) {
            $t->boolean('super')->default(false);
            if (! $hasAvatar) {
                $t->string('avatar')->nullable();
            }
            $t->json('preferences')->nullable();
            $t->timestamp('last_login')->nullable();
            $t->text('two_factor_secret')->nullable();
            $t->text('two_factor_recovery_codes')->nullable();
            $t->timestamp('two_factor_confirmed_at')->nullable();
        });
        foreach (['role_user' => 'role_id', 'group_user' => 'group_id'] as $name => $column) {
            Schema::create($name, function (Blueprint $t) use ($column) {
                $t->id();
                $t->foreignId('user_id')->constrained()->cascadeOnDelete();
                $t->string($column);
                $t->unique(['user_id', $column]);
            });
        }
        Schema::create('webauthn', function (Blueprint $t) {
            $t->string('id')->primary();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->json('credential')->nullable();
            $t->dateTime('last_login')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['webauthn', 'group_user', 'role_user'] as $table) {
            Schema::dropIfExists($table);
        }
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn(['super', 'avatar', 'preferences', 'last_login', 'two_factor_secret', 'two_factor_recovery_codes', 'two_factor_confirmed_at']));
    }
};
