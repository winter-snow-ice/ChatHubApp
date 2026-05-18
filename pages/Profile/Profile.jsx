function Profile() {
  _s();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    bio: "",
    status: "online",
    theme_color: "default",
    username: "",
    social_twitter: "",
    social_instagram: "",
    social_linkedin: "",
    social_github: "",
    chess_lichess: "",
    chess_com: "",
    chess_elo: "",
    chess_playing_style: "",
    chess_favorite_openings: "",
    chess_achievements: ""
  });
  const [uploading, setUploading] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState(null);
  const fetchUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    setFormData({
      bio: currentUser.bio || "",
      status: currentUser.status || "online",
      theme_color: currentUser.theme_color || "default",
      username: currentUser.username || "",
      social_twitter: currentUser.social_twitter || "",
      social_instagram: currentUser.social_instagram || "",
      social_linkedin: currentUser.social_linkedin || "",
      social_github: currentUser.social_github || "",
      chess_lichess: currentUser.chess_lichess || "",
      chess_com: currentUser.chess_com || "",
      chess_elo: currentUser.chess_elo ? String(currentUser.chess_elo) : "",
      chess_playing_style: currentUser.chess_playing_style || "",
      chess_favorite_openings: currentUser.chess_favorite_openings || "",
      chess_achievements: currentUser.chess_achievements || "",
      is_unsubscribed: currentUser.is_unsubscribed || false
    });
    setPreviewUrl(currentUser.profile_picture_url);
    setBannerPreviewUrl(currentUser.banner_url);
  };
  useEffect(() => {
    fetchUser();
  }, []);
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setPreviewUrl(file_url);
    } catch (error) {
      console.error("Error uploading file:", error);
    }
    setUploading(false);
  };
  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setBannerPreviewUrl(file_url);
    } catch (error) {
      console.error("Error uploading banner:", error);
    }
    setUploadingBanner(false);
  };
  const handleSave = async () => {
    setSaving(true);
    try {
      const updateData = {
        bio: formData.bio,
        status: formData.status,
        theme_color: formData.theme_color,
        username: formData.username,
        social_twitter: formData.social_twitter,
        social_instagram: formData.social_instagram,
        social_linkedin: formData.social_linkedin,
        social_github: formData.social_github,
        chess_lichess: formData.chess_lichess,
        chess_com: formData.chess_com,
        chess_elo: formData.chess_elo ? Number(formData.chess_elo) : null,
        chess_playing_style: formData.chess_playing_style,
        chess_favorite_openings: formData.chess_favorite_openings,
        chess_achievements: formData.chess_achievements,
        is_unsubscribed: formData.is_unsubscribed
      };
      if (previewUrl && previewUrl !== user?.profile_picture_url) {
        updateData.profile_picture_url = previewUrl;
      }
      if (bannerPreviewUrl && bannerPreviewUrl !== user?.banner_url) {
        updateData.banner_url = bannerPreviewUrl;
      }
      await base44.auth.updateMe(updateData);
      navigate(createPageUrl("Chat"));
    } catch (error) {
      console.error("Error saving profile:", error);
    }
    setSaving(false);
  };
  if (!user) {
    return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Loader2, { className: "w-8 h-8 animate-spin text-purple-500" }, void 0, false, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 167,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 166,
      columnNumber: 7
    }, this);
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-2xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "mb-8", children: [
      /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900 mb-2", children: "Edit Profile" }, void 0, false, {
        fileName: "/app/src/pages/Profile.jsx?raw=",
        lineNumber: 176,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "Customize your profile information" }, void 0, false, {
        fileName: "/app/src/pages/Profile.jsx?raw=",
        lineNumber: 177,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 175,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(PremiumExpiredBanner, { user, onUpgradeSuccess: fetchUser }, void 0, false, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 180,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "mb-6", children: /* @__PURE__ */ jsxDEV(PremiumButton, { user, onUpgradeSuccess: fetchUser }, void 0, false, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 183,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 182,
      columnNumber: 9
    }, this),
    user.reputation > 0 && /* @__PURE__ */ jsxDEV("div", { className: "mb-4 flex items-center gap-3 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "text-2xl", children: "⭐" }, void 0, false, {
        fileName: "/app/src/pages/Profile.jsx?raw=",
        lineNumber: 189,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-yellow-700 font-medium", children: "Reputation Score" }, void 0, false, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 191,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-xl font-bold text-yellow-900", children: user.reputation }, void 0, false, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 192,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Profile.jsx?raw=",
        lineNumber: 190,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "ml-2", children: /* @__PURE__ */ jsxDEV(RepBadge, { reputation: user.reputation }, void 0, false, {
        fileName: "/app/src/pages/Profile.jsx?raw=",
        lineNumber: 195,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Profile.jsx?raw=",
        lineNumber: 194,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 188,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "mb-6", children: /* @__PURE__ */ jsxDEV(StreakBadge, { streak: user.daily_streak || 0, longestStreak: user.longest_streak || 0 }, void 0, false, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 202,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 201,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(Card, { className: "bg-gradient-to-r from-purple-100 to-pink-100 border-purple-200 shadow-xl mb-6", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-4", children: [
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-purple-700 font-semibold", children: [
            "Level ",
            Math.floor(Math.sqrt((user.xp || 0) / 10))
          ] }, void 0, true, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 210,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-2xl font-bold text-purple-900", children: [
            user.xp || 0,
            " XP"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 211,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 209,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV("span", { className: "text-white font-bold text-xl", children: Math.floor(Math.sqrt((user.xp || 0) / 10)) }, void 0, false, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 214,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 213,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Profile.jsx?raw=",
        lineNumber: 208,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flex justify-between text-sm text-purple-700", children: [
          /* @__PURE__ */ jsxDEV("span", { children: [
            "Progress to Level ",
            Math.floor(Math.sqrt((user.xp || 0) / 10)) + 1
          ] }, void 0, true, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 219,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("span", { children: [
            (() => {
              const currentXP = user.xp || 0;
              const currentLevel = Math.floor(Math.sqrt(currentXP / 10));
              const nextLevel = currentLevel + 1;
              const xpForNextLevel = nextLevel * nextLevel * 10;
              return xpForNextLevel - currentXP;
            })(),
            " XP needed"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 220,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 218,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "w-full bg-purple-200 rounded-full h-3 overflow-hidden", children: /* @__PURE__ */ jsxDEV(
          "div",
          {
            className: "bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full transition-all duration-500",
            style: {
              width: `${(() => {
                const currentXP = user.xp || 0;
                const currentLevel = Math.floor(Math.sqrt(currentXP / 10));
                const nextLevel = currentLevel + 1;
                const xpForCurrentLevel = currentLevel * currentLevel * 10;
                const xpForNextLevel = nextLevel * nextLevel * 10;
                return ((currentXP - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel) * 100).toFixed(1);
              })()}%`
            }
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 231,
            columnNumber: 17
          },
          this
        ) }, void 0, false, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 230,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-purple-600 text-center", children: [
          (() => {
            const currentXP = user.xp || 0;
            const currentLevel = Math.floor(Math.sqrt(currentXP / 10));
            const nextLevel = currentLevel + 1;
            const xpForCurrentLevel = currentLevel * currentLevel * 10;
            const xpForNextLevel = nextLevel * nextLevel * 10;
            return ((currentXP - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel) * 100).toFixed(1);
          })(),
          "% complete"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 245,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Profile.jsx?raw=",
        lineNumber: 217,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 207,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 206,
      columnNumber: 9
    }, this),
    user.achievements && user.achievements.length > 0 && /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 backdrop-blur-sm border-purple-100 shadow-xl mb-6", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6", children: /* @__PURE__ */ jsxDEV(AchievementDisplay, { userAchievements: user.achievements, showAll: true }, void 0, false, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 262,
      columnNumber: 15
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 261,
      columnNumber: 13
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 260,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 backdrop-blur-sm border-purple-100 shadow-xl overflow-hidden", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "relative h-32 bg-gradient-to-r from-gray-100 to-gray-200", children: [
        bannerPreviewUrl && /* @__PURE__ */ jsxDEV(
          "img",
          {
            src: bannerPreviewUrl,
            alt: "Banner",
            className: "w-full h-full object-cover"
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 271,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          "label",
          {
            htmlFor: "banner-upload",
            className: "absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full cursor-pointer transition-colors backdrop-blur-sm",
            children: uploadingBanner ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-5 h-5 animate-spin" }, void 0, false, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 282,
              columnNumber: 15
            }, this) : /* @__PURE__ */ jsxDEV(ImageIcon, { className: "w-5 h-5" }, void 0, false, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 284,
              columnNumber: 15
            }, this)
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 277,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          "input",
          {
            id: "banner-upload",
            type: "file",
            accept: "image/*",
            onChange: handleBannerUpload,
            className: "hidden",
            disabled: uploadingBanner
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 287,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/app/src/pages/Profile.jsx?raw=",
        lineNumber: 269,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-purple-100 pt-16 relative", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "absolute -top-16 left-6", children: /* @__PURE__ */ jsxDEV("div", { className: "relative", children: [
          previewUrl ? /* @__PURE__ */ jsxDEV(
            "img",
            {
              src: previewUrl,
              alt: "Profile",
              className: `w-32 h-32 rounded-full object-cover shadow-lg border-4 border-white ${user.is_premium ? "ring-4 ring-yellow-200" : ""}`
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 302,
              columnNumber: 17
            },
            this
          ) : /* @__PURE__ */ jsxDEV("div", { className: `w-32 h-32 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center shadow-lg border-4 border-white ${user.is_premium ? "ring-4 ring-yellow-300" : ""}`, children: /* @__PURE__ */ jsxDEV("span", { className: "text-white font-bold text-4xl", children: user.full_name?.[0]?.toUpperCase() || "U" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 313,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 310,
            columnNumber: 17
          }, this),
          user.is_premium && /* @__PURE__ */ jsxDEV("div", { className: "absolute -top-1 -right-1 w-9 h-9 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white", children: /* @__PURE__ */ jsxDEV(Crown, { className: "w-5 h-5 text-white" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 320,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 319,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(
            "label",
            {
              htmlFor: "profile-upload",
              className: "absolute bottom-1 right-1 w-9 h-9 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center cursor-pointer hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg border-2 border-white",
              children: uploading ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 text-white animate-spin" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 328,
                columnNumber: 19
              }, this) : /* @__PURE__ */ jsxDEV(Camera, { className: "w-4 h-4 text-white" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 330,
                columnNumber: 19
              }, this)
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 323,
              columnNumber: 17
            },
            this
          ),
          /* @__PURE__ */ jsxDEV(
            "input",
            {
              id: "profile-upload",
              type: "file",
              accept: "image/*",
              onChange: handleFileUpload,
              className: "hidden",
              disabled: uploading
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 333,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 300,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 299,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(CardTitle, { className: "flex items-center gap-2 pt-2 ml-36", children: [
          "Profile Settings",
          user.is_premium && /* @__PURE__ */ jsxDEV(Crown, { className: "w-5 h-5 text-yellow-500" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 347,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 344,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Profile.jsx?raw=",
        lineNumber: 297,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6 space-y-6", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { htmlFor: "username", children: "Username" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 354,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              id: "username",
              value: formData.username,
              onChange: (e) => setFormData({ ...formData, username: e.target.value.replace(/[^a-zA-Z0-9_]/g, "") }),
              placeholder: "Set your username",
              maxLength: 20
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 355,
              columnNumber: 15
            },
            this
          ),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500", children: "Publicly displayed name (letters, numbers, underscore only)" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 362,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 353,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Full Name (Private)" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 366,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              value: user.full_name || "",
              disabled: true,
              className: "bg-gray-50"
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 367,
              columnNumber: 15
            },
            this
          ),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500", children: "Only visible to admins" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 372,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 365,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Email" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 376,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              value: user.email || "",
              disabled: true,
              className: "bg-gray-50"
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 377,
              columnNumber: 15
            },
            this
          ),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500", children: "Email cannot be changed" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 382,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 375,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { htmlFor: "theme", children: "Profile Theme" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 387,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Select,
            {
              value: formData.theme_color,
              onValueChange: (value) => setFormData({ ...formData, theme_color: value }),
              children: [
                /* @__PURE__ */ jsxDEV(SelectTrigger, { className: "border-purple-200 focus:border-purple-400", children: /* @__PURE__ */ jsxDEV(SelectValue, { placeholder: "Select theme" }, void 0, false, {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 393,
                  columnNumber: 19
                }, this) }, void 0, false, {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 392,
                  columnNumber: 17
                }, this),
                /* @__PURE__ */ jsxDEV(SelectContent, { children: [
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "default", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "w-4 h-4 rounded-full bg-purple-500" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 398,
                      columnNumber: 23
                    }, this),
                    "Default (Purple)"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 397,
                    columnNumber: 21
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 396,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "ocean", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "w-4 h-4 rounded-full bg-cyan-500" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 404,
                      columnNumber: 23
                    }, this),
                    "Ocean (Blue)"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 403,
                    columnNumber: 21
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 402,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "forest", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "w-4 h-4 rounded-full bg-emerald-500" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 410,
                      columnNumber: 23
                    }, this),
                    "Forest (Green)"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 409,
                    columnNumber: 21
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 408,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "sunset", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "w-4 h-4 rounded-full bg-orange-500" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 416,
                      columnNumber: 23
                    }, this),
                    "Sunset (Orange)"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 415,
                    columnNumber: 21
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 414,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "midnight", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "w-4 h-4 rounded-full bg-slate-700" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 422,
                      columnNumber: 23
                    }, this),
                    "Midnight (Dark)"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 421,
                    columnNumber: 21
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 420,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "berry", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "w-4 h-4 rounded-full bg-pink-600" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 428,
                      columnNumber: 23
                    }, this),
                    "Berry (Pink)"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 427,
                    columnNumber: 21
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 426,
                    columnNumber: 19
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 395,
                  columnNumber: 17
                }, this)
              ]
            },
            void 0,
            true,
            {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 388,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 386,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-4 pt-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Social Links" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 438,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: /* @__PURE__ */ jsxDEV("div", { className: "relative", children: [
              /* @__PURE__ */ jsxDEV(Twitter, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 442,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV(
                Input,
                {
                  placeholder: "Twitter URL",
                  className: "pl-9",
                  value: formData.social_twitter,
                  onChange: (e) => setFormData({ ...formData, social_twitter: e.target.value })
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 443,
                  columnNumber: 21
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 441,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 440,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: /* @__PURE__ */ jsxDEV("div", { className: "relative", children: [
              /* @__PURE__ */ jsxDEV(Instagram, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 453,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV(
                Input,
                {
                  placeholder: "Instagram URL",
                  className: "pl-9",
                  value: formData.social_instagram,
                  onChange: (e) => setFormData({ ...formData, social_instagram: e.target.value })
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 454,
                  columnNumber: 21
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 452,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 451,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: /* @__PURE__ */ jsxDEV("div", { className: "relative", children: [
              /* @__PURE__ */ jsxDEV(Linkedin, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 464,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV(
                Input,
                {
                  placeholder: "LinkedIn URL",
                  className: "pl-9",
                  value: formData.social_linkedin,
                  onChange: (e) => setFormData({ ...formData, social_linkedin: e.target.value })
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 465,
                  columnNumber: 21
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 463,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 462,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: /* @__PURE__ */ jsxDEV("div", { className: "relative", children: [
              /* @__PURE__ */ jsxDEV(Github, { className: "w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 475,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV(
                Input,
                {
                  placeholder: "GitHub URL",
                  className: "pl-9",
                  value: formData.social_github,
                  onChange: (e) => setFormData({ ...formData, social_github: e.target.value })
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 476,
                  columnNumber: 21
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 474,
              columnNumber: 19
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 473,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 439,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 437,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-4 pt-2 border-t border-purple-100", children: [
          /* @__PURE__ */ jsxDEV(Label, { className: "text-base font-bold text-gray-800 flex items-center gap-2", children: "♟️ Chess Profile" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 489,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxDEV(Label, { className: "text-xs text-gray-500", children: "Lichess Username" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 492,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(
                Input,
                {
                  value: formData.chess_lichess,
                  onChange: (e) => setFormData({ ...formData, chess_lichess: e.target.value }),
                  placeholder: "your-lichess-username"
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 493,
                  columnNumber: 19
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 491,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxDEV(Label, { className: "text-xs text-gray-500", children: "Chess.com Username" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 500,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(
                Input,
                {
                  value: formData.chess_com,
                  onChange: (e) => setFormData({ ...formData, chess_com: e.target.value }),
                  placeholder: "your-chess-com-username"
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 501,
                  columnNumber: 19
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 499,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxDEV(Label, { className: "text-xs text-gray-500", children: "ELO Rating" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 508,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(
                Input,
                {
                  type: "number",
                  value: formData.chess_elo,
                  onChange: (e) => setFormData({ ...formData, chess_elo: e.target.value }),
                  placeholder: "e.g. 1500",
                  min: 100,
                  max: 3500
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 509,
                  columnNumber: 19
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 507,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxDEV(Label, { className: "text-xs text-gray-500", children: "Playing Style" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 518,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(
                "select",
                {
                  value: formData.chess_playing_style,
                  onChange: (e) => setFormData({ ...formData, chess_playing_style: e.target.value }),
                  className: "w-full h-10 px-3 border border-gray-200 rounded-md text-sm",
                  children: [
                    /* @__PURE__ */ jsxDEV("option", { value: "", children: "Select style..." }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 524,
                      columnNumber: 21
                    }, this),
                    /* @__PURE__ */ jsxDEV("option", { value: "aggressive", children: "⚔️ Aggressive" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 525,
                      columnNumber: 21
                    }, this),
                    /* @__PURE__ */ jsxDEV("option", { value: "positional", children: "🏰 Positional" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 526,
                      columnNumber: 21
                    }, this),
                    /* @__PURE__ */ jsxDEV("option", { value: "tactical", children: "💡 Tactical" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 527,
                      columnNumber: 21
                    }, this),
                    /* @__PURE__ */ jsxDEV("option", { value: "endgame", children: "⏳ Endgame Specialist" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 528,
                      columnNumber: 21
                    }, this),
                    /* @__PURE__ */ jsxDEV("option", { value: "defensive", children: "🛡️ Defensive" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 529,
                      columnNumber: 21
                    }, this),
                    /* @__PURE__ */ jsxDEV("option", { value: "balanced", children: "⚖️ Balanced" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 530,
                      columnNumber: 21
                    }, this)
                  ]
                },
                void 0,
                true,
                {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 519,
                  columnNumber: 19
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 517,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 490,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxDEV(Label, { className: "text-xs text-gray-500", children: "Favorite Openings" }, void 0, false, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 535,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(
              Input,
              {
                value: formData.chess_favorite_openings,
                onChange: (e) => setFormData({ ...formData, chess_favorite_openings: e.target.value }),
                placeholder: "e.g. Sicilian Defense, King's Indian, Ruy Lopez..."
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 536,
                columnNumber: 17
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 534,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxDEV(Label, { className: "text-xs text-gray-500", children: "Chess Achievements & Titles" }, void 0, false, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 543,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(
              Input,
              {
                value: formData.chess_achievements,
                onChange: (e) => setFormData({ ...formData, chess_achievements: e.target.value }),
                placeholder: "e.g. Club Champion 2024, FIDE Candidate Master..."
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 544,
                columnNumber: 17
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 542,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 488,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { htmlFor: "bio", children: "Bio" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 554,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Textarea,
            {
              id: "bio",
              value: formData.bio,
              onChange: (e) => setFormData({ ...formData, bio: e.target.value }),
              placeholder: "Tell us about yourself...",
              className: "resize-none h-24 border-purple-200 focus:border-purple-400",
              maxLength: 200
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 555,
              columnNumber: 15
            },
            this
          ),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500", children: [
            formData.bio.length,
            "/200 characters"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 563,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 553,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV(Label, { htmlFor: "status", children: "Status" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 568,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(
            Select,
            {
              value: formData.status,
              onValueChange: (value) => setFormData({ ...formData, status: value }),
              children: [
                /* @__PURE__ */ jsxDEV(SelectTrigger, { className: "border-purple-200 focus:border-purple-400", children: /* @__PURE__ */ jsxDEV(SelectValue, { placeholder: "Select status" }, void 0, false, {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 574,
                  columnNumber: 19
                }, this) }, void 0, false, {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 573,
                  columnNumber: 17
                }, this),
                /* @__PURE__ */ jsxDEV(SelectContent, { children: [
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "online", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "w-2 h-2 rounded-full bg-green-500" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 579,
                      columnNumber: 23
                    }, this),
                    "Online"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 578,
                    columnNumber: 21
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 577,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "away", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "w-2 h-2 rounded-full bg-yellow-500" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 585,
                      columnNumber: 23
                    }, this),
                    "Away"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 584,
                    columnNumber: 21
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 583,
                    columnNumber: 19
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "offline", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "w-2 h-2 rounded-full bg-gray-400" }, void 0, false, {
                      fileName: "/app/src/pages/Profile.jsx?raw=",
                      lineNumber: 591,
                      columnNumber: 23
                    }, this),
                    "Offline"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 590,
                    columnNumber: 21
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Profile.jsx?raw=",
                    lineNumber: 589,
                    columnNumber: 19
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 576,
                  columnNumber: 17
                }, this)
              ]
            },
            void 0,
            true,
            {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 569,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 567,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxDEV("label", { className: "text-sm font-semibold text-gray-700 block", children: "Email Notifications" }, void 0, false, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 601,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-200", children: [
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("p", { className: "text-sm font-medium text-gray-800", children: "Newsletters & Updates" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 604,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500", children: "Receive newsletters and platform update emails" }, void 0, false, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 605,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 603,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(
              "button",
              {
                type: "button",
                onClick: () => setFormData((f) => ({ ...f, is_unsubscribed: !f.is_unsubscribed })),
                className: `relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.is_unsubscribed ? "bg-gray-300" : "bg-purple-500"}`,
                children: /* @__PURE__ */ jsxDEV("span", { className: `inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.is_unsubscribed ? "translate-x-1" : "translate-x-6"}` }, void 0, false, {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 614,
                  columnNumber: 19
                }, this)
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 607,
                columnNumber: 17
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/src/pages/Profile.jsx?raw=",
            lineNumber: 602,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 600,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "flex gap-3 pt-4", children: [
          /* @__PURE__ */ jsxDEV(
            Button,
            {
              variant: "outline",
              onClick: () => navigate(createPageUrl("Chat")),
              className: "flex-1",
              disabled: saving,
              children: "Cancel"
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 623,
              columnNumber: 15
            },
            this
          ),
          /* @__PURE__ */ jsxDEV(
            Button,
            {
              onClick: handleSave,
              disabled: saving,
              className: "flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600",
              children: saving ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
                /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 mr-2 animate-spin" }, void 0, false, {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 638,
                  columnNumber: 21
                }, this),
                "Saving..."
              ] }, void 0, true, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 637,
                columnNumber: 17
              }, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
                /* @__PURE__ */ jsxDEV(Save, { className: "w-4 h-4 mr-2" }, void 0, false, {
                  fileName: "/app/src/pages/Profile.jsx?raw=",
                  lineNumber: 643,
                  columnNumber: 21
                }, this),
                "Save Changes"
              ] }, void 0, true, {
                fileName: "/app/src/pages/Profile.jsx?raw=",
                lineNumber: 642,
                columnNumber: 17
              }, this)
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Profile.jsx?raw=",
              lineNumber: 631,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Profile.jsx?raw=",
          lineNumber: 622,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Profile.jsx?raw=",
        lineNumber: 351,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Profile.jsx?raw=",
      lineNumber: 267,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Profile.jsx?raw=",
    lineNumber: 174,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Profile.jsx?raw=",
    lineNumber: 173,
    columnNumber: 5
  }, this);
}