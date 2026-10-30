<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Expired/deleted account references are guest sessions, not new users.
        DB::table('sessions')->whereNotNull('user_id')->whereNotIn('user_id', DB::table('users')->select('id'))->update(['user_id' => null]);
        Schema::table('sessions', fn (Blueprint $table) => $table->foreign('user_id')->references('id')->on('users')->nullOnDelete());
    }

    public function down(): void
    {
        Schema::table('sessions', fn (Blueprint $table) => $table->dropForeign(['user_id']));
    }
};
