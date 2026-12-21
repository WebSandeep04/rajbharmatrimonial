<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AppSetting extends Model
{
    protected $fillable = ['key', 'value'];

    public static function getConfig(): array
    {
        $defaults = [
            'latest_version' => '1.0.0',
            'min_supported_version' => '1.0.0',
            'update_message' => 'A new version of Rajbhar Matrimonial is available. Please update to continue.',
            'play_store_url' => 'https://play.google.com/store/apps/details?id=com.rajbharmatrimonial',
            'maintenance_mode' => '0',
            'maintenance_message' => 'We are currently performing scheduled maintenance. Please check back shortly.',
        ];

        $stored = self::pluck('value', 'key')->toArray();
        $merged = array_merge($defaults, $stored);

        return [
            'latest_version' => $merged['latest_version'],
            'min_supported_version' => $merged['min_supported_version'],
            'update_message' => $merged['update_message'],
            'play_store_url' => $merged['play_store_url'],
            'maintenance_mode' => $merged['maintenance_mode'] === '1' || $merged['maintenance_mode'] === true,
            'maintenance_message' => $merged['maintenance_message'],
        ];
    }
}
