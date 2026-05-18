function Reputation() {
  _s();
  const [currentUser, setCurrentUser] = useState(null);
  const [userLoaded, setUserLoaded] = useState(false);
  const [giveRepOpen, setGiveRepOpen] = useState(false);
  const [repForm, setRepForm] = useState({ user_id: "", points: 10, reason: "", type: "helpful_comment" });
  const [filter, setFilter] = useState("all");
  const queryClient = useQueryClient();
  React.useEffect(() => {
    base44.auth.me().then((u) => {
      setCurrentUser(u);
      setUserLoaded(true);
    });
  }, []);
  const { data: users = [] } = useQuery({ queryKey: ["users"], queryFn: () => base44.entities.User.list() });
  const { data: events = [] } = useQuery({ queryKey: ["rep_events"], queryFn: () => base44.entities.ReputationEvent.list("-created_date", 100) });
  const isAdmin = currentUser?.role === "admin" || currentUser?.is_moderator;
  const giveRep = useMutation({
    mutationFn: async (data) => {
      const targetUser = users.find((u) => u.id === data.user_id);
      await base44.entities.ReputationEvent.create({
        user_id: data.user_id,
        user_name: targetUser?.username || targetUser?.full_name || "",
        points: Number(data.points),
        reason: data.reason,
        type: data.type,
        given_by_id: currentUser.id,
        given_by_name: currentUser.username || currentUser.full_name
      });
      const newRep = (targetUser?.reputation || 0) + Number(data.points);
      await base44.entities.User.update(data.user_id, { reputation: newRep });
      await base44.entities.Notification.create({
        user_id: data.user_id,
        type: "system",
        title: `⭐ +${data.points} Reputation!`,
        message: `${currentUser.username || currentUser.full_name} gave you ${data.points} reputation points. Reason: ${data.reason}`
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rep_events"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setGiveRepOpen(false);
      setRepForm({ user_id: "", points: 10, reason: "", type: "helpful_comment" });
    }
  });
  const leaderboard = [...users].filter((u) => (u.reputation || 0) > 0).sort((a, b) => (b.reputation || 0) - (a.reputation || 0));
  const filteredEvents = filter === "all" ? events : events.filter((e) => e.type === filter);
  const myEvents = events.filter((e) => e.user_id === currentUser?.id);
  if (!userLoaded) return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Loader2, { className: "w-6 h-6 animate-spin text-purple-500" }, void 0, false, {
    fileName: "/app/src/pages/Reputation.jsx?raw=",
    lineNumber: 113,
    columnNumber: 90
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Reputation.jsx?raw=",
    lineNumber: 113,
    columnNumber: 27
  }, this);
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "max-w-6xl mx-auto", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-8 flex-wrap gap-4", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "w-12 h-12 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV(Trophy, { className: "w-7 h-7 text-white" }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 121,
            columnNumber: 15
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 120,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("div", { children: [
            /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900", children: "Reputation" }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 124,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "Earn points for helpful interactions" }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 125,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 123,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 119,
          columnNumber: 11
        }, this),
        isAdmin && /* @__PURE__ */ jsxDEV(Button, { onClick: () => setGiveRepOpen(true), className: "bg-gradient-to-r from-yellow-400 to-amber-500 text-white hover:from-yellow-500 hover:to-amber-600", children: [
          /* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 130,
            columnNumber: 15
          }, this),
          " Give Reputation"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 129,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Reputation.jsx?raw=",
        lineNumber: 118,
        columnNumber: 9
      }, this),
      currentUser && /* @__PURE__ */ jsxDEV("div", { className: "mb-8 bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200 rounded-2xl p-6 flex items-center gap-6", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-16 h-16 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV(Star, { className: "w-8 h-8 text-white" }, void 0, false, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 139,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 138,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("p", { className: "text-sm font-medium text-amber-700", children: "Your Reputation" }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 142,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-4xl font-bold text-amber-900", children: currentUser.reputation || 0 }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 143,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 mt-1", children: [
            /* @__PURE__ */ jsxDEV(RepBadge, { reputation: currentUser.reputation }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 145,
              columnNumber: 17
            }, this),
            (!currentUser.reputation || currentUser.reputation < 50) && /* @__PURE__ */ jsxDEV("span", { className: "text-xs text-amber-600", children: [
              "🌱 Newcomer — earn ",
              50 - (currentUser.reputation || 0),
              " more to reach Regular!"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 147,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 144,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 141,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "ml-auto text-right", children: [
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-amber-600 mb-1", children: "Points received" }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 152,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-2xl font-bold text-amber-800", children: myEvents.length }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 153,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-amber-500", children: "interactions" }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 154,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 151,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Reputation.jsx?raw=",
        lineNumber: 137,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-2 md:grid-cols-5 gap-3 mb-8", children: REP_TIERS.map(
        (tier) => /* @__PURE__ */ jsxDEV("div", { className: "text-center p-3 border rounded-xl", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "text-2xl mb-1", children: tier.icon }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 163,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs font-semibold text-gray-700", children: tier.label }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 164,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-400", children: [
            tier.min,
            "+ pts"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 165,
            columnNumber: 15
          }, this)
        ] }, tier.label, true, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 162,
          columnNumber: 11
        }, this)
      ) }, void 0, false, {
        fileName: "/app/src/pages/Reputation.jsx?raw=",
        lineNumber: 160,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "grid md:grid-cols-2 gap-6", children: [
        /* @__PURE__ */ jsxDEV(Card, { children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(Trophy, { className: "w-5 h-5 text-yellow-500" }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 175,
              columnNumber: 17
            }, this),
            " Top Contributors"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 174,
            columnNumber: 15
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 173,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { children: leaderboard.length === 0 ? /* @__PURE__ */ jsxDEV("div", { className: "text-center py-8 text-gray-400", children: [
            /* @__PURE__ */ jsxDEV(Award, { className: "w-10 h-10 mx-auto mb-2 opacity-30" }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 181,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV("p", { children: "No reputation earned yet" }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 182,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 180,
            columnNumber: 15
          }, this) : /* @__PURE__ */ jsxDEV("div", { className: "space-y-3", children: leaderboard.slice(0, 10).map(
            (u, i) => /* @__PURE__ */ jsxDEV("div", { className: `flex items-center gap-3 p-3 rounded-xl ${i === 0 ? "bg-yellow-50 border border-yellow-200" : i === 1 ? "bg-gray-50 border border-gray-200" : i === 2 ? "bg-orange-50 border border-orange-200" : ""}`, children: [
              /* @__PURE__ */ jsxDEV("div", { className: `w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${i === 0 ? "bg-yellow-400 text-white" : i === 1 ? "bg-gray-400 text-white" : i === 2 ? "bg-orange-400 text-white" : "bg-gray-100 text-gray-600"}`, children: i + 1 }, void 0, false, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 188,
                columnNumber: 23
              }, this),
              u.profile_picture_url ? /* @__PURE__ */ jsxDEV("img", { src: u.profile_picture_url, className: "w-8 h-8 rounded-full object-cover", alt: "" }, void 0, false, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 194,
                columnNumber: 19
              }, this) : /* @__PURE__ */ jsxDEV("div", { className: "w-8 h-8 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-white text-sm font-bold", children: u.full_name?.[0] || "U" }, void 0, false, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 196,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxDEV("p", { className: "font-semibold text-sm truncate", children: u.username || u.full_name }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 201,
                  columnNumber: 25
                }, this),
                /* @__PURE__ */ jsxDEV(RepBadge, { reputation: u.reputation }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 202,
                  columnNumber: 25
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 200,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV("div", { className: "text-right", children: [
                /* @__PURE__ */ jsxDEV("p", { className: "font-bold text-amber-600", children: u.reputation || 0 }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 205,
                  columnNumber: 25
                }, this),
                /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-400", children: "pts" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 206,
                  columnNumber: 25
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 204,
                columnNumber: 23
              }, this)
            ] }, u.id, true, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 187,
              columnNumber: 17
            }, this)
          ) }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 185,
            columnNumber: 15
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 178,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 172,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(Card, { children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
            /* @__PURE__ */ jsxDEV(CardTitle, { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxDEV(TrendingUp, { className: "w-5 h-5 text-green-500" }, void 0, false, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 220,
                columnNumber: 19
              }, this),
              " Recent Activity"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 219,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(Select, { value: filter, onValueChange: setFilter, children: [
              /* @__PURE__ */ jsxDEV(SelectTrigger, { className: "w-40 h-8", children: [
                /* @__PURE__ */ jsxDEV(Filter, { className: "w-3 h-3 mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 224,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectValue, {}, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 225,
                  columnNumber: 21
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 223,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(SelectContent, { children: [
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "all", children: "All" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 228,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "helpful_comment", children: "Helpful" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 229,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "positive_interaction", children: "Positive" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 230,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "admin_grant", children: "Admin Grant" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 231,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "forum_upvote", children: "Forum Upvote" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 232,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "penalty", children: "Penalty" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 233,
                  columnNumber: 21
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 227,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 222,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 218,
            columnNumber: 15
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 217,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { children: filteredEvents.length === 0 ? /* @__PURE__ */ jsxDEV("div", { className: "text-center py-8 text-gray-400", children: [
            /* @__PURE__ */ jsxDEV(TrendingUp, { className: "w-10 h-10 mx-auto mb-2 opacity-30" }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 241,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV("p", { children: "No reputation events yet" }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 242,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 240,
            columnNumber: 15
          }, this) : /* @__PURE__ */ jsxDEV("div", { className: "space-y-2 max-h-80 overflow-y-auto", children: filteredEvents.map(
            (ev) => /* @__PURE__ */ jsxDEV("div", { className: "flex items-start gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors", children: [
              /* @__PURE__ */ jsxDEV("div", { className: `w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${ev.points > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`, children: [
                ev.points > 0 ? "+" : "",
                ev.points
              ] }, void 0, true, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 248,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxDEV("p", { className: "text-sm font-medium text-gray-900 truncate", children: ev.user_name }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 252,
                  columnNumber: 25
                }, this),
                /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500 truncate", children: ev.reason }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 253,
                  columnNumber: 25
                }, this),
                /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-400 mt-0.5", children: [
                  "by ",
                  ev.given_by_name,
                  " • ",
                  format(new Date(ev.created_date), "MMM d")
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 254,
                  columnNumber: 25
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 251,
                columnNumber: 23
              }, this)
            ] }, ev.id, true, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 247,
              columnNumber: 17
            }, this)
          ) }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 245,
            columnNumber: 15
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 238,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 216,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Reputation.jsx?raw=",
        lineNumber: 170,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Reputation.jsx?raw=",
      lineNumber: 117,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(Dialog, { open: giveRepOpen, onOpenChange: setGiveRepOpen, children: /* @__PURE__ */ jsxDEV(DialogContent, { children: [
      /* @__PURE__ */ jsxDEV(DialogHeader, { children: /* @__PURE__ */ jsxDEV(DialogTitle, { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxDEV(Star, { className: "w-5 h-5 text-yellow-500" }, void 0, false, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 268,
          columnNumber: 74
        }, this),
        " Give Reputation"
      ] }, void 0, true, {
        fileName: "/app/src/pages/Reputation.jsx?raw=",
        lineNumber: 268,
        columnNumber: 25
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Reputation.jsx?raw=",
        lineNumber: 268,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "space-y-4 py-2", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "User *" }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 271,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(Select, { value: repForm.user_id, onValueChange: (v) => setRepForm((p) => ({ ...p, user_id: v })), children: [
            /* @__PURE__ */ jsxDEV(SelectTrigger, { children: /* @__PURE__ */ jsxDEV(SelectValue, { placeholder: "Select user..." }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 273,
              columnNumber: 32
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 273,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(SelectContent, { children: users.filter((u) => u.id !== currentUser?.id).map((u) => /* @__PURE__ */ jsxDEV(SelectItem, { value: u.id, children: u.username || u.full_name }, u.id, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 274,
              columnNumber: 90
            }, this)) }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 274,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 272,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 270,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-2 gap-4", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxDEV(Label, { children: "Points" }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 279,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(Input, { type: "number", value: repForm.points, onChange: (e) => setRepForm((p) => ({ ...p, points: e.target.value })), min: -100, max: 500 }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 280,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 278,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxDEV(Label, { children: "Type" }, void 0, false, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 283,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(Select, { value: repForm.type, onValueChange: (v) => setRepForm((p) => ({ ...p, type: v })), children: [
              /* @__PURE__ */ jsxDEV(SelectTrigger, { children: /* @__PURE__ */ jsxDEV(SelectValue, {}, void 0, false, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 285,
                columnNumber: 34
              }, this) }, void 0, false, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 285,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(SelectContent, { children: [
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "helpful_comment", children: "Helpful Comment" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 287,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "positive_interaction", children: "Positive Interaction" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 288,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "admin_grant", children: "Admin Grant" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 289,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "forum_upvote", children: "Forum Upvote" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 290,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "top_contributor", children: "Top Contributor" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 291,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "penalty", children: "Penalty" }, void 0, false, {
                  fileName: "/app/src/pages/Reputation.jsx?raw=",
                  lineNumber: 292,
                  columnNumber: 21
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Reputation.jsx?raw=",
                lineNumber: 286,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Reputation.jsx?raw=",
              lineNumber: 284,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 282,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 277,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Reason *" }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 298,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(Textarea, { value: repForm.reason, onChange: (e) => setRepForm((p) => ({ ...p, reason: e.target.value })), placeholder: "Why are you giving this reputation?", className: "resize-none h-20" }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 299,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 297,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Reputation.jsx?raw=",
        lineNumber: 269,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(DialogFooter, { children: [
        /* @__PURE__ */ jsxDEV(Button, { variant: "outline", onClick: () => setGiveRepOpen(false), children: "Cancel" }, void 0, false, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 303,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(Button, { disabled: !repForm.user_id || !repForm.reason || giveRep.isPending, onClick: () => giveRep.mutate(repForm), className: "bg-yellow-500 hover:bg-yellow-600 text-white", children: [
          giveRep.isPending ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 animate-spin mr-2" }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 305,
            columnNumber: 36
          }, this) : /* @__PURE__ */ jsxDEV(Star, { className: "w-4 h-4 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/Reputation.jsx?raw=",
            lineNumber: 305,
            columnNumber: 88
          }, this),
          "Give Reputation"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Reputation.jsx?raw=",
          lineNumber: 304,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Reputation.jsx?raw=",
        lineNumber: 302,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Reputation.jsx?raw=",
      lineNumber: 267,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Reputation.jsx?raw=",
      lineNumber: 266,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Reputation.jsx?raw=",
    lineNumber: 116,
    columnNumber: 5
  }, this);
}