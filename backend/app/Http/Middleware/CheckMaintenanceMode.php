<?php

namespace App\Http\Middleware;

use App\Models\AppSetting;
use Closure;
use Illuminate\Http\Request;

class CheckMaintenanceMode
{
    public function handle(Request $request, Closure $next)
    {
        if (
            $request->is('api/app-config') ||
            $request->is('api/admin/*')
        ) {
            return $next($request);
        }

        $config = AppSetting::getConfig();
        if ($config['maintenance_mode']) {
            return response()->json([
                'message' => $config['maintenance_message'],
                'maintenance_mode' => true,
            ], 503);
        }

        return $next($request);
    }
}
