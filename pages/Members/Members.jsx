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
  const isAdmin = currentUser?.role === "admin";
  const visibleUsers = isAdmin ? users : users.filter((u) => !u.is_ghost);
  const filteredUsers = repFilter === "all" ? visibleUsers : repFilter === "top" ? visibleUsers.filter((u) => (u.reputation || 0) >= 500) : repFilter === "expert" ? visibleUsers.filter((u) => (u.reputation || 0) >= 200) : visibleUsers.filter((u) => (u.reputation || 0) >= 50);
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "max-w-5xl mx-auto", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "mb-8", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 mb-2", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV(Users, { className: "w-7 h-7 text-white" }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 179,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 178,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900", children: "Members" }, void 0, false, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 182,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "Everyone in the chat community" }, void 0, false, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 183,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 181,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 177,
        columnNumber: 11
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 176,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 backdrop-blur-sm border-purple-100 shadow-xl mb-6", children: [
        /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-purple-100", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between flex-wrap gap-2", children: [
          /* @__PURE__ */ jsxDEV(CardTitle, { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(UserCircle, { className: "w-5 h-5 text-purple-500" }, void 0, false, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 192,
              columnNumber: 17
            }, this),
            "All Members (",
            filteredUsers.length,
            ")",
            /* @__PURE__ */ jsxDEV(InspectButton, { inspectId: "members-list", active: inspectActive }, void 0, false, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 194,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 191,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(Star, { className: "w-4 h-4 text-yellow-500" }, void 0, false, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 197,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(Select, { value: repFilter, onValueChange: setRepFilter, children: [
              /* @__PURE__ */ jsxDEV(SelectTrigger, { className: "w-40 h-8 text-xs", children: /* @__PURE__ */ jsxDEV(SelectValue, { placeholder: "Filter by rep..." }, void 0, false, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 200,
                columnNumber: 21
              }, this) }, void 0, false, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 199,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(SelectContent, { children: [
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "all", children: "All Members" }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 203,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "regular", children: "Regular+ (50+)" }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 204,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "expert", children: "Expert+ (200+)" }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 205,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectItem, { value: "top", children: "Top Contributor (500+)" }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 206,
                  columnNumber: 21
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 202,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 198,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 196,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 190,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 189,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6", children: isLoading ? /* @__PURE__ */ jsxDEV("div", { className: "space-y-4", children: Array(3).fill(0).map(
          (_, i) => /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-4 p-4", children: [
            /* @__PURE__ */ jsxDEV(Skeleton, { className: "w-16 h-16 rounded-full" }, void 0, false, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 217,
              columnNumber: 21
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex-1", children: [
              /* @__PURE__ */ jsxDEV(Skeleton, { className: "h-5 w-32 mb-2" }, void 0, false, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 219,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV(Skeleton, { className: "h-4 w-48 mb-2" }, void 0, false, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 220,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV(Skeleton, { className: "h-4 w-40" }, void 0, false, {
                fileName: "/app/src/pages/Members.jsx?raw=",
                lineNumber: 221,
                columnNumber: 23
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 218,
              columnNumber: 21
            }, this)
          ] }, i, true, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 216,
            columnNumber: 15
          }, this)
        ) }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 214,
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
                    lineNumber: 248,
                    columnNumber: 27
                  },
                  this
                ) }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 247,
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
                        lineNumber: 259,
                        columnNumber: 25
                      },
                      this
                    ) : /* @__PURE__ */ jsxDEV("div", { className: `w-16 h-16 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center shadow-lg border-4 border-white ${user.is_premium ? "ring-4 ring-yellow-300" : ""}`, children: /* @__PURE__ */ jsxDEV("span", { className: "text-white font-bold text-2xl", children: user.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U" }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 272,
                      columnNumber: 31
                    }, this) }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 269,
                      columnNumber: 25
                    }, this),
                    user.is_premium && /* @__PURE__ */ jsxDEV("div", { className: "absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white", children: /* @__PURE__ */ jsxDEV(Crown, { className: "w-3.5 h-3.5 text-white" }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 279,
                      columnNumber: 31
                    }, this) }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 278,
                      columnNumber: 25
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white shadow-sm flex items-center justify-center bg-white", children: /* @__PURE__ */ jsxDEV("div", { className: `w-3 h-3 rounded-full ${user.status === "online" ? "bg-green-500" : user.status === "away" ? "bg-yellow-500" : "bg-gray-400"}` }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 283,
                      columnNumber: 29
                    }, this) }, void 0, false, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 282,
                      columnNumber: 27
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 257,
                    columnNumber: 25
                  }, this),
                  /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0 pt-1", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 mb-2 flex-wrap", children: [
                      /* @__PURE__ */ jsxDEV("h3", { className: "font-semibold text-gray-900 text-lg flex items-center gap-2", children: [
                        user.username || "Anonymous",
                        /* @__PURE__ */ jsxDEV(InspectButton, { inspectId: "member-card", active: inspectActive }, void 0, false, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 294,
                          columnNumber: 31
                        }, this)
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 292,
                        columnNumber: 29
                      }, this),
                      user.is_premium && /* @__PURE__ */ jsxDEV(Fragment, { children: [
                        /* @__PURE__ */ jsxDEV(Badge, { className: "bg-gradient-to-r from-yellow-400 to-amber-500 text-white border-0", children: [
                          /* @__PURE__ */ jsxDEV(Crown, { className: "w-3 h-3 mr-1" }, void 0, false, {
                            fileName: "/app/src/pages/Members.jsx?raw=",
                            lineNumber: 299,
                            columnNumber: 35
                          }, this),
                          "Premium"
                        ] }, void 0, true, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 298,
                          columnNumber: 33
                        }, this),
                        /* @__PURE__ */ jsxDEV(Badge, { className: "bg-gradient-to-r from-pink-400 to-rose-500 text-white border-0", children: [
                          /* @__PURE__ */ jsxDEV(Heart, { className: "w-3 h-3 mr-1" }, void 0, false, {
                            fileName: "/app/src/pages/Members.jsx?raw=",
                            lineNumber: 303,
                            columnNumber: 35
                          }, this),
                          "Supporter"
                        ] }, void 0, true, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 302,
                          columnNumber: 33
                        }, this)
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 297,
                        columnNumber: 27
                      }, this),
                      user.role === "admin" && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-gradient-to-r from-red-400 to-orange-400 text-white border-0", children: [
                        /* @__PURE__ */ jsxDEV(Shield, { className: "w-3 h-3 mr-1" }, void 0, false, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 310,
                          columnNumber: 33
                        }, this),
                        "Admin"
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 309,
                        columnNumber: 27
                      }, this),
                      user.is_moderator && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-blue-500 text-white border-0", children: [
                        /* @__PURE__ */ jsxDEV(Shield, { className: "w-3 h-3 mr-1" }, void 0, false, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 316,
                          columnNumber: 33
                        }, this),
                        "Mod"
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 315,
                        columnNumber: 27
                      }, this),
                      user.is_gifter && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-green-500 text-white border-0", title: "Gifted Premium to others", children: [
                        /* @__PURE__ */ jsxDEV("span", { className: "mr-1", children: "💸" }, void 0, false, {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 322,
                          columnNumber: 34
                        }, this),
                        "Gifter"
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 321,
                        columnNumber: 27
                      }, this),
                      user.reputation >= 50 && /* @__PURE__ */ jsxDEV(RepBadge, { reputation: user.reputation }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 326,
                        columnNumber: 57
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 291,
                      columnNumber: 27
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 text-sm text-gray-600 mb-2", children: [
                      /* @__PURE__ */ jsxDEV(Mail, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 329,
                        columnNumber: 29
                      }, this),
                      /* @__PURE__ */ jsxDEV("span", { className: "truncate", children: user.email }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 330,
                        columnNumber: 29
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 328,
                      columnNumber: 27
                    }, this),
                    user.bio && /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-600 mb-3 italic", children: [
                      '"',
                      user.bio,
                      '"'
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 333,
                      columnNumber: 25
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2", children: [
                      user.social_twitter && /* @__PURE__ */ jsxDEV("a", { href: user.social_twitter, target: "_blank", rel: "noopener noreferrer", className: "text-gray-400 hover:text-blue-400 transition-colors", children: /* @__PURE__ */ jsxDEV(Twitter, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 340,
                        columnNumber: 33
                      }, this) }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 339,
                        columnNumber: 27
                      }, this),
                      user.social_instagram && /* @__PURE__ */ jsxDEV("a", { href: user.social_instagram, target: "_blank", rel: "noopener noreferrer", className: "text-gray-400 hover:text-pink-500 transition-colors", children: /* @__PURE__ */ jsxDEV(Instagram, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 345,
                        columnNumber: 33
                      }, this) }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 344,
                        columnNumber: 27
                      }, this),
                      user.social_linkedin && /* @__PURE__ */ jsxDEV("a", { href: user.social_linkedin, target: "_blank", rel: "noopener noreferrer", className: "text-gray-400 hover:text-blue-600 transition-colors", children: /* @__PURE__ */ jsxDEV(Linkedin, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 350,
                        columnNumber: 33
                      }, this) }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 349,
                        columnNumber: 27
                      }, this),
                      user.social_github && /* @__PURE__ */ jsxDEV("a", { href: user.social_github, target: "_blank", rel: "noopener noreferrer", className: "text-gray-400 hover:text-gray-900 transition-colors", children: /* @__PURE__ */ jsxDEV(Github, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 355,
                        columnNumber: 33
                      }, this) }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 354,
                        columnNumber: 27
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 337,
                      columnNumber: 27
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "mt-3 flex items-center justify-between", children: [
                      /* @__PURE__ */ jsxDEV(StatusIndicator, { status: user.status || "offline" }, void 0, false, {
                        fileName: "/app/src/pages/Members.jsx?raw=",
                        lineNumber: 361,
                        columnNumber: 29
                      }, this),
                      isAdmin && !user.is_premium && /* @__PURE__ */ jsxDEV(
                        Button,
                        {
                          size: "sm",
                          variant: "outline",
                          onClick: () => openPremiumDialog(user),
                          className: "text-yellow-600 hover:bg-yellow-50 border-yellow-300",
                          children: [
                            /* @__PURE__ */ jsxDEV(Gift, { className: "w-3 h-3 mr-1" }, void 0, false, {
                              fileName: "/app/src/pages/Members.jsx?raw=",
                              lineNumber: 369,
                              columnNumber: 33
                            }, this),
                            "Gift Premium"
                          ]
                        },
                        void 0,
                        true,
                        {
                          fileName: "/app/src/pages/Members.jsx?raw=",
                          lineNumber: 363,
                          columnNumber: 27
                        },
                        this
                      )
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Members.jsx?raw=",
                      lineNumber: 360,
                      columnNumber: 27
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 290,
                    columnNumber: 25
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 256,
                  columnNumber: 23
                }, this)
              ]
            },
            user.id,
            true,
            {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 240,
              columnNumber: 19
            },
            this
          );
        }) }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 227,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 212,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 188,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Members.jsx?raw=",
      lineNumber: 175,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(Dialog, { open: premiumDialogOpen, onOpenChange: setPremiumDialogOpen, children: /* @__PURE__ */ jsxDEV(DialogContent, { children: [
      /* @__PURE__ */ jsxDEV(DialogHeader, { children: /* @__PURE__ */ jsxDEV(DialogTitle, { children: "Gift Premium Membership" }, void 0, false, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 388,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 387,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "space-y-4 py-4", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Duration" }, void 0, false, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 392,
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
                  lineNumber: 398,
                  columnNumber: 19
                }, this) }, void 0, false, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 397,
                  columnNumber: 17
                }, this),
                /* @__PURE__ */ jsxDEV(SelectContent, { children: [
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "1", children: "1 Month" }, void 0, false, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 401,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "3", children: "3 Months" }, void 0, false, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 402,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "6", children: "6 Months" }, void 0, false, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 403,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "12", children: "1 Year" }, void 0, false, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 404,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "custom", children: "Custom Duration" }, void 0, false, {
                    fileName: "/app/src/pages/Members.jsx?raw=",
                    lineNumber: 405,
                    columnNumber: 19
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Members.jsx?raw=",
                  lineNumber: 400,
                  columnNumber: 17
                }, this)
              ]
            },
            void 0,
            true,
            {
              fileName: "/app/src/pages/Members.jsx?raw=",
              lineNumber: 393,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 391,
          columnNumber: 13
        }, this),
        premiumDuration === "custom" && /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Custom Duration (Months)" }, void 0, false, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 412,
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
              lineNumber: 413,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 411,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500", children: "User will receive premium benefits immediately. As the gifter, you will receive the Gifter badge." }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 423,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 390,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(DialogFooter, { children: [
        /* @__PURE__ */ jsxDEV(Button, { variant: "outline", onClick: () => {
          setPremiumDialogOpen(false);
          setSelectedUser(null);
        }, children: "Cancel" }, void 0, false, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 428,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(Button, { className: "bg-yellow-500 hover:bg-yellow-600 text-white", onClick: proceedToPayment, children: [
          /* @__PURE__ */ jsxDEV(Gift, { className: "w-4 h-4 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/Members.jsx?raw=",
            lineNumber: 433,
            columnNumber: 15
          }, this),
          "Proceed to Payment"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Members.jsx?raw=",
          lineNumber: 432,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Members.jsx?raw=",
        lineNumber: 427,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Members.jsx?raw=",
      lineNumber: 386,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Members.jsx?raw=",
      lineNumber: 385,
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
        lineNumber: 440,
        columnNumber: 7
      },
      this
    )
  ] }, void 0, true, {
    fileName: "/app/src/pages/Members.jsx?raw=",
    lineNumber: 174,
    columnNumber: 5
  }, this);
}