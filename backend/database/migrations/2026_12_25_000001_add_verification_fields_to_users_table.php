<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('aadhaar_number', 12)->nullable()->unique()->after('is_premium');
            $table->enum('verification_status', ['unverified', 'pending', 'verified', 'rejected'])
                ->default('unverified')
                ->after('aadhaar_number');
            $table->boolean('is_verified')->default(false)->after('verification_status');
            $table->timestamp('verified_at')->nullable()->after('is_verified');
            $table->string('verification_rejection_reason')->nullable()->after('verified_at');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'aadhaar_number',
                'verification_status',
                'is_verified',
                'verified_at',
                'verification_rejection_reason',
            ]);
        });
    }
};
