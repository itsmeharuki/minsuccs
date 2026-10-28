<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::table('users')->where('role', 'admin')->count() > 1) {
            throw new RuntimeException('Multiple CMS admins exist. Choose one account before applying the single-admin constraint; no users were deleted.');
        }
        Schema::table('users', function (Blueprint $table) {
            $table->unsignedTinyInteger('cms_admin_slot')->nullable()
                ->storedAs("CASE WHEN role = 'admin' THEN 1 ELSE NULL END")->unique();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['cms_admin_slot']);
            $table->dropColumn('cms_admin_slot');
        });
    }
};
