import React, { useState, useEffect } from "react";
import { InspectButton, useDevInspector } from "@/components/devtester/DevInspector";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Megaphone, Plus, Pin, Clock, Users, Palette, Pencil, Trash2 } from "lucide-react";
import AnnouncementItem from "../components/announcements/AnnouncementItem";

const COLOR_OPTIONS = [
  { value: "default", label: "Default", class: "bg-indigo-500" },
  { value: "info",    label: "Info",    class: "bg-blue-500" },
  { value: "success", label: "Success", class: "bg-green-500" },
  { value: "warning", label: "Warning", class: "bg-yellow-500" },
  { value: "danger",  label: "Danger",  class: "bg-red-500" },
];

const ROLE_OPTIONS = ["admin", "user", "moderator", "premium"];

const emptyForm = () => ({
  title: "",
  body: "",
  is_pinned: false,
  is_dismissable: false,
  color: "default",
  target_roles: [],
  publish_at: "",
});

export default function Announcements() {
  const [user, setUser] = useState(null);
  const { active: inspectActive } = useDevInspector(user);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [sharedId, setSharedId] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  // A shared announcement link carries the announcement id.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id) setSharedId(id);
  }, []);

  const showAll = () => {
    setSharedId(null);
    window.history.replaceState({}, "", window.location.pathname);
  };

  const isAdmin = user?.role === 'admin';

  const { data: announcements = [] } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => base44.entities.Announcement.list('-created_date', 50),
    initialData: []
  });

  // Filter: show pinned first, respect publish_at, respect target_roles, hide dismissed
  const visibleAnnouncements = announcements
    .filter(a => {
      if (a.publish_at && new Date(a.publish_at) > new Date()) return isAdmin;
      if (a.target_roles?.length > 0 && !isAdmin) {
        const userRole = user?.role || 'user';
        const isPremium = user?.is_premium;
        const isMod = user?.is_moderator;
        const roles = ['user', userRole, isPremium ? 'premium' : null, isMod ? 'moderator' : null].filter(Boolean);
        if (!a.target_roles.some(r => roles.includes(r))) return false;
      }
      // Hide dismissed announcements for the current user (not for admins)
      if (!isAdmin && a.is_dismissable && user?.id && (a.dismissed_by || []).includes(user.id)) return false;
      if (sharedId && a.id !== sharedId) return false;
      return true;
    })
    .sort((a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0));

  const saveMutation = useMutation({
    mutationFn: () => {
      const data = { ...form };
      if (!data.publish_at) delete data.publish_at;
      if (editingId) return base44.entities.Announcement.update(editingId, data);
      return base44.entities.Announcement.create(data);
    },
    onSuccess: () => {
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm());
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Announcement.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['announcements'] })
  });

  const pinMutation = useMutation({
    mutationFn: ({ id, is_pinned }) => base44.entities.Announcement.update(id, { is_pinned }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['announcements'] })
  });

  const handleEdit = (post) => {
    setForm({
      title: post.title,
      body: post.body,
      is_pinned: post.is_pinned || false,
      is_dismissable: post.is_dismissable || false,
      color: post.color || "default",
      target_roles: post.target_roles || [],
      publish_at: post.publish_at ? post.publish_at.substring(0, 16) : "",
    });
    setEditingId(post.id);
    setShowForm(true);
  };

  const toggleRole = (role) => {
    setForm(f => ({
      ...f,
      target_roles: f.target_roles.includes(role)
        ? f.target_roles.filter(r => r !== role)
        : [...f.target_roles, role]
    }));
  };

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg">
              <Megaphone className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                Announcements
                <InspectButton inspectId="announcements-list" active={inspectActive} />
              </h1>
              <p className="text-gray-500">Latest news and updates</p>
            </div>
          </div>
          {isAdmin && (
            <Button onClick={() => { setForm(emptyForm()); setEditingId(null); setShowForm(!showForm); }}>
              <Plus className="w-4 h-4 mr-2" />
              New Post
            </Button>
          )}
        </div>

        {isAdmin && showForm && (
          <Card className="mb-8 border-indigo-200 shadow-lg">
            <CardHeader>
              <CardTitle>{editingId ? "Edit Announcement" : "Create Announcement"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input 
                placeholder="Title" 
                value={form.title} 
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="text-lg font-semibold"
              />
              <Textarea 
                placeholder="Content (Markdown supported)" 
                value={form.body} 
                onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                className="min-h-[200px]"
              />

              {/* Admin Options Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                {/* Color */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 flex items-center gap-1"><Palette className="w-3 h-3" /> Color Theme</label>
                  <Select value={form.color} onValueChange={v => setForm(f => ({ ...f, color: v }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COLOR_OPTIONS.map(c => (
                        <SelectItem key={c.value} value={c.value}>
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full ${c.class}`} />
                            {c.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Schedule */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3" /> Schedule (optional)</label>
                  <Input 
                    type="datetime-local"
                    value={form.publish_at}
                    onChange={e => setForm(f => ({ ...f, publish_at: e.target.value }))}
                  />
                </div>

                {/* Target Roles */}
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-semibold text-gray-500 flex items-center gap-1"><Users className="w-3 h-3" /> Target Audience (empty = everyone)</label>
                  <div className="flex gap-2 flex-wrap">
                    {ROLE_OPTIONS.map(role => (
                      <Badge
                        key={role}
                        onClick={() => toggleRole(role)}
                        className={`cursor-pointer capitalize ${form.target_roles.includes(role) ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                        {role}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Pin */}
                <div className="flex items-center gap-2 md:col-span-2">
                  <input
                    type="checkbox"
                    id="pin-check"
                    checked={form.is_pinned}
                    onChange={e => setForm(f => ({ ...f, is_pinned: e.target.checked }))}
                    className="w-4 h-4 text-indigo-600"
                  />
                  <label htmlFor="pin-check" className="text-sm text-gray-700 flex items-center gap-1 cursor-pointer">
                    <Pin className="w-3 h-3" /> Pin this announcement to the top
                  </label>
                </div>

                {/* Dismissable */}
                <div className="flex items-center gap-2 md:col-span-2">
                  <input
                    type="checkbox"
                    id="dismissable-check"
                    checked={form.is_dismissable}
                    onChange={e => setForm(f => ({ ...f, is_dismissable: e.target.checked }))}
                    className="w-4 h-4 text-indigo-600"
                  />
                  <label htmlFor="dismissable-check" className="text-sm text-gray-700 flex items-center gap-1 cursor-pointer">
                    <span>✕</span> Allow users to dismiss this announcement
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => { setShowForm(false); setEditingId(null); }}>Cancel</Button>
                <Button onClick={() => saveMutation.mutate()} disabled={!form.title || !form.body || saveMutation.isPending}>
                  {editingId ? "Save Changes" : "Post Announcement"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {sharedId && (
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
            <p className="text-sm text-indigo-800">Showing a shared announcement.</p>
            <button onClick={showAll} className="text-sm font-semibold text-indigo-600 hover:underline">
              Show all announcements
            </button>
          </div>
        )}

        <div className="space-y-6">
          {visibleAnnouncements.map(post => (
            <div key={post.id} className="relative">
              {post.is_pinned && (
                <div className="flex items-center gap-1 text-xs text-indigo-500 font-semibold mb-1 ml-1">
                  <Pin className="w-3 h-3" /> Pinned
                </div>
              )}
              {post.publish_at && new Date(post.publish_at) > new Date() && (
                <div className="flex items-center gap-1 text-xs text-yellow-600 font-semibold mb-1 ml-1">
                  <Clock className="w-3 h-3" /> Scheduled: {new Date(post.publish_at).toLocaleString()}
                </div>
              )}
              {isAdmin && (
                <div className="absolute top-3 right-3 flex gap-1 z-10">
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleEdit(post)}>
                    <Pencil className="w-3 h-3" />
                  </Button>
                  <Button size="icon" variant="ghost" className={`h-7 w-7 ${post.is_pinned ? 'text-indigo-600' : 'text-gray-400'}`} onClick={() => pinMutation.mutate({ id: post.id, is_pinned: !post.is_pinned })}>
                    <Pin className="w-3 h-3" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-red-400 hover:text-red-600" onClick={() => { if(confirm('Delete announcement?')) deleteMutation.mutate(post.id); }}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              )}
              <AnnouncementItem 
                post={post}
                isAdmin={isAdmin}
                userId={user?.id}
                onDelete={(id) => { if(confirm('Delete announcement?')) deleteMutation.mutate(id); }}
              />
            </div>
          ))}
          {visibleAnnouncements.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No announcements yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}