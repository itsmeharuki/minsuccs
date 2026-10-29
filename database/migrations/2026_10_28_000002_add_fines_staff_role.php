<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['student', 'admin', 'super_admin', 'fines'])->default('student')->change();
        });
    }

    public function down(): void
    {
        if (DB::table('users')->where('role', 'fines')->exists()) {
            throw new RuntimeException('Resolve fines-role accounts before removing this role. No account was changed.');
        }
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['student', 'admin', 'super_admin'])->default('student')->change();
        });
    }
};
