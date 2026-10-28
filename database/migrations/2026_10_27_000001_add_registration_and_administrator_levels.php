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
            $table->enum('role', ['student', 'admin', 'super_admin'])->default('student')->change();
            $table->string('first_name', 80)->nullable();
            $table->string('last_name', 80)->nullable();
            $table->string('middle_name', 80)->nullable();
            $table->string('approval_status', 20)->default('approved')->index();
            $table->foreignId('reviewed_by')->nullable()->constrained('users');
            $table->timestamp('reviewed_at')->nullable();
            $table->string('rejection_reason', 500)->nullable();
        });
        // Existing administrators retain their previously approved full CMS access.
        DB::table('users')->where('role', 'admin')->update(['role' => 'super_admin']);
        Schema::table('students', fn (Blueprint $table) => $table->string('section', 30)->nullable());
        Schema::create('student_registrations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->char('email_hash', 64)->index();
            $table->longText('payload')->nullable();
            $table->string('otp_hash')->nullable();
            $table->timestamp('otp_expires_at')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_registrations');
        Schema::table('students', fn (Blueprint $table) => $table->dropColumn('section'));
        DB::table('users')->where('role', 'super_admin')->update(['role' => 'admin']);
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['approval_status']);
            $table->dropConstrainedForeignId('reviewed_by');
            $table->dropColumn(['first_name', 'last_name', 'middle_name', 'approval_status', 'reviewed_at', 'rejection_reason']);
            $table->enum('role', ['student', 'admin'])->default('student')->change();
        });
    }
};
