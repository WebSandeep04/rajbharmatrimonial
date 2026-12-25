<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AdminAuthController as AdminAdminAuthController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::get('/app-config', [\App\Http\Controllers\Api\AppConfigController::class, 'index']);
Route::post('/auth/google-login', [AuthController::class, 'googleLogin'])->middleware(\App\Http\Middleware\CheckMaintenanceMode::class);
Route::post('/auth/login', [AuthController::class, 'login'])->middleware(\App\Http\Middleware\CheckMaintenanceMode::class);
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::middleware(['auth:sanctum', \App\Http\Middleware\CheckMaintenanceMode::class])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::delete('/user/delete-account', [AuthController::class, 'deleteAccount']);
    Route::post('/users/{id}/report', [\App\Http\Controllers\Api\MatchController::class, 'reportUser']);
    Route::post('/users/{id}/block', [\App\Http\Controllers\Api\MatchController::class, 'blockUser']);
    Route::get('/users/blocked', [\App\Http\Controllers\Api\MatchController::class, 'getBlockedUsers']);
    Route::delete('/users/{id}/unblock', [\App\Http\Controllers\Api\MatchController::class, 'unblockUser']);
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::post('/user/set-password', [AuthController::class, 'setPassword']);
    Route::post('/fcm-token', [AuthController::class, 'updateFcmToken']);
    Route::post('/chat/notify', [\App\Http\Controllers\Api\MatchController::class, 'notifyChat']);
    Route::get('/matches', [\App\Http\Controllers\Api\MatchController::class, 'getRecommendedMatches']);
    Route::post('/matches/search', [\App\Http\Controllers\Api\MatchController::class, 'search']);
    Route::get('/users/{id}', [\App\Http\Controllers\Api\MatchController::class, 'getUserProfile']);

    Route::post('/connections/send', [\App\Http\Controllers\Api\ConnectionController::class, 'sendRequest']);
    Route::post('/connections/{id}/respond', [\App\Http\Controllers\Api\ConnectionController::class, 'respondRequest']);
    Route::delete('/connections/{id}/cancel', [\App\Http\Controllers\Api\ConnectionController::class, 'cancelRequest']);
    Route::get('/connections/pending', [\App\Http\Controllers\Api\ConnectionController::class, 'getPendingRequests']);
    Route::get('/connections', [\App\Http\Controllers\Api\ConnectionController::class, 'getConnections']);
    Route::get('/connections/status/{userId}', [\App\Http\Controllers\Api\ConnectionController::class, 'getConnectionStatus']);

    // Profile Verification
    Route::post('/profile/verify-request', [\App\Http\Controllers\Api\VerificationController::class, 'submitRequest']);

    // User Images
    Route::get('/user/images', [\App\Http\Controllers\Api\UserImageController::class, 'index']);
    Route::post('/user/images', [\App\Http\Controllers\Api\UserImageController::class, 'store']);
    Route::post('/user/profile-photo', [\App\Http\Controllers\Api\UserImageController::class, 'uploadProfilePhoto']);
    Route::delete('/user/images/{id}', [\App\Http\Controllers\Api\UserImageController::class, 'destroy']);

    // Payments
    Route::post('/payment/create-order', [\App\Http\Controllers\Api\PaymentController::class, 'createOrder']);
    Route::post('/payment/verify', [\App\Http\Controllers\Api\PaymentController::class, 'verifyPayment']);

    // Notifications
    Route::get('/notifications', [\App\Http\Controllers\Api\NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [\App\Http\Controllers\Api\NotificationController::class, 'unreadCount']);
    Route::post('/notifications/{id}/mark-read', [\App\Http\Controllers\Api\NotificationController::class, 'markAsRead']);
    Route::post('/notifications/mark-all-read', [\App\Http\Controllers\Api\NotificationController::class, 'markAllAsRead']);
    
    // Test Notification
    Route::post('/notifications/test', function (Illuminate\Http\Request $request) {
        $request->user()->notify(new \App\Notifications\GeneralNotification(
            'Test Notification',
            'This is a test notification to verify the new notification system.',
            ['type' => 'system_test']
        ));
        return response()->json(['success' => true, 'message' => 'Test notification sent!']);
    });
});

Route::get('/master-data', [\App\Http\Controllers\Api\MasterDataController::class, 'all']);

Route::prefix('admin')->group(function () {
    Route::post('/login', [AdminAdminAuthController::class, 'login']);

    Route::middleware(['auth:sanctum', 'ability:admin'])->group(function () {
        Route::post('/logout', [AdminAdminAuthController::class, 'logout']);
        Route::get('/me', [AdminAdminAuthController::class, 'me']);
        
        // User Management
        Route::apiResource('users', AdminUserController::class)->except(['destroy', 'show']);
        Route::patch('users/{id}/status', [AdminUserController::class, 'toggleStatus']);

        // Profile Verification Requests
        Route::get('verification-requests', [\App\Http\Controllers\Api\Admin\VerificationRequestController::class, 'index']);
        Route::patch('verification-requests/{id}', [\App\Http\Controllers\Api\Admin\VerificationRequestController::class, 'update']);
        
        // Master Data Management
        Route::apiResource('religion-masters', \App\Http\Controllers\Api\Admin\ReligionMasterController::class)->except(['show']);
        Route::apiResource('caste-masters', \App\Http\Controllers\Api\Admin\CasteMasterController::class)->except(['show']);
        Route::apiResource('gotra-masters', \App\Http\Controllers\Api\Admin\GotraMasterController::class)->except(['show']);
        Route::apiResource('nakshatra-masters', \App\Http\Controllers\Api\Admin\NakshatraMasterController::class)->except(['show']);
        Route::apiResource('rashi-masters', \App\Http\Controllers\Api\Admin\RashiMasterController::class)->except(['show']);
        Route::apiResource('state-masters', \App\Http\Controllers\Api\Admin\StateMasterController::class)->except(['show']);
        Route::apiResource('city-masters', \App\Http\Controllers\Api\Admin\CityMasterController::class)->except(['show']);
        Route::apiResource('highest_education-masters', \App\Http\Controllers\Api\Admin\HighestEducationMasterController::class)->except(['show']);
        Route::apiResource('profession-masters', \App\Http\Controllers\Api\Admin\ProfessionMasterController::class)->except(['show']);
        Route::apiResource('income_range-masters', \App\Http\Controllers\Api\Admin\IncomeRangeMasterController::class)->except(['show']);
        Route::apiResource('body_type-masters', \App\Http\Controllers\Api\Admin\BodyTypeMasterController::class)->except(['show']);
        Route::apiResource('complexion-masters', \App\Http\Controllers\Api\Admin\ComplexionMasterController::class)->except(['show']);
        Route::apiResource('blood_group-masters', \App\Http\Controllers\Api\Admin\BloodGroupMasterController::class)->except(['show']);
        Route::apiResource('diet-masters', \App\Http\Controllers\Api\Admin\DietMasterController::class)->except(['show']);
        Route::apiResource('marital_status-masters', \App\Http\Controllers\Api\Admin\MaritalStatusMasterController::class)->except(['show']);
        Route::apiResource('family_type-masters', \App\Http\Controllers\Api\Admin\FamilyTypeMasterController::class)->except(['show']);
        Route::apiResource('profile_created_for-masters', \App\Http\Controllers\Api\Admin\ProfileCreatedForMasterController::class)->except(['show']);

        // Notifications
        Route::post('/notifications/broadcast', [\App\Http\Controllers\Api\Admin\NotificationController::class, 'broadcast']);
        Route::get('/app-settings', [\App\Http\Controllers\Api\AppConfigController::class, 'adminIndex']);
        Route::put('/app-settings', [\App\Http\Controllers\Api\AppConfigController::class, 'update']);
        Route::post('/force-logout-all', [\App\Http\Controllers\Api\AppConfigController::class, 'forceLogoutAll']);
        Route::post('/users/{id}/force-logout', [\App\Http\Controllers\Api\AppConfigController::class, 'forceLogoutUser']);
    });
});
