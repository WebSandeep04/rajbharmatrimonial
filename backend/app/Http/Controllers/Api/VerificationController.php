<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class VerificationController extends Controller
{
    public function submitRequest(Request $request)
    {
        $request->validate([
            'aadhaar_number' => 'required|digits:12|unique:users,aadhaar_number,' . $request->user()->id,
        ]);

        $user = $request->user();
        $user->aadhaar_number = $request->aadhaar_number;
        $user->verification_status = 'pending';
        $user->is_verified = false;
        $user->verified_at = null;
        $user->verification_rejection_reason = null;
        $user->save();

        return response()->json([
            'message' => 'Verification request submitted successfully.',
            'user' => $user,
        ]);
    }
}
