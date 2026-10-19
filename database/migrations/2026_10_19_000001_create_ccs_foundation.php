<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->enum('role', ['admin', 'student'])->default('student');
            $t->boolean('active')->default(true);
        });
        Schema::create('editorial_records', function (Blueprint $t) {
            $t->id();
            $t->uuid('uuid')->unique();
            $t->string('kind', 32)->index();
            $t->string('slug');
            $t->string('title');
            $t->text('summary');
            $t->longText('body');
            $t->enum('status', ['draft', 'published', 'archived'])->default('draft');
            $t->enum('audience', ['public', 'students', 'both'])->default('public');
            $t->timestamp('published_at')->nullable();
            $t->timestamp('expires_at')->nullable();
            $t->timestamp('starts_at')->nullable();
            $t->timestamp('ends_at')->nullable();
            $t->string('venue')->nullable();
            $t->foreignId('updated_by')->constrained('users');
            $t->timestamps();
            $t->unique(['kind', 'slug']);
            $t->index(['kind', 'status', 'published_at']);
        });
        Schema::create('students', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->unique()->constrained();
            $t->string('student_number')->unique();
            $t->string('program')->nullable();
            $t->unsignedTinyInteger('year_level')->nullable();
            $t->timestamps();
        });
        Schema::create('academic_terms', function (Blueprint $t) {
            $t->id();
            $t->string('academic_year');
            $t->string('name');
            $t->timestamps();
            $t->unique(['academic_year', 'name']);
        });
        Schema::create('subjects', function (Blueprint $t) {
            $t->id();
            $t->string('code')->unique();
            $t->string('title');
            $t->decimal('units', 5, 2)->nullable();
            $t->timestamps();
        });
        Schema::create('subject_offerings', function (Blueprint $t) {
            $t->id();
            $t->foreignId('subject_id')->constrained();
            $t->foreignId('academic_term_id')->constrained();
            $t->string('section');
            $t->timestamps();
            $t->unique(['subject_id', 'academic_term_id', 'section']);
        });
        Schema::create('enrollments', function (Blueprint $t) {
            $t->id();
            $t->foreignId('student_id')->constrained();
            $t->foreignId('subject_offering_id')->constrained();
            $t->string('status')->default('active');
            $t->timestamps();
            $t->unique(['student_id', 'subject_offering_id']);
        });
        Schema::create('grades', function (Blueprint $t) {
            $t->id();
            $t->foreignId('enrollment_id')->unique()->constrained();
            $t->string('value');
            $t->text('remark')->nullable();
            $t->enum('status', ['draft', 'published'])->default('draft');
            $t->timestamp('published_at')->nullable();
            $t->unsignedInteger('version')->default(1);
            $t->foreignId('updated_by')->constrained('users');
            $t->timestamps();
            $t->index(['status', 'published_at']);
        });
        Schema::create('grade_revisions', function (Blueprint $t) {
            $t->id();
            $t->foreignId('grade_id')->constrained();
            $t->json('old_data')->nullable();
            $t->json('new_data');
            $t->text('reason');
            $t->foreignId('actor_id')->constrained('users');
            $t->timestamp('created_at')->useCurrent();
        });
        Schema::create('audit_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('actor_id')->nullable()->constrained('users');
            $t->string('action');
            $t->string('subject_type');
            $t->unsignedBigInteger('subject_id')->nullable();
            $t->json('metadata')->nullable();
            $t->timestamp('created_at')->useCurrent()->index();
        });
    }

    public function down(): void
    {
        foreach (['audit_logs', 'grade_revisions', 'grades', 'enrollments', 'subject_offerings', 'subjects', 'academic_terms', 'students', 'editorial_records'] as $table) {
            Schema::dropIfExists($table);
        } Schema::table('users', fn (Blueprint $t) => $t->dropColumn(['role', 'active']));
    }
};
