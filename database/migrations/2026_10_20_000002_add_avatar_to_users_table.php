<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // The Statamic account migration also adds `avatar`; whichever runs first creates it.
    public function up(): void
    {
        if (Schema::hasColumn('users', 'avatar')) {
            return;
        }
        Schema::table('users', function (Blueprint $table) {
            $table->string('avatar')->nullable()->after('active');
        });
    }

    public function down(): void
    {
        // Left in place: the Statamic account migration owns and drops this column.
    }
};
