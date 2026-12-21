<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppSetting;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AppConfigController extends Controller
{
    public function index()
    {
        return response()->json(AppSetting::getConfig());
    }

    public function adminIndex()
    {
        return response()->json(AppSetting::getConfig());
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'latest_version' => 'required|string|max:20',
            'min_supported_version' => 'required|string|max:20',
            'update_message' => 'required|string|max:500',
            'play_store_url' => 'required|url|max:500',
            'maintenance_mode' => 'required|boolean',
            'maintenance_message' => 'required|string|max:500',
        ]);

        foreach ($validated as $key => $value) {
            AppSetting::updateOrCreate(
                ['key' => $key],
                ['value' => is_bool($value) ? ($value ? '1' : '0') : (string) $value]
            );
        }

        return response()->json([
            'message' => 'App settings updated successfully',
            'config' => AppSetting::getConfig(),
        ]);
    }

    public function forceLogoutAll()
    {
        DB::table('personal_access_tokens')
            ->where('tokenable_type', User::class)
            ->delete();

        return response()->json(['message' => 'All user sessions have been invalidated']);
    }

    public function forceLogoutUser($id)
    {
        $user = User::findOrFail($id);
        $user->tokens()->delete();

        return response()->json(['message' => 'User session invalidated']);
    }
}
