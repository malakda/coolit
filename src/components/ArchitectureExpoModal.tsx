import React from 'react';
import { Database, Layers, Smartphone, Terminal, X } from 'lucide-react';

interface ArchitectureExpoModalProps {
  onClose: () => void;
}

export const ArchitectureExpoModal: React.FC<ArchitectureExpoModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[88vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-5 border-b border-[#161514]/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#161514]">
              COOLIT Screen Map, Database Plan &amp; Expo Go LAN Guide
            </h2>
            <p className="text-xs text-[#161514]/60">
              Native Expo project scaffolded in /mobile-expo alongside the live full-stack preview
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl hover:bg-[#F3F1ED] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-xs">
          {/* Expo Go Honesty & LAN Instructions */}
          <div className="p-4 rounded-2xl bg-[#161514] text-white space-y-2.5">
            <div className="flex items-center gap-2 text-[#F4A236] font-bold">
              <Smartphone className="w-4 h-4" />
              <span>Testing on Physical Phone with Expo Go (LAN QR Code)</span>
            </div>
            <p className="text-white/80 leading-relaxed">
              This live preview runs inside a remote Google Cloud Run container on port 3000, so it is not on your home Wi-Fi subnet and cannot start a local LAN Expo QR tunnel directly from the cloud sandbox. The complete React Native Expo source project is included in{' '}
              <code className="text-[#F4A236]">/mobile-expo</code>. Run these commands on your computer (connected to the same Wi-Fi as your phone):
            </p>
            <div className="p-3 rounded-xl bg-black/50 font-mono text-[11px] text-emerald-300 space-y-1">
              <p className="flex items-center gap-1.5 text-white/60">
                <Terminal className="w-3.5 h-3.5" /> Terminal on your Mac / Windows / Linux PC:
              </p>
              <p>cd mobile-expo &amp;&amp; npm install</p>
              <p>npx expo start --lan</p>
            </div>
            <p className="text-white/75">
              <strong>Where the QR code is displayed:</strong> Right in your local terminal output immediately below <code className="text-[#F4A236]">Metro waiting on exp://192.168.x.x:8081</code>. Scan it with the iOS Camera app or Android Expo Go app.
            </p>
          </div>

          {/* Screen Map */}
          <div className="p-4 rounded-2xl bg-[#FAFAF8] border border-[#161514]/10 space-y-2">
            <h3 className="font-display text-sm font-bold flex items-center gap-2 text-[#161514]">
              <Layers className="w-4 h-4 text-[#E85D2C]" /> 1. Mobile Screen Map
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#161514]/80">
              <div className="p-2.5 rounded-xl bg-white border border-[#161514]/8">
                <strong>Auth Stack:</strong> Login · Role Sign-Up (Customer / Cook) · Forgot Password · GDPR &amp; Terms
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-[#161514]/8">
                <strong>Customer Tabs:</strong> Map Home + Bottom Sheet · 8-Step Request Wizard · Live Offers &amp; Counter (3 rounds, 10m timer) · Orders + Map + Photo Chat · Profile
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-[#161514]/8">
                <strong>Cook Space Tabs:</strong> Online/Offline Live Feed · Offer Composer · Order Stage Stepper + Grocery Receipt + Price Change · Calendar &amp; Earnings
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-[#161514]/8">
                <strong>Admin Panel:</strong> Cook ID &amp; HACCP Approval · Commission (15%) &amp; Service Fee (€0.30) · Disputes &amp; Stripe Refunds · Users
              </div>
            </div>
          </div>

          {/* Database Plan */}
          <div className="p-4 rounded-2xl bg-[#FAFAF8] border border-[#161514]/10 space-y-2">
            <h3 className="font-display text-sm font-bold flex items-center gap-2 text-[#161514]">
              <Database className="w-4 h-4 text-[#E85D2C]" /> 2. Database Plan
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono text-[#161514]/80">
              <p><strong>users:</strong> id, role, email, city, lat/lng, diet[], allergies[], verificationStatus, isOnline</p>
              <p><strong>meal_requests:</strong> id, customerId, dishName, serviceType, ingredientMode, offeredPrice, status, exactAddress(gated)</p>
              <p><strong>offers:</strong> id, requestId, cookId, cookingPrice, groceryCost, ingredientBreakdown[], counterRound(0..3), expiresAt(10m)</p>
              <p><strong>orders:</strong> id, status(accepted..completed), stripePaymentIntentId, paymentStatus(held/released), commissionAmount, receiptUrl, messages[], ratings</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
