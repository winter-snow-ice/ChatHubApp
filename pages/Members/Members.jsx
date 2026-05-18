function Members() {
  _s();
  const [currentUser, setCurrentUser] = useState(null);
  const { active: inspectActive } = useDevInspector(currentUser);
  const [premiumDialogOpen, setPremiumDialogOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [premiumDuration, setPremiumDuration] = useState("1");
  const [customDuration, setCustomDuration] = useState("");
  const [repFilter, setRepFilter] = useState("all");
  const [givePointsDialog, setGivePointsDialog] = useState(false);
  const [pointsTarget, setPointsTarget] = useState(null);
  const [pointsAmount, setPointsAmount] = useState("50");
  const queryClient = useQueryClient();
  useEffect(() => {
    const fetchCurrentUser = async () => {
      const user = await base44.auth.me();
      setCurrentUser(user);
    };
    fetchCurrentUser();
  }, []);
  useEffect(() => {
    if (!currentUser) return;
    const updateHeartbeat = async () => {
      try {
        await base44.entities.User.update(currentUser.id, {
          last_active: (/* @__PURE__ */ new Date()).toISOString(),
          status: "online"
        });
      } catch (e) {
      }
    };
    updateHeartbeat();
    const interval = setInterval(updateHeartbeat, 6e4);
    return () => clearInterval(interval);
  }, [currentUser?.id]);
  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => base44.entities.User.list(),
    initialData: []
  });
  const updateUserMutation = useMutation({
    mutationFn: ({ userId, data }) => base44.entities.User.update(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    }
  });
  const openPremiumDialog = (user) => {
    setSelectedUser(user);
    setPremiumDuration("1");
    setCustomDuration("");
    setPremiumDialogOpen(true);
  };
  const proceedToPayment = () => {
    const months = premiumDuration === "custom" ? parseInt(customDuration) : parseInt(premiumDuration);
    if (!months || months < 1) {
      alert("Please enter a valid duration");
      return;
    }
    setPremiumDialogOpen(false);
    setPaymentModalOpen(true);
  };
  const handlePaymentSuccess = async () => {
    if (!selectedUser) return;
    const months = premiumDuration === "custom" ? parseInt(customDuration) : parseInt(premiumDuration);
    const expiresAt = addMonths(/* @__PURE__ */ new Date(), months).toISOString();
    await updateUserMutation.mutateAsync({
      userId: selectedUser.id,
      data: {
        is_premium: true,
        premium_expires_at: expiresAt
      }
    });
    try {
      await base44.entities.Notification.create({
        user_id: selectedUser.id,
        type: "system",
        title: "🎁 Premium Gifted!",
        message: `You've been gifted Premium membership for ${months} ${months === 1 ? "month" : "months"}! Enjoy exclusive features until ${format(new Date(expiresAt), "MMM d, yyyy")}.`,
        action_url: "/profile"
      });
    } catch (e) {
      console.error("Failed to create premium gift notification", e);
    }
    try {
      if (currentUser && !currentUser.is_gifter) {
        await base44.auth.updateMe({ is_gifter: true });
      }
    } catch (e) {
      console.error("Failed to update gifter status", e);
    }
    setPaymentModalOpen(false);
    setSelectedUser(null);
  };
  const handleGivePoints = async () => {
    const pts = parseInt(pointsAmount);
    if (!pointsTarget || isNaN(pts) || pts < 1) return;
    const newPoints = (pointsTarget.points || 0) + pts;
    await updateUserMutation.mutateAsync({ userId: pointsTarget.id, data: { points: newPoints, xp: newPoints * 10 } });
    await base44.entities.Notification.create({
      user_id: pointsTarget.id,
      type: "system",
      title: `⭐ +${pts} Points!`,
      message: `An admin awarded you ${pts} points!`
    }).catch(() => {
    });
    setGivePointsDialog(false);
    setPointsTarget(null);
    setPointsAmount("50");
  };
  const isAdmin = currentUser?.role === "admin";
  const visibleUsers = isAdmin ? users : users.filter((u) => !u.is_ghost);
  const filteredUsers = repFilter === "all" ? visibleUsers : repFilter === "top" ? visibleUsers.filter((u) => (u.reputation || 0) >= 500) : repFilter === "expert" ? visibleUsers.filter((u) => (u.reputation || 0) >= 200) : visibleUsers.filter((u) => (u.reputation || 0) >= 50);
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "max-w-5xl mx-auto", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "mb-8", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 mb-2", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV(Users, { className: "w-7 h-7 text-white" }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 198,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 197,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900", children: "Members" }, void 0, false, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 201,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "Everyone in the chat community" }, void 0, false, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 202,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 200,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 196,
        columnNumber: 11
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 195,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 backdrop-blur-sm border-purple-100 shadow-xl mb-6", children: [
        /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-purple-100", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between flex-wrap gap-2", children: [
          /* @__PURE__ */ jsxDEV(CardTitle, { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(UserCircle, { className: "w-5 h-5 text-purple-500" }, void 0, false, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 211,
              columnNumber: 17
            }, this),
            "All Members (",
            filteredUsers.length,
            ")",
            /* @__PURE__ */ jsxDEV(InspectButton, { inspectId: "members-list", active: inspectActive }, void 0, false, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 213,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 210,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(Star, { className: "w-4 h-4 text-yellow-500" }, void 0, false, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 216,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(Select, { value: repFilter, onValueChange: setRepFilter, children: [
              /* @__PURE__ */ jsxDEV(SelectTrigger, { className: "w-40 h-8 text-xs", children: /* @__PURE__ */ jsxDEV(SelectValue, { placeholder: "Filter by rep..." }, void 0, false, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 219,
                columnNumber: 21
              }, this) }, void 0, false, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 218,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(SelectContent, { children: [
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "all", children: "All Members" }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 222,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "regular", children: "Regular+ (50+)" }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 223,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "expert", children: "Expert+ (200+)" }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 224,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "top", children: "Top Contributor (500+)" }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 225,
                  columnNumber: 21
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 221,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 217,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 215,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 209,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 208,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6", children: isLoading ? /* @__PURE__ */ jsxDEV("div", { className: "space-y-4", children: Array(3).fill(0).map(
          (_, i) => /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-4 p-4", children: [
            /* @__PURE__ */ jsxDEV(Skeleton, { className: "w-16 h-16 rounded-full" }, void 0, false, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 236,
              columnNumber: 21
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex-1", children: [
              /* @__PURE__ */ jsxDEV(Skeleton, { className: "h-5 w-32 mb-2" }, void 0, false, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 238,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV(Skeleton, { className: "h-4 w-48 mb-2" }, void 0, false, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 239,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV(Skeleton, { className: "h-4 w-40" }, void 0, false, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 240,
                columnNumber: 23
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 237,
              columnNumber: 21
            }, this)
          ] }, i, true, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 235,
            columnNumber: 15
          }, this)
        ) }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 233,
          columnNumber: 13
        }, this) : /* @__PURE__ */ jsxDEV("div", { className: "grid gap-4", children: filteredUsers.map((user) => {
          const themes = {
            default: "from-purple-50 to-pink-50 border-purple-100",
            ocean: "from-cyan-50 to-blue-50 border-blue-100",
            forest: "from-emerald-50 to-green-50 border-green-100",
            sunset: "from-orange-50 to-red-50 border-orange-100",
            midnight: "from-slate-100 to-gray-100 border-gray-200",
            berry: "from-pink-50 to-rose-50 border-pink-100"
          };
          const themeClass = themes[user.theme_color] || themes.default;
          return /* @__PURE__ */ jsxDEV(
            "div",
            {
              className: `relative overflow-hidden rounded-xl border hover:shadow-lg transition-all duration-200 bg-gradient-to-br ${themeClass} ${user.is_premium ? "border-yellow-400 shadow-md ring-1 ring-yellow-200" : ""}`,
              children: [
                user.banner_url && /* @__PURE__ */ jsxDEV("div", { className: "h-24 w-full bg-gray-100", children: /* @__PURE__ */ jsxDEV(
                  "img",
                  {
                    src: user.banner_url,
                    alt: "Banner",
                    className: "w-full h-full object-cover"
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 267,
                    columnNumber: 27
                  },
                  this
                ) }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 266,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV("div", { className: `p-5 flex items-start gap-4 ${user.banner_url ? "pt-2" : ""}`, children: [
                  /* @__PURE__ */ jsxDEV("div", { className: `relative flex-shrink-0 ${user.banner_url ? "-mt-10" : ""}`, children: [
                    user.profile_picture_url ? /* @__PURE__ */ jsxDEV(
                      "img",
                      {
                        src: user.profile_picture_url,
                        alt: user.full_name,
                        className: `w-16 h-16 rounded-full object-cover shadow-lg border-4 border-white ${user.is_premium ? "ring-4 ring-yellow-200" : "ring-2 ring-purple-50"}`
                      },
                      void 0,
                      false,
                      {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 278,
                        columnNumber: 25
                      },
                      this
                    ) : /* @__PURE__ */ jsxDEV("div", { className: `w-16 h-16 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center shadow-lg border-4 border-white ${user.is_premium ? "ring-4 ring-yellow-300" : ""}`, children: /* @__PURE__ */ jsxDEV("span", { className: "text-white font-bold text-2xl", children: user.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U" }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 291,
                      columnNumber: 31
                    }, this) }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 288,
                      columnNumber: 25
                    }, this),
                    user.is_premium && /* @__PURE__ */ jsxDEV("div", { className: "absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white", children: /* @__PURE__ */ jsxDEV(Crown, { className: "w-3.5 h-3.5 text-white" }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 298,
                      columnNumber: 31
                    }, this) }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 297,
                      columnNumber: 25
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white shadow-sm flex items-center justify-center bg-white", children: /* @__PURE__ */ jsxDEV("div", { className: `w-3 h-3 rounded-full ${user.status === "online" ? "bg-green-500" : user.status === "away" ? "bg-yellow-500" : "bg-gray-400"}` }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 302,
                      columnNumber: 29
                    }, this) }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 301,
                      columnNumber: 27
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 276,
                    columnNumber: 25
                  }, this),
                  /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0 pt-1", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 mb-2 flex-wrap", children: [
                      /* @__PURE__ */ jsxDEV("h3", { className: "font-semibold text-gray-900 text-lg flex items-center gap-2", children: [
                        user.username || "Anonymous",
                        /* @__PURE__ */ jsxDEV(InspectButton, { inspectId: "member-card", active: inspectActive }, void 0, false, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 313,
                          columnNumber: 31
                        }, this)
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 311,
                        columnNumber: 29
                      }, this),
                      user.is_premium && /* @__PURE__ */ jsxDEV(Fragment, { children: [
                        /* @__PURE__ */ jsxDEV(Badge, { className: "bg-gradient-to-r from-yellow-400 to-amber-500 text-white border-0", children: [
                          /* @__PURE__ */ jsxDEV(Crown, { className: "w-3 h-3 mr-1" }, void 0, false, {
                            fileName: "/app/src/pages/Members.jsx?raw=",
                            lineNumber: 318,
                            columnNumber: 35
                          }, this),
                          "Premium"
                        ] }, void 0, true, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 317,
                          columnNumber: 33
                        }, this),
                        /* @__PURE__ */ jsxDEV(Badge, { className: "bg-gradient-to-r from-pink-400 to-rose-500 text-white border-0", children: [
                          /* @__PURE__ */ jsxDEV(Heart, { className: "w-3 h-3 mr-1" }, void 0, false, {
                            fileName: "/app/src/pages/Members.jsx?raw=",
                            lineNumber: 322,
                            columnNumber: 35
                          }, this),
                          "Supporter"
                        ] }, void 0, true, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 321,
                          columnNumber: 33
                        }, this)
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 316,
                        columnNumber: 27
                      }, this),
                      user.role === "admin" && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-gradient-to-r from-red-400 to-orange-400 text-white border-0", children: [
                        /* @__PURE__ */ jsxDEV(Shield, { className: "w-3 h-3 mr-1" }, void 0, false, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 329,
                          columnNumber: 33
                        }, this),
                        "Admin"
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 328,
                        columnNumber: 27
                      }, this),
                      user.is_moderator && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-blue-500 text-white border-0", children: [
                        /* @__PURE__ */ jsxDEV(Shield, { className: "w-3 h-3 mr-1" }, void 0, false, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 335,
                          columnNumber: 33
                        }, this),
                        "Mod"
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 334,
                        columnNumber: 27
                      }, this),
                      user.is_gifter && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-green-500 text-white border-0", title: "Gifted Premium to others", children: [
                        /* @__PURE__ */ jsxDEV("span", { className: "mr-1", children: "💸" }, void 0, false, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 341,
                          columnNumber: 34
                        }, this),
                        "Gifter"
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 340,
                        columnNumber: 27
                      }, this),
                      user.reputation >= 50 && /* @__PURE__ */ jsxDEV(RepBadge, { reputation: user.reputation }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 345,
                        columnNumber: 57
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 310,
                      columnNumber: 27
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 text-sm text-gray-600 mb-2", children: [
                      /* @__PURE__ */ jsxDEV(Mail, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 348,
                        columnNumber: 29
                      }, this),
                      /* @__PURE__ */ jsxDEV("span", { className: "truncate", children: user.email }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 349,
                        columnNumber: 29
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 347,
                      columnNumber: 27
                    }, this),
                    user.bio && /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-600 mb-3 italic", children: [
                      '"',
                      user.bio,
                      '"'
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 352,
                      columnNumber: 25
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2", children: [
                      user.social_twitter && /* @__PURE__ */ jsxDEV("a", { href: user.social_twitter, target: "_blank", rel: "noopener noreferrer", className: "text-gray-400 hover:text-blue-400 transition-colors", children: /* @__PURE__ */ jsxDEV(Twitter, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 359,
                        columnNumber: 33
                      }, this) }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 358,
                        columnNumber: 27
                      }, this),
                      user.social_instagram && /* @__PURE__ */ jsxDEV("a", { href: user.social_instagram, target: "_blank", rel: "noopener noreferrer", className: "text-gray-400 hover:text-pink-500 transition-colors", children: /* @__PURE__ */ jsxDEV(Instagram, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 364,
                        columnNumber: 33
                      }, this) }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 363,
                        columnNumber: 27
                      }, this),
                      user.social_linkedin && /* @__PURE__ */ jsxDEV("a", { href: user.social_linkedin, target: "_blank", rel: "noopener noreferrer", className: "text-gray-400 hover:text-blue-600 transition-colors", children: /* @__PURE__ */ jsxDEV(Linkedin, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 369,
                        columnNumber: 33
                      }, this) }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 368,
                        columnNumber: 27
                      }, this),
                      user.social_github && /* @__PURE__ */ jsxDEV("a", { href: user.social_github, target: "_blank", rel: "noopener noreferrer", className: "text-gray-400 hover:text-gray-900 transition-colors", children: /* @__PURE__ */ jsxDEV(Github, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 374,
                        columnNumber: 33
                      }, this) }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 373,
                        columnNumber: 27
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 356,
                      columnNumber: 27
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "mt-3 flex items-center justify-between flex-wrap gap-2", children: [
                      /* @__PURE__ */ jsxDEV(StatusIndicator, { status: user.status || "offline" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 380,
                        columnNumber: 29
                      }, this),
                      isAdmin && /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2 flex-wrap", children: [
                        !user.is_premium && /* @__PURE__ */ jsxDEV(
                          Button,
                          {
                            size: "sm",
                            variant: "outline",
                            onClick: () => openPremiumDialog(user),
                            className: "text-yellow-600 hover:bg-yellow-50 border-yellow-300",
                            children: [
                              /* @__PURE__ */ jsxDEV(Gift, { className: "w-3 h-3 mr-1" }, void 0, false, {
                                fileName: "/app/src/pages/Members.jsx?raw=",
                                lineNumber: 390,
                                columnNumber: 37
                              }, this),
                              "Gift Premium"
                            ]
                          },
                          void 0,
                          true,
                          {
                            fileName: "/app/src/pages/Members.jsx?raw=",
                            lineNumber: 384,
                            columnNumber: 29
                          },
                          this
                        ),
                        /* @__PURE__ */ jsxDEV(
                          Button,
                          {
                            size: "sm",
                            variant: "outline",
                            onClick: () => {
                              setPointsTarget(user);
                              setGivePointsDialog(true);
                            },
                            className: "text-purple-600 hover:bg-purple-50 border-purple-300",
                            children: [
                              /* @__PURE__ */ jsxDEV(Zap, { className: "w-3 h-3 mr-1" }, void 0, false, {
                                fileName: "/app/src/pages/Members.jsx?raw=",
                                lineNumber: 400,
                                columnNumber: 35
                              }, this),
                              "Give Points"
                            ]
                          },
                          void 0,
                          true,
                          {
                            fileName: "/app/src/pages/Members.jsx?raw=",
                            lineNumber: 394,
                            columnNumber: 33
                          },
                          this
                        )
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 382,
                        columnNumber: 27
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 379,
                      columnNumber: 27
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 309,
                    columnNumber: 25
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 275,
                  columnNumber: 23
                }, this)
              ]
            },
            user.id,
            true,
            {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 259,
              columnNumber: 19
            },
            this
          );
        }) }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 246,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 231,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 207,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Members.jsx?raw=",
      lineNumber: 194,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(Dialog, { open: premiumDialogOpen, onOpenChange: setPremiumDialogOpen, children: /* @__PURE__ */ jsxDEV(DialogContent, { children: [
      /* @__PURE__ */ jsxDEV(DialogHeader, { children: /* @__PURE__ */ jsxDEV(DialogTitle, { children: "Gift Premium Membership" }, void 0, false, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 420,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 419,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "space-y-4 py-4", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Duration" }, void 0, false, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 424,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Select,
            {
              value: premiumDuration,
              onValueChange: setPremiumDuration,
              children: [
                /* @__PURE__ */ jsxDEV(SelectTrigger, { children: /* @__PURE__ */ jsxDEV(SelectValue, {}, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 430,
                  columnNumber: 19
                }, this) }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 429,
                  columnNumber: 17
                }, this),
                /* @__PURE__ */ jsxDEV(SelectContent, { children: [
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "1", children: "1 Month" }, void 0, false, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 433,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "3", children: "3 Months" }, void 0, false, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 434,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "6", children: "6 Months" }, void 0, false, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 435,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "12", children: "1 Year" }, void 0, false, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 436,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "custom", children: "Custom Duration" }, void 0, false, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 437,
                    columnNumber: 19
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 432,
                  columnNumber: 17
                }, this)
              ]
            },
            void 0,
            true,
            {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 425,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 423,
          columnNumber: 13
        }, this),
        premiumDuration === "custom" && /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Custom Duration (Months)" }, void 0, false, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 444,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              type: "number",
              min: "1",
              value: customDuration,
              onChange: (e) => setCustomDuration(e.target.value),
              placeholder: "Enter number of months"
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 445,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 443,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500", children: "User will receive premium benefits immediately. As the gifter, you will receive the Gifter badge." }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 455,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 422,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(DialogFooter, { children: [
        /* @__PURE__ */ jsxDEV(Button, { variant: "outline", onClick: () => {
          setPremiumDialogOpen(false);
          setSelectedUser(null);
        }, children: "Cancel" }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 460,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(Button, { className: "bg-yellow-500 hover:bg-yellow-600 text-white", onClick: proceedToPayment, children: [
          /* @__PURE__ */ jsxDEV(Gift, { className: "w-4 h-4 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 465,
            columnNumber: 15
          }, this),
          "Proceed to Payment"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 464,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 459,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Members.jsx?raw=",
      lineNumber: 418,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Members.jsx?raw=",
      lineNumber: 417,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(
      PremiumModal,
      {
        open: paymentModalOpen,
        onClose: () => setPaymentModalOpen(false),
        user: selectedUser || currentUser,
        onSuccess: handlePaymentSuccess
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 472,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV(Dialog, { open: givePointsDialog, onOpenChange: setGivePointsDialog, children: /* @__PURE__ */ jsxDEV(DialogContent, { children: [
      /* @__PURE__ */ jsxDEV(DialogHeader, { children: /* @__PURE__ */ jsxDEV(DialogTitle, { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxDEV(Zap, { className: "w-5 h-5 text-yellow-500" }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 482,
          columnNumber: 62
        }, this),
        " Give Points to ",
        pointsTarget?.username || pointsTarget?.full_name
      ] }, void 0, true, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 482,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 481,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "space-y-3 py-3", children: [
        /* @__PURE__ */ jsxDEV(Label, { children: "Points to award" }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 485,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(Input, { type: "number", min: "1", value: pointsAmount, onChange: (e) => setPointsAmount(e.target.value), placeholder: "50" }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 486,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500", children: [
          "Current balance: ",
          (pointsTarget?.points || 0).toLocaleString(),
          " pts"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 487,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 484,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(DialogFooter, { children: [
        /* @__PURE__ */ jsxDEV(Button, { variant: "outline", onClick: () => setGivePointsDialog(false), children: "Cancel" }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 490,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(Button, { className: "bg-purple-600 hover:bg-purple-700 text-white", onClick: handleGivePoints, disabled: updateUserMutation.isPending, children: [
          /* @__PURE__ */ jsxDEV(Zap, { className: "w-4 h-4 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 492,
            columnNumber: 15
          }, this),
          " Award Points"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 491,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 489,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Members.jsx?raw=",
      lineNumber: 480,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Members.jsx?raw=",
      lineNumber: 479,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Members.jsx?raw=",
    lineNumber: 193,
    columnNumber: 5
  }, this);
}