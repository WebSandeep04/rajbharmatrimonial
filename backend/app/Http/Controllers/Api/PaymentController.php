<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Razorpay\Api\Api;
use App\Models\Payment;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    private const PLANS = [
        'monthly' => [
            'amount' => 99,
            'description' => 'Premium Membership Monthly Plan',
        ],
    ];

    public function createOrder(Request $request)
    {
        $request->validate([
            'plan_id' => 'nullable|string|in:monthly',
            'description' => 'nullable|string'
        ]);

        $plan = self::PLANS[$request->input('plan_id', 'monthly')];
        $amount = $plan['amount'];
        $description = $plan['description'];

        $razorpayKey = config('services.razorpay.key');
        $razorpaySecret = config('services.razorpay.secret');
        $api = new Api($razorpayKey, $razorpaySecret);

        try {
            // Amount is in paise for INR, so multiply by 100
            $orderData = [
                'receipt'         => 'rcptid_' . time(),
                'amount'          => $amount * 100, 
                'currency'        => 'INR',
                'payment_capture' => 1 // auto capture
            ];

            $razorpayOrder = $api->order->create($orderData);

            $payment = Payment::create([
                'user_id' => auth()->id(),
                'razorpay_order_id' => $razorpayOrder['id'],
                'amount' => $amount,
                'currency' => 'INR',
                'status' => 'created',
                'description' => $description,
            ]);

            return response()->json([
                'success' => true,
                'order_id' => $razorpayOrder['id'],
                'amount' => $amount,
                'currency' => 'INR',
                'payment_id' => $payment->id,
                'key' => $razorpayKey
            ]);

        } catch (\Exception $e) {
            Log::error('Razorpay order creation failed: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function verifyPayment(Request $request)
    {
        $request->validate([
            'razorpay_order_id' => 'required|string',
            'razorpay_payment_id' => 'required|string',
            'razorpay_signature' => 'required|string'
        ]);

        $api = new Api(config('services.razorpay.key'), config('services.razorpay.secret'));

        $attributes = [
            'razorpay_order_id' => $request->razorpay_order_id,
            'razorpay_payment_id' => $request->razorpay_payment_id,
            'razorpay_signature' => $request->razorpay_signature
        ];

        try {
            $api->utility->verifyPaymentSignature($attributes);
            
            // Signature is valid, update payment record
            $payment = Payment::where('razorpay_order_id', $request->razorpay_order_id)
                ->where('user_id', $request->user()->id)
                ->first();

            if (!$payment) {
                return response()->json(['success' => false, 'message' => 'Payment record not found'], 404);
            }

            if ($payment->status !== 'successful') {
                $payment->update([
                    'razorpay_payment_id' => $request->razorpay_payment_id,
                    'razorpay_signature' => $request->razorpay_signature,
                    'status' => 'successful'
                ]);

                $user = $request->user();
                $user->is_premium = 1;
                $user->save();
            }

            return response()->json(['success' => true, 'message' => 'Payment verified successfully']);

        } catch (\Exception $e) {
            Log::error('Razorpay signature verification failed: ' . $e->getMessage());
            
            $payment = Payment::where('razorpay_order_id', $request->razorpay_order_id)->first();
            if ($payment) {
                $payment->update(['status' => 'failed']);
            }

            return response()->json(['success' => false, 'message' => 'Payment verification failed'], 400);
        }
    }
}
