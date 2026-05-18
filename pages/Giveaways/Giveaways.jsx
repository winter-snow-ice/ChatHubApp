function Giveaways() {
  _s();
  const [user, setUser] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newGiveaway, setNewGiveaway] = useState({
    title: "",
    description: "",
    type: "premium",
    value: 1,
    ends_at: ""
  });
  const queryClient = useQueryClient();
  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    fetchUser();
  }, []);
  const { data: giveaways = [] } = useQuery({
    queryKey: ["giveaways"],
    queryFn: () => base44.entities.Giveaway.list("-created_date", 100),
    refetchInterval: 5e3,
    initialData: []
  });
  const createGiveawayMutation = useMutation({
    mutationFn: (giveawayData) => base44.entities.Giveaway.create(giveawayData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["giveaways"] });
      setCreateDialogOpen(false);
      setNewGiveaway({ title: "", description: "", type: "premium", value: 1, ends_at: "" });
      alert("Giveaway created successfully!");
    }
  });
  const enterGiveawayMutation = useMutation({
    mutationFn: async ({ giveawayId, entries }) => {
      await base44.entities.Giveaway.update(giveawayId, { entries });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["giveaways"] });
    }
  });
  const selectWinnerMutation = useMutation({
    mutationFn: async ({ giveaway }) => {
      const entries = giveaway.entries || [];
      if (entries.length === 0) {
        throw new Error("No entries");
      }
      const winnerId = entries[Math.floor(Math.random() * entries.length)];
      const users = await base44.entities.User.list();
      const winner = users.find((u) => u.id === winnerId);
      if (!winner) throw new Error("Winner not found");
      if (giveaway.type === "premium") {
        const expiresAt = addMonths(/* @__PURE__ */ new Date(), giveaway.value).toISOString();
        await base44.entities.User.update(winnerId, {
          is_premium: true,
          premium_expires_at: expiresAt
        });
        await base44.entities.Notification.create({
          user_id: winnerId,
          type: "system",
          title: "🎉 You Won a Giveaway!",
          message: `Congratulations! You won ${giveaway.value} ${giveaway.value === 1 ? "month" : "months"} of Premium from ${giveaway.host_identity || giveaway.host_name}!`
        });
      } else if (giveaway.type === "points") {
        const currentPoints = winner.points || 0;
        const newPoints = currentPoints + giveaway.value;
        const newXP = newPoints * 10;
        await base44.entities.User.update(winnerId, {
          points: newPoints,
          xp: newXP
        });
        await base44.entities.Notification.create({
          user_id: winnerId,
          type: "system",
          title: "🎉 You Won a Giveaway!",
          message: `Congratulations! You won ${giveaway.value} points from ${giveaway.host_identity || giveaway.host_name}! (Level ${Math.floor(Math.sqrt(newXP / 10))})`
        });
      }
      await base44.entities.Giveaway.update(giveaway.id, {
        status: "completed",
        winner_id: winnerId,
        winner_name: winner.username || winner.email
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["giveaways"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      alert("Winner selected!");
    },
    onError: (error) => {
      alert(`Error: ${error.message}`);
    }
  });
  const handleCreateGiveaway = () => {
    if (!newGiveaway.title || !newGiveaway.ends_at) {
      alert("Please fill in all required fields");
      return;
    }
    createGiveawayMutation.mutate({
      ...newGiveaway,
      host_name: user.username || user.full_name,
      host_id: user.id,
      host_identity: user.chat_identity || user.username,
      status: "active"
    });
  };
  const handleEnterGiveaway = (giveaway) => {
    if (!user) return;
    const entries = giveaway.entries || [];
    if (entries.includes(user.id)) {
      alert("You've already entered this giveaway!");
      return;
    }
    enterGiveawayMutation.mutate({
      giveawayId: giveaway.id,
      entries: [...entries, user.id]
    });
  };
  const canCreateGiveaways = user?.is_giveaway_host || user?.role === "admin";
  const activeGiveaways = giveaways.filter((g) => g.status === "active");
  const completedGiveaways = giveaways.filter((g) => g.status === "completed");
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-6xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "mb-8 text-center", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full mb-4 shadow-2xl", children: /* @__PURE__ */ jsxDEV(Gift, { className: "w-10 h-10 text-white" }, void 0, false, {
        fileName: "/app/src/pages/Giveaways.jsx?raw=",
        lineNumber: 178,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Giveaways.jsx?raw=",
        lineNumber: 177,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("h1", { className: "text-4xl font-bold text-gray-900 mb-2", children: "Giveaways" }, void 0, false, {
        fileName: "/app/src/pages/Giveaways.jsx?raw=",
        lineNumber: 180,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("p", { className: "text-gray-600", children: "Enter to win Premium, Points, and more!" }, void 0, false, {
        fileName: "/app/src/pages/Giveaways.jsx?raw=",
        lineNumber: 181,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Giveaways.jsx?raw=",
      lineNumber: 176,
      columnNumber: 9
    }, this),
    canCreateGiveaways && /* @__PURE__ */ jsxDEV(Card, { className: "mb-8 bg-white/80 backdrop-blur-sm border-yellow-200 shadow-xl", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6", children: /* @__PURE__ */ jsxDEV(
      Button,
      {
        onClick: () => setCreateDialogOpen(true),
        className: "w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold py-6",
        children: [
          /* @__PURE__ */ jsxDEV(Gift, { className: "w-5 h-5 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 191,
            columnNumber: 17
          }, this),
          "Create New Giveaway"
        ]
      },
      void 0,
      true,
      {
        fileName: "/app/src/pages/Giveaways.jsx?raw=",
        lineNumber: 187,
        columnNumber: 15
      },
      this
    ) }, void 0, false, {
      fileName: "/app/src/pages/Giveaways.jsx?raw=",
      lineNumber: 186,
      columnNumber: 13
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Giveaways.jsx?raw=",
      lineNumber: 185,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "grid md:grid-cols-2 gap-6", children: [
      /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 backdrop-blur-sm border-green-200 shadow-xl", children: [
        /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-green-100", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "flex items-center gap-2 text-green-700", children: [
          /* @__PURE__ */ jsxDEV(Trophy, { className: "w-5 h-5" }, void 0, false, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 202,
            columnNumber: 17
          }, this),
          "Active Giveaways"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 201,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 200,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6", children: /* @__PURE__ */ jsxDEV("div", { className: "space-y-4", children: activeGiveaways.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500 text-center py-8", children: "No active giveaways" }, void 0, false, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 209,
          columnNumber: 17
        }, this) : activeGiveaways.map(
          (giveaway) => /* @__PURE__ */ jsxDEV("div", { className: "border border-green-200 rounded-lg p-4 bg-gradient-to-r from-green-50 to-emerald-50", children: [
            /* @__PURE__ */ jsxDEV("div", { className: "flex items-start justify-between mb-3", children: [
              /* @__PURE__ */ jsxDEV("div", { className: "flex-1", children: [
                /* @__PURE__ */ jsxDEV("h3", { className: "font-bold text-lg text-gray-900", children: giveaway.title }, void 0, false, {
                  fileName: "/app/src/pages/Giveaways.jsx?raw=",
                  lineNumber: 215,
                  columnNumber: 27
                }, this),
                /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-600 mt-1", children: giveaway.description }, void 0, false, {
                  fileName: "/app/src/pages/Giveaways.jsx?raw=",
                  lineNumber: 216,
                  columnNumber: 27
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 214,
                columnNumber: 25
              }, this),
              giveaway.type === "premium" ? /* @__PURE__ */ jsxDEV(Badge, { className: "bg-yellow-500 text-white ml-2", children: [
                /* @__PURE__ */ jsxDEV(Crown, { className: "w-3 h-3 mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/Giveaways.jsx?raw=",
                  lineNumber: 220,
                  columnNumber: 29
                }, this),
                giveaway.value,
                "mo Premium"
              ] }, void 0, true, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 219,
                columnNumber: 21
              }, this) : /* @__PURE__ */ jsxDEV(Badge, { className: "bg-blue-500 text-white ml-2", children: [
                /* @__PURE__ */ jsxDEV(TrendingUp, { className: "w-3 h-3 mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/Giveaways.jsx?raw=",
                  lineNumber: 225,
                  columnNumber: 29
                }, this),
                giveaway.value,
                " Points"
              ] }, void 0, true, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 224,
                columnNumber: 21
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 213,
              columnNumber: 23
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mt-4", children: [
              /* @__PURE__ */ jsxDEV("div", { className: "text-sm text-gray-600", children: [
                /* @__PURE__ */ jsxDEV("p", { children: [
                  "Host: ",
                  /* @__PURE__ */ jsxDEV("span", { className: "font-semibold", children: giveaway.host_identity || giveaway.host_name }, void 0, false, {
                    fileName: "/app/src/pages/Giveaways.jsx?raw=",
                    lineNumber: 232,
                    columnNumber: 36
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Giveaways.jsx?raw=",
                  lineNumber: 232,
                  columnNumber: 27
                }, this),
                /* @__PURE__ */ jsxDEV("p", { className: "flex items-center gap-1 mt-1", children: [
                  /* @__PURE__ */ jsxDEV(Users, { className: "w-3 h-3" }, void 0, false, {
                    fileName: "/app/src/pages/Giveaways.jsx?raw=",
                    lineNumber: 234,
                    columnNumber: 29
                  }, this),
                  giveaway.entries?.length || 0,
                  " entries"
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Giveaways.jsx?raw=",
                  lineNumber: 233,
                  columnNumber: 27
                }, this),
                /* @__PURE__ */ jsxDEV("p", { className: "mt-1", children: [
                  "Ends: ",
                  format(new Date(giveaway.ends_at), "MMM d, yyyy h:mm a")
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Giveaways.jsx?raw=",
                  lineNumber: 237,
                  columnNumber: 27
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 231,
                columnNumber: 25
              }, this),
              /* @__PURE__ */ jsxDEV("div", { className: "flex flex-col gap-2", children: [
                /* @__PURE__ */ jsxDEV(
                  Button,
                  {
                    size: "sm",
                    onClick: () => handleEnterGiveaway(giveaway),
                    disabled: giveaway.entries?.includes(user?.id),
                    className: "bg-green-600 hover:bg-green-700",
                    children: giveaway.entries?.includes(user?.id) ? "Entered ✓" : "Enter"
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/src/pages/Giveaways.jsx?raw=",
                    lineNumber: 240,
                    columnNumber: 27
                  },
                  this
                ),
                (user?.id === giveaway.host_id || user?.role === "admin") && /* @__PURE__ */ jsxDEV(
                  Button,
                  {
                    size: "sm",
                    variant: "outline",
                    onClick: () => selectWinnerMutation.mutate({ giveaway }),
                    disabled: selectWinnerMutation.isLoading,
                    children: selectWinnerMutation.isLoading ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 animate-spin" }, void 0, false, {
                      fileName: "/app/src/pages/Giveaways.jsx?raw=",
                      lineNumber: 255,
                      columnNumber: 65
                    }, this) : "Pick Winner"
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/src/pages/Giveaways.jsx?raw=",
                    lineNumber: 249,
                    columnNumber: 23
                  },
                  this
                )
              ] }, void 0, true, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 239,
                columnNumber: 25
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 230,
              columnNumber: 23
            }, this)
          ] }, giveaway.id, true, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 212,
            columnNumber: 17
          }, this)
        ) }, void 0, false, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 207,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 206,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Giveaways.jsx?raw=",
        lineNumber: 199,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 backdrop-blur-sm border-gray-200 shadow-xl", children: [
        /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-gray-100", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "flex items-center gap-2 text-gray-700", children: [
          /* @__PURE__ */ jsxDEV(Trophy, { className: "w-5 h-5" }, void 0, false, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 270,
            columnNumber: 17
          }, this),
          "Recent Winners"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 269,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 268,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6", children: /* @__PURE__ */ jsxDEV("div", { className: "space-y-4", children: completedGiveaways.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500 text-center py-8", children: "No completed giveaways yet" }, void 0, false, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 277,
          columnNumber: 17
        }, this) : completedGiveaways.slice(0, 10).map(
          (giveaway) => /* @__PURE__ */ jsxDEV("div", { className: "border border-gray-200 rounded-lg p-4 bg-gray-50", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxDEV("div", { className: "w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Trophy, { className: "w-6 h-6 text-white" }, void 0, false, {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 283,
              columnNumber: 27
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 282,
              columnNumber: 25
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex-1", children: [
              /* @__PURE__ */ jsxDEV("p", { className: "font-semibold text-gray-900", children: giveaway.title }, void 0, false, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 286,
                columnNumber: 27
              }, this),
              /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-600", children: [
                "Winner: ",
                /* @__PURE__ */ jsxDEV("span", { className: "font-semibold", children: giveaway.winner_name }, void 0, false, {
                  fileName: "/app/src/pages/Giveaways.jsx?raw=",
                  lineNumber: 287,
                  columnNumber: 72
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 287,
                columnNumber: 27
              }, this),
              /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500 mt-1", children: format(new Date(giveaway.updated_date), "MMM d, yyyy") }, void 0, false, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 288,
                columnNumber: 27
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 285,
              columnNumber: 25
            }, this),
            giveaway.type === "premium" ? /* @__PURE__ */ jsxDEV(Badge, { className: "bg-yellow-500 text-white", children: [
              /* @__PURE__ */ jsxDEV(Crown, { className: "w-3 h-3 mr-1" }, void 0, false, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 292,
                columnNumber: 29
              }, this),
              giveaway.value,
              "mo"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 291,
              columnNumber: 21
            }, this) : /* @__PURE__ */ jsxDEV(Badge, { className: "bg-blue-500 text-white", children: [
              /* @__PURE__ */ jsxDEV(TrendingUp, { className: "w-3 h-3 mr-1" }, void 0, false, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 297,
                columnNumber: 29
              }, this),
              giveaway.value,
              "pts"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 296,
              columnNumber: 21
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 281,
            columnNumber: 23
          }, this) }, giveaway.id, false, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 280,
            columnNumber: 17
          }, this)
        ) }, void 0, false, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 275,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 274,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Giveaways.jsx?raw=",
        lineNumber: 267,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Giveaways.jsx?raw=",
      lineNumber: 198,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(Dialog, { open: createDialogOpen, onOpenChange: setCreateDialogOpen, children: /* @__PURE__ */ jsxDEV(DialogContent, { className: "max-w-md", children: [
      /* @__PURE__ */ jsxDEV(DialogHeader, { children: /* @__PURE__ */ jsxDEV(DialogTitle, { children: "Create Giveaway" }, void 0, false, {
        fileName: "/app/src/pages/Giveaways.jsx?raw=",
        lineNumber: 313,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Giveaways.jsx?raw=",
        lineNumber: 312,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "space-y-4 py-4", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Title" }, void 0, false, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 317,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              value: newGiveaway.title,
              onChange: (e) => setNewGiveaway({ ...newGiveaway, title: e.target.value }),
              placeholder: "e.g., Premium Membership Giveaway"
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 318,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 316,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Description" }, void 0, false, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 325,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(
            Textarea,
            {
              value: newGiveaway.description,
              onChange: (e) => setNewGiveaway({ ...newGiveaway, description: e.target.value }),
              placeholder: "Tell people what you're giving away...",
              rows: 3
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 326,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 324,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Type" }, void 0, false, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 334,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(Select, { value: newGiveaway.type, onValueChange: (val) => setNewGiveaway({ ...newGiveaway, type: val }), children: [
            /* @__PURE__ */ jsxDEV(SelectTrigger, { children: /* @__PURE__ */ jsxDEV(SelectValue, {}, void 0, false, {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 337,
              columnNumber: 21
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 336,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV(SelectContent, { children: [
              /* @__PURE__ */ jsxDEV(SelectItem, { value: "premium", children: "Premium Membership" }, void 0, false, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 340,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV(SelectItem, { value: "points", children: "Points" }, void 0, false, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 341,
                columnNumber: 21
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 339,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 335,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 333,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: newGiveaway.type === "premium" ? "Duration (Months)" : "Points Amount" }, void 0, false, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 346,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              type: "number",
              min: "1",
              value: newGiveaway.value,
              onChange: (e) => setNewGiveaway({ ...newGiveaway, value: parseInt(e.target.value) })
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 347,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 345,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Ends At" }, void 0, false, {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 355,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              type: "datetime-local",
              value: newGiveaway.ends_at,
              onChange: (e) => setNewGiveaway({ ...newGiveaway, ends_at: new Date(e.target.value).toISOString() })
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Giveaways.jsx?raw=",
              lineNumber: 356,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 354,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Giveaways.jsx?raw=",
        lineNumber: 315,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV(DialogFooter, { children: [
        /* @__PURE__ */ jsxDEV(Button, { variant: "outline", onClick: () => setCreateDialogOpen(false), children: "Cancel" }, void 0, false, {
          fileName: "/app/src/pages/Giveaways.jsx?raw=",
          lineNumber: 364,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV(
          Button,
          {
            onClick: handleCreateGiveaway,
            disabled: createGiveawayMutation.isLoading,
            className: "bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600",
            children: [
              createGiveawayMutation.isLoading ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 animate-spin mr-2" }, void 0, false, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 370,
                columnNumber: 53
              }, this) : /* @__PURE__ */ jsxDEV(Gift, { className: "w-4 h-4 mr-2" }, void 0, false, {
                fileName: "/app/src/pages/Giveaways.jsx?raw=",
                lineNumber: 370,
                columnNumber: 105
              }, this),
              "Create Giveaway"
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/src/pages/Giveaways.jsx?raw=",
            lineNumber: 365,
            columnNumber: 15
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/app/src/pages/Giveaways.jsx?raw=",
        lineNumber: 363,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Giveaways.jsx?raw=",
      lineNumber: 311,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Giveaways.jsx?raw=",
      lineNumber: 310,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Giveaways.jsx?raw=",
    lineNumber: 175,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Giveaways.jsx?raw=",
    lineNumber: 174,
    columnNumber: 5
  }, this);
}