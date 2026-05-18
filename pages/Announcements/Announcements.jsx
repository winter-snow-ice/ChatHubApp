function Announcements() {
  _s();
  const [user, setUser] = useState(null);
  const { active: inspectActive } = useDevInspector(user);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const queryClient = useQueryClient();
  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {
    });
  }, []);
  const isAdmin = user?.role === "admin";
  const { data: announcements = [] } = useQuery({
    queryKey: ["announcements"],
    queryFn: () => base44.entities.Announcement.list("-created_date", 50),
    initialData: []
  });
  const visibleAnnouncements = announcements.filter((a) => {
    if (a.publish_at && new Date(a.publish_at) > /* @__PURE__ */ new Date()) return isAdmin;
    if (a.target_roles?.length > 0 && !isAdmin) {
      const userRole = user?.role || "user";
      const isPremium = user?.is_premium;
      const isMod = user?.is_moderator;
      const roles = ["user", userRole, isPremium ? "premium" : null, isMod ? "moderator" : null].filter(Boolean);
      return a.target_roles.some((r) => roles.includes(r));
    }
    return true;
  }).sort((a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0));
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
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
    }
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Announcement.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["announcements"] })
  });
  const pinMutation = useMutation({
    mutationFn: ({ id, is_pinned }) => base44.entities.Announcement.update(id, { is_pinned }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["announcements"] })
  });
  const handleEdit = (post) => {
    setForm({
      title: post.title,
      body: post.body,
      is_pinned: post.is_pinned || false,
      color: post.color || "default",
      target_roles: post.target_roles || [],
      publish_at: post.publish_at ? post.publish_at.substring(0, 16) : ""
    });
    setEditingId(post.id);
    setShowForm(true);
  };
  const toggleRole = (role) => {
    setForm((f) => ({
      ...f,
      target_roles: f.target_roles.includes(role) ? f.target_roles.filter((r) => r !== role) : [...f.target_roles, role]
    }));
  };
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-indigo-50 to-purple-50", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-4xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-8", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV(Megaphone, { className: "w-6 h-6 text-white" }, void 0, false, {
          fileName: "/app/src/pages/Announcements.jsx?raw=",
          lineNumber: 140,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Announcements.jsx?raw=",
          lineNumber: 139,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900 flex items-center gap-2", children: [
            "Announcements",
            /* @__PURE__ */ jsxDEV(InspectButton, { inspectId: "announcements-list", active: inspectActive }, void 0, false, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 145,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 143,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "Latest news and updates" }, void 0, false, {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 147,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Announcements.jsx?raw=",
          lineNumber: 142,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Announcements.jsx?raw=",
        lineNumber: 138,
        columnNumber: 11
      }, this),
      isAdmin && /* @__PURE__ */ jsxDEV(Button, { onClick: () => {
        setForm(emptyForm());
        setEditingId(null);
        setShowForm(!showForm);
      }, children: [
        /* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4 mr-2" }, void 0, false, {
          fileName: "/app/src/pages/Announcements.jsx?raw=",
          lineNumber: 152,
          columnNumber: 15
        }, this),
        "New Post"
      ] }, void 0, true, {
        fileName: "/app/src/pages/Announcements.jsx?raw=",
        lineNumber: 151,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Announcements.jsx?raw=",
      lineNumber: 137,
      columnNumber: 9
    }, this),
    isAdmin && showForm && /* @__PURE__ */ jsxDEV(Card, { className: "mb-8 border-indigo-200 shadow-lg", children: [
      /* @__PURE__ */ jsxDEV(CardHeader, { children: /* @__PURE__ */ jsxDEV(CardTitle, { children: editingId ? "Edit Announcement" : "Create Announcement" }, void 0, false, {
        fileName: "/app/src/pages/Announcements.jsx?raw=",
        lineNumber: 161,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Announcements.jsx?raw=",
        lineNumber: 160,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV(CardContent, { className: "space-y-4", children: [
        /* @__PURE__ */ jsxDEV(
          Input,
          {
            placeholder: "Title",
            value: form.title,
            onChange: (e) => setForm((f) => ({ ...f, title: e.target.value })),
            className: "text-lg font-semibold"
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 164,
            columnNumber: 15
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Textarea,
          {
            placeholder: "Content (Markdown supported)",
            value: form.body,
            onChange: (e) => setForm((f) => ({ ...f, body: e.target.value })),
            className: "min-h-[200px]"
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 170,
            columnNumber: 15
          },
          this
        ),
        /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxDEV("label", { className: "text-xs font-semibold text-gray-500 flex items-center gap-1", children: [
              /* @__PURE__ */ jsxDEV(Palette, { className: "w-3 h-3" }, void 0, false, {
                fileName: "/app/src/pages/Announcements.jsx?raw=",
                lineNumber: 181,
                columnNumber: 98
              }, this),
              " Color Theme"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 181,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV(Select, { value: form.color, onValueChange: (v) => setForm((f) => ({ ...f, color: v })), children: [
              /* @__PURE__ */ jsxDEV(SelectTrigger, { children: /* @__PURE__ */ jsxDEV(SelectValue, {}, void 0, false, {
                fileName: "/app/src/pages/Announcements.jsx?raw=",
                lineNumber: 184,
                columnNumber: 23
              }, this) }, void 0, false, {
                fileName: "/app/src/pages/Announcements.jsx?raw=",
                lineNumber: 183,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV(SelectContent, { children: COLOR_OPTIONS.map(
                (c) => /* @__PURE__ */ jsxDEV(SelectItem, { value: c.value, children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxDEV("div", { className: `w-3 h-3 rounded-full ${c.class}` }, void 0, false, {
                    fileName: "/app/src/pages/Announcements.jsx?raw=",
                    lineNumber: 190,
                    columnNumber: 29
                  }, this),
                  c.label
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Announcements.jsx?raw=",
                  lineNumber: 189,
                  columnNumber: 27
                }, this) }, c.value, false, {
                  fileName: "/app/src/pages/Announcements.jsx?raw=",
                  lineNumber: 188,
                  columnNumber: 21
                }, this)
              ) }, void 0, false, {
                fileName: "/app/src/pages/Announcements.jsx?raw=",
                lineNumber: 186,
                columnNumber: 21
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 182,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 180,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxDEV("label", { className: "text-xs font-semibold text-gray-500 flex items-center gap-1", children: [
              /* @__PURE__ */ jsxDEV(Clock, { className: "w-3 h-3" }, void 0, false, {
                fileName: "/app/src/pages/Announcements.jsx?raw=",
                lineNumber: 201,
                columnNumber: 98
              }, this),
              " Schedule (optional)"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 201,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV(
              Input,
              {
                type: "datetime-local",
                value: form.publish_at,
                onChange: (e) => setForm((f) => ({ ...f, publish_at: e.target.value }))
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/Announcements.jsx?raw=",
                lineNumber: 202,
                columnNumber: 19
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 200,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "space-y-1 md:col-span-2", children: [
            /* @__PURE__ */ jsxDEV("label", { className: "text-xs font-semibold text-gray-500 flex items-center gap-1", children: [
              /* @__PURE__ */ jsxDEV(Users, { className: "w-3 h-3" }, void 0, false, {
                fileName: "/app/src/pages/Announcements.jsx?raw=",
                lineNumber: 211,
                columnNumber: 98
              }, this),
              " Target Audience (empty = everyone)"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 211,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2 flex-wrap", children: ROLE_OPTIONS.map(
              (role) => /* @__PURE__ */ jsxDEV(
                Badge,
                {
                  onClick: () => toggleRole(role),
                  className: `cursor-pointer capitalize ${form.target_roles.includes(role) ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`,
                  children: role
                },
                role,
                false,
                {
                  fileName: "/app/src/pages/Announcements.jsx?raw=",
                  lineNumber: 214,
                  columnNumber: 19
                },
                this
              )
            ) }, void 0, false, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 212,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 210,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 md:col-span-2", children: [
            /* @__PURE__ */ jsxDEV(
              "input",
              {
                type: "checkbox",
                id: "pin-check",
                checked: form.is_pinned,
                onChange: (e) => setForm((f) => ({ ...f, is_pinned: e.target.checked })),
                className: "w-4 h-4 text-indigo-600"
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/Announcements.jsx?raw=",
                lineNumber: 227,
                columnNumber: 19
              },
              this
            ),
            /* @__PURE__ */ jsxDEV("label", { htmlFor: "pin-check", className: "text-sm text-gray-700 flex items-center gap-1 cursor-pointer", children: [
              /* @__PURE__ */ jsxDEV(Pin, { className: "w-3 h-3" }, void 0, false, {
                fileName: "/app/src/pages/Announcements.jsx?raw=",
                lineNumber: 235,
                columnNumber: 21
              }, this),
              " Pin this announcement to the top"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 234,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 226,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Announcements.jsx?raw=",
          lineNumber: 178,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "flex justify-end gap-2", children: [
          /* @__PURE__ */ jsxDEV(Button, { variant: "outline", onClick: () => {
            setShowForm(false);
            setEditingId(null);
          }, children: "Cancel" }, void 0, false, {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 241,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(Button, { onClick: () => saveMutation.mutate(), disabled: !form.title || !form.body || saveMutation.isPending, children: editingId ? "Save Changes" : "Post Announcement" }, void 0, false, {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 242,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Announcements.jsx?raw=",
          lineNumber: 240,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Announcements.jsx?raw=",
        lineNumber: 163,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Announcements.jsx?raw=",
      lineNumber: 159,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "space-y-6", children: [
      visibleAnnouncements.map(
        (post) => /* @__PURE__ */ jsxDEV("div", { className: "relative", children: [
          post.is_pinned && /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-1 text-xs text-indigo-500 font-semibold mb-1 ml-1", children: [
            /* @__PURE__ */ jsxDEV(Pin, { className: "w-3 h-3" }, void 0, false, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 255,
              columnNumber: 19
            }, this),
            " Pinned"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 254,
            columnNumber: 13
          }, this),
          post.publish_at && new Date(post.publish_at) > /* @__PURE__ */ new Date() && /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-1 text-xs text-yellow-600 font-semibold mb-1 ml-1", children: [
            /* @__PURE__ */ jsxDEV(Clock, { className: "w-3 h-3" }, void 0, false, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 260,
              columnNumber: 19
            }, this),
            " Scheduled: ",
            new Date(post.publish_at).toLocaleString()
          ] }, void 0, true, {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 259,
            columnNumber: 13
          }, this),
          isAdmin && /* @__PURE__ */ jsxDEV("div", { className: "absolute top-3 right-3 flex gap-1 z-10", children: [
            /* @__PURE__ */ jsxDEV(Button, { size: "icon", variant: "ghost", className: "h-7 w-7", onClick: () => handleEdit(post), children: /* @__PURE__ */ jsxDEV(Pencil, { className: "w-3 h-3" }, void 0, false, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 266,
              columnNumber: 21
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 265,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV(Button, { size: "icon", variant: "ghost", className: `h-7 w-7 ${post.is_pinned ? "text-indigo-600" : "text-gray-400"}`, onClick: () => pinMutation.mutate({ id: post.id, is_pinned: !post.is_pinned }), children: /* @__PURE__ */ jsxDEV(Pin, { className: "w-3 h-3" }, void 0, false, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 269,
              columnNumber: 21
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 268,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV(Button, { size: "icon", variant: "ghost", className: "h-7 w-7 text-red-400 hover:text-red-600", onClick: () => {
              if (confirm("Delete announcement?")) deleteMutation.mutate(post.id);
            }, children: /* @__PURE__ */ jsxDEV(Trash2, { className: "w-3 h-3" }, void 0, false, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 272,
              columnNumber: 21
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 271,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Announcements.jsx?raw=",
            lineNumber: 264,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV(
            AnnouncementItem,
            {
              post,
              isAdmin,
              onDelete: (id) => {
                if (confirm("Delete announcement?")) deleteMutation.mutate(id);
              }
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Announcements.jsx?raw=",
              lineNumber: 276,
              columnNumber: 15
            },
            this
          )
        ] }, post.id, true, {
          fileName: "/app/src/pages/Announcements.jsx?raw=",
          lineNumber: 252,
          columnNumber: 11
        }, this)
      ),
      visibleAnnouncements.length === 0 && /* @__PURE__ */ jsxDEV("div", { className: "text-center py-12 text-gray-500", children: "No announcements yet." }, void 0, false, {
        fileName: "/app/src/pages/Announcements.jsx?raw=",
        lineNumber: 284,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Announcements.jsx?raw=",
      lineNumber: 250,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Announcements.jsx?raw=",
    lineNumber: 136,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Announcements.jsx?raw=",
    lineNumber: 135,
    columnNumber: 5
  }, this);
}