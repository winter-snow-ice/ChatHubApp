function Videos() {
  _s();
  const [user, setUser] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    fetchUser();
  }, []);
  const { data: videos = [] } = useQuery({
    queryKey: ["videos"],
    queryFn: () => base44.entities.Video.list("-created_date", 100),
    initialData: []
  });
  const incrementViewsMutation = useMutation({
    mutationFn: async (videoId) => {
      const video = videos.find((v) => v.id === videoId);
      await base44.entities.Video.update(videoId, { views: (video.views || 0) + 1 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["videos"] });
    }
  });
  const toggleLikeMutation = useMutation({
    mutationFn: async ({ videoId, likes }) => {
      await base44.entities.Video.update(videoId, { likes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["videos"] });
    }
  });
  const addVideoMutation = useMutation({
    mutationFn: async (videoData) => {
      return base44.entities.Video.create(videoData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["videos"] });
      setAddDialogOpen(false);
      setSearchQuery("");
      setSearchResults([]);
    }
  });
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Search YouTube for: "${searchQuery}". Return 5 relevant videos with their details.`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            videos: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  youtube_id: { type: "string" },
                  title: { type: "string" },
                  channel_name: { type: "string" },
                  channel_url: { type: "string" },
                  description: { type: "string" },
                  thumbnail_url: { type: "string" },
                  duration: { type: "string" }
                }
              }
            }
          }
        }
      });
      setSearchResults(result.videos || []);
    } catch (error) {
      console.error("Search failed:", error);
      alert("Search failed. Please try again.");
    }
    setSearching(false);
  };
  const handleAddVideo = (video) => {
    addVideoMutation.mutate({
      ...video,
      shared_by_name: user.username || user.full_name,
      shared_by_id: user.id,
      views: 0,
      likes: []
    });
  };
  const handlePlayVideo = (video) => {
    setSelectedVideo(video);
    incrementViewsMutation.mutate(video.id);
  };
  const handleToggleLike = (video) => {
    if (!user) return;
    const likes = video.likes || [];
    const isLiked = likes.includes(user.id);
    const newLikes = isLiked ? likes.filter((id) => id !== user.id) : [...likes, user.id];
    toggleLikeMutation.mutate({ videoId: video.id, likes: newLikes });
  };
  const trendingVideos = [...videos].sort((a, b) => (b.views || 0) - (a.views || 0));
  const recentVideos = [...videos].sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "mb-8", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 mb-4", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "w-12 h-12 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV(Play, { className: "w-6 h-6 text-white" }, void 0, false, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 153,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 152,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex-1", children: [
        /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900", children: "Videos" }, void 0, false, {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 156,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "Watch and share amazing content" }, void 0, false, {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 157,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 155,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV(
        Button,
        {
          onClick: () => setAddDialogOpen(true),
          className: "bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600",
          children: [
            /* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4 mr-2" }, void 0, false, {
              fileName: "/app/src/pages/Videos.jsx?raw=",
              lineNumber: 163,
              columnNumber: 15
            }, this),
            "Add Video"
          ]
        },
        void 0,
        true,
        {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 159,
          columnNumber: 13
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/Videos.jsx?raw=",
      lineNumber: 151,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Videos.jsx?raw=",
      lineNumber: 150,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(Tabs, { defaultValue: "all", className: "mb-6", children: [
      /* @__PURE__ */ jsxDEV(TabsList, { className: "bg-white/80 backdrop-blur-sm", children: [
        /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "all", children: [
          /* @__PURE__ */ jsxDEV(Play, { className: "w-4 h-4 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 172,
            columnNumber: 15
          }, this),
          "All Videos"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 171,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "trending", children: [
          /* @__PURE__ */ jsxDEV(TrendingUp, { className: "w-4 h-4 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 176,
            columnNumber: 15
          }, this),
          "Trending"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 175,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "recent", children: [
          /* @__PURE__ */ jsxDEV(Clock, { className: "w-4 h-4 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 180,
            columnNumber: 15
          }, this),
          "Recent"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 179,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 170,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(TabsContent, { value: "all", className: "mt-6", children: /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: videos.map(
        (video) => /* @__PURE__ */ jsxDEV(
          VideoCard,
          {
            video,
            user,
            onPlay: handlePlayVideo,
            onLike: handleToggleLike
          },
          video.id,
          false,
          {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 188,
            columnNumber: 15
          },
          this
        )
      ) }, void 0, false, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 186,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 185,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(TabsContent, { value: "trending", className: "mt-6", children: /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: trendingVideos.slice(0, 12).map(
        (video) => /* @__PURE__ */ jsxDEV(
          VideoCard,
          {
            video,
            user,
            onPlay: handlePlayVideo,
            onLike: handleToggleLike
          },
          video.id,
          false,
          {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 202,
            columnNumber: 15
          },
          this
        )
      ) }, void 0, false, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 200,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 199,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(TabsContent, { value: "recent", className: "mt-6", children: /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: recentVideos.slice(0, 12).map(
        (video) => /* @__PURE__ */ jsxDEV(
          VideoCard,
          {
            video,
            user,
            onPlay: handlePlayVideo,
            onLike: handleToggleLike
          },
          video.id,
          false,
          {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 216,
            columnNumber: 15
          },
          this
        )
      ) }, void 0, false, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 214,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 213,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Videos.jsx?raw=",
      lineNumber: 169,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(Dialog, { open: !!selectedVideo, onOpenChange: () => setSelectedVideo(null), children: /* @__PURE__ */ jsxDEV(DialogContent, { className: "max-w-5xl max-h-[90vh] overflow-y-auto", children: selectedVideo && /* @__PURE__ */ jsxDEV("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "aspect-video bg-black rounded-lg overflow-hidden", children: /* @__PURE__ */ jsxDEV(
        "iframe",
        {
          src: `https://www.youtube.com/embed/${selectedVideo.youtube_id}?cc_load_policy=1&rel=0`,
          className: "w-full h-full",
          allow: "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
          allowFullScreen: true,
          title: selectedVideo.title
        },
        void 0,
        false,
        {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 234,
          columnNumber: 19
        },
        this
      ) }, void 0, false, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 233,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h2", { className: "text-2xl font-bold text-gray-900 mb-2", children: selectedVideo.title }, void 0, false, {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 243,
          columnNumber: 19
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-4 mb-4", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(Users, { className: "w-4 h-4 text-gray-500" }, void 0, false, {
              fileName: "/app/src/pages/Videos.jsx?raw=",
              lineNumber: 246,
              columnNumber: 23
            }, this),
            /* @__PURE__ */ jsxDEV(
              "a",
              {
                href: selectedVideo.channel_url,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "text-sm font-semibold text-blue-600 hover:underline",
                children: selectedVideo.channel_name
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/Videos.jsx?raw=",
                lineNumber: 247,
                columnNumber: 23
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 245,
            columnNumber: 21
          }, this),
          /* @__PURE__ */ jsxDEV(Badge, { variant: "outline", className: "gap-1", children: [
            /* @__PURE__ */ jsxDEV(Eye, { className: "w-3 h-3" }, void 0, false, {
              fileName: "/app/src/pages/Videos.jsx?raw=",
              lineNumber: 257,
              columnNumber: 23
            }, this),
            selectedVideo.views || 0,
            " views"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 256,
            columnNumber: 21
          }, this),
          /* @__PURE__ */ jsxDEV(
            Button,
            {
              size: "sm",
              variant: "outline",
              onClick: () => handleToggleLike(selectedVideo),
              className: selectedVideo.likes?.includes(user?.id) ? "bg-red-50 border-red-200" : "",
              children: [
                /* @__PURE__ */ jsxDEV(ThumbsUp, { className: "w-4 h-4 mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/Videos.jsx?raw=",
                  lineNumber: 266,
                  columnNumber: 23
                }, this),
                selectedVideo.likes?.length || 0
              ]
            },
            void 0,
            true,
            {
              fileName: "/app/src/pages/Videos.jsx?raw=",
              lineNumber: 260,
              columnNumber: 21
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 244,
          columnNumber: 19
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg", children: selectedVideo.description || "No description available." }, void 0, false, {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 270,
          columnNumber: 19
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "text-xs text-gray-500 mt-4", children: [
          "Shared by ",
          selectedVideo.shared_by_name,
          " • ",
          new Date(selectedVideo.created_date).toLocaleDateString()
        ] }, void 0, true, {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 273,
          columnNumber: 19
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 242,
        columnNumber: 17
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Videos.jsx?raw=",
      lineNumber: 232,
      columnNumber: 13
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Videos.jsx?raw=",
      lineNumber: 230,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Videos.jsx?raw=",
      lineNumber: 229,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(Dialog, { open: addDialogOpen, onOpenChange: setAddDialogOpen, children: /* @__PURE__ */ jsxDEV(DialogContent, { className: "max-w-2xl max-h-[90vh] overflow-y-auto", children: [
      /* @__PURE__ */ jsxDEV(DialogHeader, { children: /* @__PURE__ */ jsxDEV(DialogTitle, { children: "Add Video from YouTube" }, void 0, false, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 286,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 285,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "space-y-4 py-4", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              value: searchQuery,
              onChange: (e) => setSearchQuery(e.target.value),
              placeholder: "Search for videos on YouTube...",
              onKeyPress: (e) => e.key === "Enter" && handleSearch(),
              className: "flex-1"
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Videos.jsx?raw=",
              lineNumber: 290,
              columnNumber: 17
            },
            this
          ),
          /* @__PURE__ */ jsxDEV(Button, { onClick: handleSearch, disabled: searching || !searchQuery.trim(), children: searching ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 animate-spin" }, void 0, false, {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 298,
            columnNumber: 32
          }, this) : /* @__PURE__ */ jsxDEV(Search, { className: "w-4 h-4" }, void 0, false, {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 298,
            columnNumber: 79
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 297,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 289,
          columnNumber: 15
        }, this),
        searchResults.length > 0 && /* @__PURE__ */ jsxDEV("div", { className: "space-y-3", children: searchResults.map(
          (video, idx) => /* @__PURE__ */ jsxDEV(Card, { className: "overflow-hidden hover:shadow-lg transition-shadow", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-4", children: /* @__PURE__ */ jsxDEV("div", { className: "flex gap-3", children: [
            /* @__PURE__ */ jsxDEV(
              "img",
              {
                src: video.thumbnail_url || `https://img.youtube.com/vi/${video.youtube_id}/mqdefault.jpg`,
                alt: video.title,
                className: "w-40 h-24 object-cover rounded"
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/Videos.jsx?raw=",
                lineNumber: 308,
                columnNumber: 27
              },
              this
            ),
            /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
              /* @__PURE__ */ jsxDEV("h3", { className: "font-semibold text-sm text-gray-900 line-clamp-2 mb-1", children: video.title }, void 0, false, {
                fileName: "/app/src/pages/Videos.jsx?raw=",
                lineNumber: 314,
                columnNumber: 29
              }, this),
              /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-600 mb-2", children: video.channel_name }, void 0, false, {
                fileName: "/app/src/pages/Videos.jsx?raw=",
                lineNumber: 317,
                columnNumber: 29
              }, this),
              video.duration && /* @__PURE__ */ jsxDEV(Badge, { variant: "outline", className: "text-xs", children: video.duration }, void 0, false, {
                fileName: "/app/src/pages/Videos.jsx?raw=",
                lineNumber: 319,
                columnNumber: 25
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Videos.jsx?raw=",
              lineNumber: 313,
              columnNumber: 27
            }, this),
            /* @__PURE__ */ jsxDEV(
              Button,
              {
                size: "sm",
                onClick: () => handleAddVideo(video),
                disabled: addVideoMutation.isLoading,
                children: "Add"
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/Videos.jsx?raw=",
                lineNumber: 322,
                columnNumber: 27
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 307,
            columnNumber: 25
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 306,
            columnNumber: 23
          }, this) }, idx, false, {
            fileName: "/app/src/pages/Videos.jsx?raw=",
            lineNumber: 305,
            columnNumber: 17
          }, this)
        ) }, void 0, false, {
          fileName: "/app/src/pages/Videos.jsx?raw=",
          lineNumber: 303,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Videos.jsx?raw=",
        lineNumber: 288,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Videos.jsx?raw=",
      lineNumber: 284,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Videos.jsx?raw=",
      lineNumber: 283,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Videos.jsx?raw=",
    lineNumber: 149,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Videos.jsx?raw=",
    lineNumber: 148,
    columnNumber: 5
  }, this);
}