<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\GeneralNotification;
use Illuminate\Http\Request;

class VerificationRequestController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->query('status', 'pending');

        $query = User::query()
            ->select([
                'id',
                'name',
                'email',
                'phone',
                'profile_photo',
                'aadhaar_number',
                'verification_status',
                'is_verified',
                'verified_at',
                'verification_rejection_reason',
                'updated_at',
            ])
            ->whereNotNull('aadhaar_number');

        if (in_array($status, ['pending', 'verified', 'rejected'], true)) {
            $query->where('verification_status', $status);
        }

        $requests = $query->orderBy('updated_at', 'desc')
            ->paginate(20)
            ->through(function ($user) {
                // Explicitly include aadhaar_number for admin review
                return $user->makeVisible(['aadhaar_number']);
            });

        return response()->json($requests);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'action' => 'required|in:verify,reject',
            'reason' => 'nullable|string|max:255',
        ]);

        $user = User::findOrFail($id);

        if ($request->action === 'verify') {
            $user->verification_status = 'verified';
            $user->is_verified = true;
            $user->verified_at = now();
            $user->verification_rejection_reason = null;
            $user->save();

            try {
                $user->notify(new GeneralNotification(
                    'Profile Verified',
                    'Your Aadhaar verification has been approved. Your profile now has a Verified Badge!',
                    ['type' => 'verification_approved']
                ));
            } catch (\Exception $e) {
                // Ignore notification failures
            }

            return response()->json(['message' => 'User profile verified successfully.', 'user' => $user]);
        }

        $user->verification_status = 'rejected';
        $user->is_verified = false;
        $user->verified_at = null;
        $user->verification_rejection_reason = $request->reason ?? 'Invalid or unclear Aadhaar details.';
        $user->save();

        return response()->json(['message' => 'Verification request rejected.', 'user' => $user]);
    }
}
