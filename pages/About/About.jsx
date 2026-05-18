function About() {
  _s();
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
        const [users, contents] = await Promise.all(
          [
            base44.entities.User.list(),
            base44.entities.PageContent.filter({ page_key: "about_owner" }).catch(() => [])
          ]
        );
        const admin = users.find((u) => u.role === "admin");
        setOwner(admin);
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
  if (pageData === null) {
    return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Loader2, { className: "w-8 h-8 animate-spin text-purple-500" }, void 0, false, {
      fileName: "/app/src/pages/About.jsx?raw=",
      lineNumber: 95,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/About.jsx?raw=",
      lineNumber: 94,
      columnNumber: 7
    }, this);
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-3xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/90 backdrop-blur-sm shadow-2xl border-0 overflow-hidden mb-8", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "h-32 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 relative", children: [
        owner?.banner_url && /* @__PURE__ */ jsxDEV("img", { src: owner.banner_url, alt: "Banner", className: "w-full h-full object-cover absolute inset-0" }, void 0, false, {
          fileName: "/app/src/pages/About.jsx?raw=",
          lineNumber: 108,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "absolute inset-0 bg-gradient-to-r from-purple-500/60 via-pink-500/60 to-indigo-500/60" }, void 0, false, {
          fileName: "/app/src/pages/About.jsx?raw=",
          lineNumber: 110,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/About.jsx?raw=",
        lineNumber: 106,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(CardContent, { className: "p-8 -mt-16 relative", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-end gap-5 mb-6", children: [
          owner?.profile_picture_url ? /* @__PURE__ */ jsxDEV(
            "img",
            {
              src: owner.profile_picture_url,
              alt: owner.full_name,
              className: "w-24 h-24 rounded-2xl object-cover shadow-xl border-4 border-white"
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/About.jsx?raw=",
              lineNumber: 115,
              columnNumber: 15
            },
            this
          ) : /* @__PURE__ */ jsxDEV("div", { className: "w-24 h-24 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center shadow-xl border-4 border-white text-4xl", children: "👑" }, void 0, false, {
            fileName: "/app/src/pages/About.jsx?raw=",
            lineNumber: 121,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "pb-2", children: [
            /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900", children: owner?.username || owner?.full_name || "The Owner" }, void 0, false, {
              fileName: "/app/src/pages/About.jsx?raw=",
              lineNumber: 126,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 mt-1 flex-wrap", children: [
              /* @__PURE__ */ jsxDEV(Badge, { className: "bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0", children: [
                /* @__PURE__ */ jsxDEV(Shield, { className: "w-3 h-3 mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/About.jsx?raw=",
                  lineNumber: 129,
                  columnNumber: 21
                }, this),
                " Founder & Admin"
              ] }, void 0, true, {
                fileName: "/app/src/pages/About.jsx?raw=",
                lineNumber: 128,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(Badge, { className: "bg-amber-100 text-amber-800", children: [
                /* @__PURE__ */ jsxDEV(Star, { className: "w-3 h-3 mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/About.jsx?raw=",
                  lineNumber: 132,
                  columnNumber: 21
                }, this),
                " Site Owner"
              ] }, void 0, true, {
                fileName: "/app/src/pages/About.jsx?raw=",
                lineNumber: 131,
                columnNumber: 19
              }, this),
              owner?.is_premium && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-yellow-100 text-yellow-800", children: [
                /* @__PURE__ */ jsxDEV(Trophy, { className: "w-3 h-3 mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/About.jsx?raw=",
                  lineNumber: 136,
                  columnNumber: 23
                }, this),
                " Premium"
              ] }, void 0, true, {
                fileName: "/app/src/pages/About.jsx?raw=",
                lineNumber: 135,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/About.jsx?raw=",
              lineNumber: 127,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/About.jsx?raw=",
            lineNumber: 125,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/About.jsx?raw=",
          lineNumber: 113,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "mb-6", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-2", children: [
            /* @__PURE__ */ jsxDEV("h2", { className: "font-semibold text-gray-700", children: "About Me" }, void 0, false, {
              fileName: "/app/src/pages/About.jsx?raw=",
              lineNumber: 146,
              columnNumber: 17
            }, this),
            isAdmin && !editing && /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "outline", onClick: () => setEditing(true), children: [
              /* @__PURE__ */ jsxDEV(Edit, { className: "w-3 h-3 mr-1" }, void 0, false, {
                fileName: "/app/src/pages/About.jsx?raw=",
                lineNumber: 149,
                columnNumber: 21
              }, this),
              " Edit"
            ] }, void 0, true, {
              fileName: "/app/src/pages/About.jsx?raw=",
              lineNumber: 148,
              columnNumber: 17
            }, this),
            isAdmin && editing && /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsxDEV(Button, { size: "sm", onClick: handleSave, disabled: saving, className: "bg-purple-600 hover:bg-purple-700", children: [
                saving ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-3 h-3 animate-spin mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/About.jsx?raw=",
                  lineNumber: 155,
                  columnNumber: 33
                }, this) : /* @__PURE__ */ jsxDEV(Save, { className: "w-3 h-3 mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/About.jsx?raw=",
                  lineNumber: 155,
                  columnNumber: 85
                }, this),
                " Save"
              ] }, void 0, true, {
                fileName: "/app/src/pages/About.jsx?raw=",
                lineNumber: 154,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "outline", onClick: () => {
                setEditing(false);
                setEditForm({ about_me: pageData?.about_me || "", platform_desc: pageData?.platform_desc || "" });
              }, children: /* @__PURE__ */ jsxDEV(X, { className: "w-3 h-3" }, void 0, false, {
                fileName: "/app/src/pages/About.jsx?raw=",
                lineNumber: 158,
                columnNumber: 23
              }, this) }, void 0, false, {
                fileName: "/app/src/pages/About.jsx?raw=",
                lineNumber: 157,
                columnNumber: 21
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/About.jsx?raw=",
              lineNumber: 153,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/About.jsx?raw=",
            lineNumber: 145,
            columnNumber: 15
          }, this),
          editing ? /* @__PURE__ */ jsxDEV(
            Textarea,
            {
              value: editForm.about_me,
              onChange: (e) => setEditForm({ ...editForm, about_me: e.target.value }),
              rows: 4,
              placeholder: "Write something about yourself...",
              className: "text-gray-700"
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/About.jsx?raw=",
              lineNumber: 164,
              columnNumber: 15
            },
            this
          ) : /* @__PURE__ */ jsxDEV("p", { className: "text-gray-700 text-lg leading-relaxed", children: aboutMe }, void 0, false, {
            fileName: "/app/src/pages/About.jsx?raw=",
            lineNumber: 172,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/About.jsx?raw=",
          lineNumber: 144,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-3 gap-4", children: [
          { icon: Users, label: "Community Builder", color: "text-purple-600", bg: "bg-purple-50" },
          { icon: Trophy, label: "Chess Enthusiast", color: "text-amber-600", bg: "bg-amber-50" },
          { icon: Heart, label: "Community First", color: "text-pink-600", bg: "bg-pink-50" }
        ].map(
          ({ icon: Icon, label, color, bg }) => /* @__PURE__ */ jsxDEV("div", { className: `${bg} rounded-xl p-4 text-center`, children: [
            /* @__PURE__ */ jsxDEV(Icon, { className: `w-6 h-6 ${color} mx-auto mb-2` }, void 0, false, {
              fileName: "/app/src/pages/About.jsx?raw=",
              lineNumber: 183,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV("p", { className: "text-sm font-medium text-gray-700", children: label }, void 0, false, {
              fileName: "/app/src/pages/About.jsx?raw=",
              lineNumber: 184,
              columnNumber: 19
            }, this)
          ] }, label, true, {
            fileName: "/app/src/pages/About.jsx?raw=",
            lineNumber: 182,
            columnNumber: 15
          }, this)
        ) }, void 0, false, {
          fileName: "/app/src/pages/About.jsx?raw=",
          lineNumber: 176,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/About.jsx?raw=",
        lineNumber: 112,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/About.jsx?raw=",
      lineNumber: 105,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/90 backdrop-blur-sm shadow-lg border-0 mb-6", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-8", children: [
      /* @__PURE__ */ jsxDEV("h2", { className: "text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2", children: [
        /* @__PURE__ */ jsxDEV(MessageCircle, { className: "w-6 h-6 text-indigo-500" }, void 0, false, {
          fileName: "/app/src/pages/About.jsx?raw=",
          lineNumber: 195,
          columnNumber: 15
        }, this),
        "About ChatHub"
      ] }, void 0, true, {
        fileName: "/app/src/pages/About.jsx?raw=",
        lineNumber: 194,
        columnNumber: 13
      }, this),
      editing ? /* @__PURE__ */ jsxDEV(
        Textarea,
        {
          value: editForm.platform_desc,
          onChange: (e) => setEditForm({ ...editForm, platform_desc: e.target.value }),
          rows: 5,
          placeholder: "Describe the platform...",
          className: "text-gray-700"
        },
        void 0,
        false,
        {
          fileName: "/app/src/pages/About.jsx?raw=",
          lineNumber: 199,
          columnNumber: 13
        },
        this
      ) : /* @__PURE__ */ jsxDEV("p", { className: "text-gray-700 leading-relaxed", children: platformDesc }, void 0, false, {
        fileName: "/app/src/pages/About.jsx?raw=",
        lineNumber: 207,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/About.jsx?raw=",
      lineNumber: 193,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/About.jsx?raw=",
      lineNumber: 192,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/90 backdrop-blur-sm shadow-lg border-0", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-8", children: [
      /* @__PURE__ */ jsxDEV("h2", { className: "text-2xl font-bold text-gray-900 mb-4", children: "Platform Features" }, void 0, false, {
        fileName: "/app/src/pages/About.jsx?raw=",
        lineNumber: 215,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "grid md:grid-cols-2 gap-3", children: [
        "💬 Live Chat Rooms",
        "♟️ Chess TV & Play",
        "🏆 Team Tournaments",
        "📢 Community Announcements",
        "🎵 Music Sharing",
        "🎬 Video Library",
        "💌 Private Messaging",
        "🤖 AI Assistant",
        "👥 Groups & Teams",
        "🏅 Achievements & Badges",
        "🎁 Giveaways",
        "🛡️ Active Moderation"
      ].map(
        (f) => /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-2 text-sm font-medium text-gray-700", children: f }, f, false, {
          fileName: "/app/src/pages/About.jsx?raw=",
          lineNumber: 223,
          columnNumber: 15
        }, this)
      ) }, void 0, false, {
        fileName: "/app/src/pages/About.jsx?raw=",
        lineNumber: 216,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/About.jsx?raw=",
      lineNumber: 214,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/About.jsx?raw=",
      lineNumber: 213,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/About.jsx?raw=",
    lineNumber: 102,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/About.jsx?raw=",
    lineNumber: 101,
    columnNumber: 5
  }, this);
}