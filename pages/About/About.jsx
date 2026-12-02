import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Shield, Trophy, Users, MessageCircle, Star, Heart, Edit, Save, X, Loader2 } from "lucide-react";

export default function About() {
  const [user, setUser] = useState(null);
  const [owner, setOwner] = useState(null);
  const [pageData, setPageData] = useState(null);
  const [pageRecord, setPageRecord] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ about_me: "", platform_desc: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const me = await base44.auth.me().catch(() => null);
        setUser(me);

        const [users, contents] = await Promise.all([
          base44.entities.User.list().catch(() => []),
          base44.entities.PageContent.filter({ page_key: "about_owner" }).catch(() => []),
        ]);
        const admin = users.find(u => u.role === "admin");
        setOwner(admin || null);

        if (contents && contents.length > 0) {
          setPageRecord(contents[0]);
          try {
            const parsed = JSON.parse(contents[0].content);
            setPageData(parsed);
            setEditForm({ about_me: parsed.about_me || "", platform_desc: parsed.platform_desc || "" });
          } catch (e) {
            setPageData({});
          }
        } else {
          setPageData({});
        }
      } catch (e) {
        setPageData({});
      }
    };
    load();
  }, []);

  const isAdmin = user?.role === "admin";

  const handleSave = async () => {
    setSaving(true);
    const content = JSON.stringify(editForm);
    if (pageRecord) {
      await base44.entities.PageContent.update(pageRecord.id, { content });
      setPageRecord({ ...pageRecord, content });
    } else {
      const created = await base44.entities.PageContent.create({ page_key: "about_owner", title: "About", content });
      setPageRecord(created);
    }
    setPageData(editForm);
    setEditing(false);
    setSaving(false);
  };

  const aboutMe = pageData?.about_me || "Welcome to ChatHub — a community built for chess lovers and friends. Feel free to say hi!";
  const platformDesc = pageData?.platform_desc || "ChatHub is a fully-featured community platform for chess players and enthusiasts. Built with fair play, safety, and great user experience in mind.";

  // Only show loading if BOTH are still null (i.e. load hasn't completed at all)
  if (pageData === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50">
      <div className="max-w-3xl mx-auto">

        {/* Owner Hero Card */}
        <Card className="bg-white/90 backdrop-blur-sm shadow-2xl border-0 overflow-hidden mb-8">
          <div className="h-32 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 relative">
            {owner?.banner_url && (
              <img src={owner.banner_url} alt="Banner" className="w-full h-full object-cover absolute inset-0" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/60 via-pink-500/60 to-indigo-500/60" />
          </div>
          <CardContent className="p-8 -mt-16 relative">
            <div className="flex items-end gap-5 mb-6">
              {owner?.profile_picture_url ? (
                <img
                  src={owner.profile_picture_url}
                  alt={owner.full_name}
                  className="w-24 h-24 rounded-2xl object-cover shadow-xl border-4 border-white"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center shadow-xl border-4 border-white text-4xl">
                  👑
                </div>
              )}
              <div className="pb-2">
                <h1 className="text-3xl font-bold text-gray-900">{owner?.username || owner?.full_name || "The Owner"}</h1>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
                    <Shield className="w-3 h-3 mr-1" /> Founder & Admin
                  </Badge>
                  <Badge className="bg-amber-100 text-amber-800">
                    <Star className="w-3 h-3 mr-1" /> Site Owner
                  </Badge>
                  {owner?.is_premium && (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      <Trophy className="w-3 h-3 mr-1" /> Premium
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* About Me section — editable */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-gray-700">About Me</h2>
                {isAdmin && !editing && (
                  <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
                    <Edit className="w-3 h-3 mr-1" /> Edit
                  </Button>
                )}
                {isAdmin && editing && (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSave} disabled={saving} className="bg-purple-600 hover:bg-purple-700">
                      {saving ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Save className="w-3 h-3 mr-1" />} Save
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => { setEditing(false); setEditForm({ about_me: pageData?.about_me || "", platform_desc: pageData?.platform_desc || "" }); }}>
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>
              {editing ? (
                <Textarea
                  value={editForm.about_me}
                  onChange={e => setEditForm({ ...editForm, about_me: e.target.value })}
                  rows={4}
                  placeholder="Write something about yourself..."
                  className="text-gray-700"
                />
              ) : (
                <p className="text-gray-700 text-lg leading-relaxed">{aboutMe}</p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Users, label: "Community Builder", color: "text-purple-600", bg: "bg-purple-50" },
                { icon: Trophy, label: "Chess Enthusiast", color: "text-amber-600", bg: "bg-amber-50" },
                { icon: Heart, label: "Community First", color: "text-pink-600", bg: "bg-pink-50" },
              ].map(({ icon: Icon, label, color, bg }) => (
                <div key={label} className={`${bg} rounded-xl p-4 text-center`}>
                  <Icon className={`w-6 h-6 ${color} mx-auto mb-2`} />
                  <p className="text-sm font-medium text-gray-700">{label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* About the Platform — editable */}
        <Card className="bg-white/90 backdrop-blur-sm shadow-lg border-0 mb-6">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MessageCircle className="w-6 h-6 text-indigo-500" />
              About ChatHub
            </h2>
            {editing ? (
              <Textarea
                value={editForm.platform_desc}
                onChange={e => setEditForm({ ...editForm, platform_desc: e.target.value })}
                rows={5}
                placeholder="Describe the platform..."
                className="text-gray-700"
              />
            ) : (
              <p className="text-gray-700 leading-relaxed">{platformDesc}</p>
            )}
          </CardContent>
        </Card>

        {/* Features */}
        <Card className="bg-white/90 backdrop-blur-sm shadow-lg border-0">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Platform Features</h2>
            <div className="grid md:grid-cols-2 gap-3">
              {[
                "💬 Live Chat Rooms", "♟️ Chess TV & Play", "🏆 Team Tournaments",
                "📢 Community Announcements", "🎵 Music Sharing", "🎬 Video Library",
                "💌 Private Messaging", "🤖 AI Assistant", "👥 Groups & Teams",
                "🏅 Achievements & Badges", "🎁 Giveaways", "🛡️ Active Moderation",
              ].map(f => (
                <div key={f} className="flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-2 text-sm font-medium text-gray-700">
                  {f}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}