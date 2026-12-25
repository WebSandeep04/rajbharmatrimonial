<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Kreait\Firebase\Factory;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use App\Mail\ResetPasswordMail;

class AuthController extends Controller
{
    public function googleLogin(Request $request)
    {
        $request->validate([
            'id_token' => 'required|string',
        ]);

        try {
            $firebaseCredentialsPath = storage_path('app/firebase-auth.json');
            
            if (!file_exists($firebaseCredentialsPath)) {
                Log::error('Firebase credentials file not found at: ' . $firebaseCredentialsPath);
                return response()->json(['message' => 'Server configuration error'], 500);
            }

            $factory = (new Factory)->withServiceAccount($firebaseCredentialsPath);
            $auth = $factory->createAuth();

            $verifiedIdToken = $auth->verifyIdToken($request->id_token);
            $claims = $verifiedIdToken->claims();
            
            $uid = $claims->get('sub');
            $email = $claims->get('email');
            $name = $claims->get('name');
            $picture = $claims->get('picture');

            if (!$email) {
                return response()->json(['message' => 'Email not provided by Google'], 400);
            }

            // Find or create user
            $user = User::where('firebase_uid', $uid)->orWhere('email', $email)->first();

            if (!$user) {
                $user = User::create([
                    'firebase_uid' => $uid,
                    'name' => $name ?? 'Unknown',
                    'email' => $email,
                    'profile_photo' => $picture,
                ]);
            } else {
                if (!$user->is_active) {
                    return response()->json(['message' => 'Your account has been deactivated. Please contact support.'], 403);
                }

                // Link firebase_uid without overwriting user's custom name or profile photo
                $user->update([
                    'firebase_uid' => $uid,
                    'name' => $user->name ?: ($name ?? 'Unknown'),
                    'profile_photo' => $user->profile_photo ?: $picture,
                ]);
            }

            // Create Sanctum Token
            $token = $user->createToken('auth_token', ['user'])->plainTextToken;
            $firebaseToken = $auth->createCustomToken((string) $user->id)->toString();

            return response()->json([
                'user' => $user,
                'token' => $token,
                'firebase_token' => $firebaseToken,
            ], 200);

        } catch (\Exception $e) {
            Log::error('Firebase token verification failed: ' . $e->getMessage());
            return response()->json(['message' => 'Unauthorized or Invalid Token'], 401);
        }
    }

    public function updateFcmToken(Request $request)
    {
        $request->validate([
            'fcm_token' => 'required|string',
        ]);

        $user = $request->user();
        $user->update(['fcm_token' => $request->fcm_token]);

        return response()->json(['message' => 'FCM token updated successfully']);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }

    public function deleteAccount(Request $request)
    {
        $user = $request->user();
        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'Account deleted successfully']);
    }

    public function profile(Request $request)
    {
        return response()->json(['user' => $request->user()]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $rules = [
            'religion_id' => 'required|integer',
            'caste_id' => 'required|integer',
            'gotra_id' => 'required|integer',
            'nakshatra_id' => 'required|integer',
            'rashi_id' => 'required|integer',
            'state_id' => 'required|integer',
            'city_id' => 'required|integer',
            'highest_education_id' => 'required|integer',
            'profession_id' => 'required|integer',
            'income_range_id' => 'required|integer',
            'body_type_id' => 'required|integer',
            'complexion_id' => 'required|integer',
            'blood_group_id' => 'required|integer',
            'diet_id' => 'required|integer',
            'marital_status_id' => 'required|integer',
            'family_type_id' => 'required|integer',
            'profile_created_for_id' => 'required|integer',
            'smoking' => 'required|boolean',
            'drinking' => 'required|boolean',
            'manglik_status' => 'required|boolean',
            'no_of_brothers' => 'required|integer',
            'no_of_sisters' => 'required|integer',
            'height' => 'required|string',
            'weight' => 'required|string',
            'mother_occupation' => 'required|string',
            'father_occupation' => 'required|string',
            'mother_name' => 'required|string',
            'father_name' => 'required|string',
            'bio' => 'required|string',
            'custom_profession' => 'nullable|string',
            'custom_education' => 'nullable|string',
        ];

        $validated = $request->validate($rules);
        $user->update($validated);

        return response()->json(['message' => 'Profile updated successfully', 'user' => $user]);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !$user->password || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Invalid email or password'], 401);
        }

        if (!$user->is_active) {
            return response()->json(['message' => 'Your account has been deactivated. Please contact support.'], 403);
        }

        $token = $user->createToken('auth_token', ['user'])->plainTextToken;

        $firebaseToken = null;
        try {
            $firebaseCredentialsPath = storage_path('app/firebase-auth.json');
            if (file_exists($firebaseCredentialsPath)) {
                $factory = (new Factory)->withServiceAccount($firebaseCredentialsPath);
                $auth = $factory->createAuth();
                // Ensure we use the user's ID as the uid to match the chat room rules
                $firebaseToken = $auth->createCustomToken((string) $user->id)->toString();
            }
        } catch (\Exception $e) {
            Log::error('Failed to create Firebase custom token: ' . $e->getMessage());
        }

        return response()->json([
            'user' => $user,
            'token' => $token,
            'firebase_token' => $firebaseToken,
        ], 200);
    }

    public function setPassword(Request $request)
    {
        $request->validate([
            'password' => 'required|string|min:6|confirmed',
        ]);

        $user = $request->user();
        $user->password = Hash::make($request->password);
        $user->save();

        return response()->json(['message' => 'Password updated successfully']);
    }

    public function forgotPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email',
        ]);

        $otp = (string) random_int(100000, 999999);
        
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $request->email],
            [
                'token' => Hash::make($otp),
                'created_at' => now()
            ]
        );

        try {
            Mail::to($request->email)->send(new ResetPasswordMail($otp));
            return response()->json(['message' => 'OTP sent to your email']);
        } catch (\Exception $e) {
            Log::error('Mail sending failed: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to send email. Try again later.'], 500);
        }
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email',
            'otp' => 'required|string',
            'password' => 'required|string|min:6|confirmed',
        ]);

        $record = DB::table('password_reset_tokens')
            ->where('email', $request->email)
            ->first();

        if (!$record || !Hash::check($request->otp, $record->token)) {
            return response()->json(['message' => 'Invalid OTP'], 400);
        }

        if (now()->diffInMinutes($record->created_at) > 15) {
            DB::table('password_reset_tokens')->where('email', $request->email)->delete();
            return response()->json(['message' => 'OTP has expired. Please request a new one.'], 400);
        }

        $user = User::where('email', $request->email)->first();
        $user->password = Hash::make($request->password);
        $user->save();

        // Delete the token
        DB::table('password_reset_tokens')->where('email', $request->email)->delete();

        return response()->json(['message' => 'Password reset successfully']);
    }
}
