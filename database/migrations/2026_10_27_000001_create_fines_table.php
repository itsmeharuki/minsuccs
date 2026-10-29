<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fines', function (Blueprint $t) {
            $t->id();
            $t->foreignId('student_id')->constrained();
            $t->string('violation', 160);
            $t->decimal('amount', 10, 2);
            $t->date('issued_on');
            $t->enum('status', ['unpaid', 'paid', 'waived'])->default('unpaid');
            $t->date('settled_on')->nullable();
            $t->string('reference', 64)->nullable();
            $t->text('notes')->nullable();
            // Future spreadsheet imports record their origin here; manual entry is the only source today.
            $t->enum('source', ['manual', 'import'])->default('manual');
            $t->foreignId('updated_by')->constrained('users');
            $t->timestamps();
            $t->index(['student_id', 'status']);
            $t->index(['status', 'issued_on']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fines');
    }
};
