<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fine_resets', function (Blueprint $table) {
            $table->id();
            $table->uuid('request_key')->unique();
            $table->string('academic_year', 9);
            $table->string('semester', 60);
            $table->string('semester_key', 60);
            $table->string('unpaid_handling', 20);
            $table->text('reason');
            $table->foreignId('created_by')->index()->constrained('users');
            $table->unsignedInteger('fines_count');
            $table->decimal('amount_total', 16, 2);
            $table->decimal('unpaid_total', 16, 2);
            $table->timestamp('closed_at');
            $table->unique(['academic_year', 'semester_key']);
        });
        Schema::table('fines', function (Blueprint $table) {
            $table->foreignId('fine_reset_id')->nullable()->constrained('fine_resets');
            $table->index(['fine_reset_id', 'status', 'issued_on']);
            $table->index(['student_id', 'fine_reset_id', 'issued_on']);
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('fines')) {
            // Drop the FK before its supporting indexes (including MySQL's reused composite index).
            Schema::table('fines', fn (Blueprint $table) => $table->dropForeign(['fine_reset_id']));
            Schema::table('fines', function (Blueprint $table) {
                $table->dropIndex(['student_id', 'fine_reset_id', 'issued_on']);
                $table->dropIndex(['fine_reset_id', 'status', 'issued_on']);
                $table->dropColumn('fine_reset_id');
            });
        }
        Schema::dropIfExists('fine_resets');
    }
};
