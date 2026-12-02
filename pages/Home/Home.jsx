import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle, Users, Crown, Lock, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const auth = await base44.auth.isAuthenticated();
      setIsAuthenticated(auth);
      if (auth) {
        navigate(createPageUrl("Chat"));
      }
    };
    checkAuth();
  }, [navigate]);

  if (isAuthenticated === null) {
    return <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50" />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-purple-600 via-pink-500 to-blue-600">
      <Card className="max-w-md w-full bg-white/95 backdrop-blur-xl shadow-2xl">
        <CardContent className="p-8 text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mx-auto mb-6 flex items-center justify-center shadow-lg">
            <MessageCircle className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Welcome to ChatHub</h1>
          <p className="text-gray-600 mb-8">Connect, chat, and engage with your community</p>

          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Community Chat</p>
                <p className="text-sm text-gray-500">Join the conversation</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Crown className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Premium Features</p>
                <p className="text-sm text-gray-500">Exclusive perks & badges</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-pink-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Achievements</p>
                <p className="text-sm text-gray-500">Level up & earn rewards</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => base44.auth.redirectToLogin(window.location.origin)}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-6 text-lg shadow-lg"
            >
              <Lock className="w-5 h-5 mr-2" />
              Login or Sign Up
            </Button>
            <p className="text-xs text-gray-500">Create an account to access ChatHub</p>
          </div>

          {/* Product Hunt Widget */}
          <div className="mt-6 border border-gray-200 rounded-xl p-4 bg-gray-50 flex items-center gap-3">
            <img
              alt="ChathubApp"
              src="https://ph-files.imgix.net/561c4824-b795-4c94-99ea-5a3d04173dd4.png?auto=format&fit=crop&w=80&h=80"
              className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
            />
            <div className="flex-1 min-w-0 text-left">
              <h3 className="font-semibold text-gray-900 text-base truncate">ChathubApp</h3>
              <p className="text-sm text-gray-500 leading-snug line-clamp-2">A wonderful chatty place</p>
            </div>
            <a
              href="https://www.producthunt.com/products/chathubapp?embed=true&utm_source=embed&utm_medium=post_embed"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 inline-flex items-center gap-1 px-3 py-2 bg-[#FF6154] text-white rounded-lg text-xs font-semibold hover:bg-[#e55548] transition-colors"
            >
              Product Hunt →
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}