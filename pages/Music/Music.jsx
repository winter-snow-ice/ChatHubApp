function Music() {
  _s();
  const [songName, setSongName] = useState("");
  const [artist, setArtist] = useState("");
  const [searching, setSearching] = useState(false);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [user, setUser] = useState(null);
  const [radioMode, setRadioMode] = useState(false);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const playerRef = useRef(null);
  const queryClient = useQueryClient();
  const playStartTimeRef = useRef(null);
  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    fetchUser();
  }, []);
  const { data: listeningHistory = [] } = useQuery({
    queryKey: ["listeningHistory", user?.id],
    queryFn: () => base44.entities.ListeningHistory.filter({ user_id: user.id }, "-created_date", 50),
    enabled: !!user,
    initialData: []
  });
  const { data: sharedSongs = [] } = useQuery({
    queryKey: ["sharedSongs"],
    queryFn: () => base44.entities.SharedSong.list("-created_date", 100),
    refetchInterval: 5e3,
    initialData: []
  });
  const saveHistoryMutation = useMutation({
    mutationFn: (historyData) => base44.entities.ListeningHistory.create(historyData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["listeningHistory"] });
    }
  });
  const shareSongMutation = useMutation({
    mutationFn: (songData) => base44.entities.SharedSong.create(songData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sharedSongs"] });
      alert("Song shared with the community!");
    }
  });
  const toggleLikeMutation = useMutation({
    mutationFn: async ({ songId, likes }) => {
      await base44.entities.SharedSong.update(songId, { likes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sharedSongs"] });
    }
  });
  const incrementPlayCountMutation = useMutation({
    mutationFn: async ({ songId, playCount }) => {
      await base44.entities.SharedSong.update(songId, { play_count: playCount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sharedSongs"] });
    }
  });
  const searchAndPlaySong = async (songTitle, artistName) => {
    const searchSongName = songTitle || songName;
    const searchArtist = artistName || artist;
    if (!searchSongName.trim()) {
      alert("Please enter a song name");
      return;
    }
    setSearching(true);
    try {
      const searchQuery = searchArtist ? `${searchSongName} ${searchArtist}` : searchSongName;
      if (user) {
        saveHistoryMutation.mutate({
          user_id: user.id,
          song_name: searchSongName,
          artist: searchArtist || "Unknown",
          action: "searched"
        });
      }
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Search YouTube for the song "${searchSongName}"${searchArtist ? ` by ${searchArtist}` : ""}.
        
        Find the OFFICIAL music video or audio for this song on YouTube.
        
        Return JSON with:
        - youtube_id: the YouTube video ID (the part after 'v=' in the URL, e.g., "dQw4w9WgXcQ")
        - title: the exact song title
        - artist: the artist name
        - found: true if found, false otherwise
        
        IMPORTANT: 
        - Extract ONLY the video ID, not the full URL
        - Prefer official music videos or official audio
        - Make sure it's the correct song
        
        Example: For "https://www.youtube.com/watch?v=dQw4w9WgXcQ", return youtube_id: "dQw4w9WgXcQ"`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            youtube_id: { type: "string" },
            title: { type: "string" },
            artist: { type: "string" },
            found: { type: "boolean" }
          },
          required: ["youtube_id", "title", "artist", "found"]
        }
      });
      if (result.found && result.youtube_id) {
        const newSong = {
          title: result.title || searchSongName,
          artist: result.artist || searchArtist || "Unknown Artist",
          youtube_id: result.youtube_id
        };
        setCurrentSong(newSong);
        setIsPlaying(true);
        playStartTimeRef.current = Date.now();
        if (user) {
          saveHistoryMutation.mutate({
            user_id: user.id,
            song_name: newSong.title,
            artist: newSong.artist,
            youtube_id: result.youtube_id,
            action: "played"
          });
        }
      } else {
        alert("Sorry, couldn't find this song on YouTube. Please try a different song or check the spelling.");
      }
    } catch (error) {
      console.error("Error searching for song:", error);
      alert("Failed to find the song. Please try again.");
    }
    setSearching(false);
  };
  const handleSkip = () => {
    if (!currentSong || !user) return;
    const playDuration = playStartTimeRef.current ? (Date.now() - playStartTimeRef.current) / 1e3 : 0;
    saveHistoryMutation.mutate({
      user_id: user.id,
      song_name: currentSong.title,
      artist: currentSong.artist,
      youtube_id: currentSong.youtube_id,
      action: "skipped",
      play_duration: playDuration
    });
    if (radioMode && recommendations.length > 0) {
      playNextRadioSong();
    } else {
      setCurrentSong(null);
      setIsPlaying(false);
    }
  };
  const getRecommendations = async () => {
    if (!user || listeningHistory.length === 0) {
      alert("Play some songs first to get personalized recommendations!");
      return;
    }
    setLoadingRecommendations(true);
    try {
      const playedSongs = listeningHistory.filter((h) => h.action === "played" || h.action === "completed").slice(0, 20);
      const skippedSongs = listeningHistory.filter((h) => h.action === "skipped").slice(0, 10);
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Based on this user's music listening history, recommend 8 new songs they would love.

SONGS THEY ENJOYED:
${playedSongs.map((h) => `- ${h.song_name} by ${h.artist}`).join("\n")}

${skippedSongs.length > 0 ? `SONGS THEY SKIPPED:
${skippedSongs.map((h) => `- ${h.song_name} by ${h.artist}`).join("\n")}` : ""}

Analyze their taste and recommend similar songs that:
1. Match their preferred genres and artists
2. Are NOT in their history already
3. Are popular and well-known songs they can actually find
4. Have a similar vibe/mood to what they enjoyed

Return JSON array with 8 recommendations:
- title: song title
- artist: artist name
- reason: brief reason why they'd like it (one sentence)`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  artist: { type: "string" },
                  reason: { type: "string" }
                }
              }
            }
          }
        }
      });
      setRecommendations(result.recommendations || []);
    } catch (error) {
      console.error("Error getting recommendations:", error);
      alert("Failed to get recommendations. Please try again.");
    }
    setLoadingRecommendations(false);
  };
  const startRadioMode = async () => {
    if (!currentSong) {
      alert("Play a song first to start radio mode!");
      return;
    }
    setLoadingRecommendations(true);
    setRadioMode(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `The user is listening to "${currentSong.title}" by ${currentSong.artist}.

Create a radio station with 10 similar songs that:
1. Match the genre, mood, and style
2. Are from similar artists or the same era
3. Would naturally follow this song in a playlist
4. Are popular songs that exist on YouTube

Return JSON array:
- title: song title  
- artist: artist name`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            songs: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  artist: { type: "string" }
                }
              }
            }
          }
        }
      });
      setRecommendations(result.songs || []);
    } catch (error) {
      console.error("Error starting radio:", error);
      alert("Failed to start radio mode. Please try again.");
    }
    setLoadingRecommendations(false);
  };
  const playNextRadioSong = () => {
    if (recommendations.length > 0) {
      const nextSong = recommendations[0];
      setRecommendations((prev) => prev.slice(1));
      searchAndPlaySong(nextSong.title, nextSong.artist);
    } else {
      setRadioMode(false);
      alert("Radio queue finished! Starting radio mode again...");
      startRadioMode();
    }
  };
  const recentPlays = listeningHistory.filter((h) => h.action === "played" || h.action === "completed").slice(0, 10);
  const handleShareSong = () => {
    if (!currentSong || !user) return;
    const alreadyShared = sharedSongs.find(
      (s) => s.youtube_id === currentSong.youtube_id && s.shared_by_id === user.id
    );
    if (alreadyShared) {
      alert("You've already shared this song!");
      return;
    }
    shareSongMutation.mutate({
      title: currentSong.title,
      artist: currentSong.artist,
      youtube_id: currentSong.youtube_id,
      shared_by_name: user.username || user.full_name,
      shared_by_id: user.id,
      is_radio_station: radioMode,
      radio_seed_song: radioMode ? currentSong.title : null
    });
  };
  const handleToggleLike = (song) => {
    if (!user) return;
    const likes = song.likes || [];
    const hasLiked = likes.includes(user.id);
    const newLikes = hasLiked ? likes.filter((id) => id !== user.id) : [...likes, user.id];
    toggleLikeMutation.mutate({ songId: song.id, likes: newLikes });
  };
  const handlePlaySharedSong = (song) => {
    incrementPlayCountMutation.mutate({
      songId: song.id,
      playCount: (song.play_count || 0) + 1
    });
    searchAndPlaySong(song.title, song.artist);
  };
  const trendingSongs = [...sharedSongs].sort((a, b) => {
    const scoreA = (a.likes?.length || 0) * 2 + (a.play_count || 0);
    const scoreB = (b.likes?.length || 0) * 2 + (b.play_count || 0);
    return scoreB - scoreA;
  }).slice(0, 10);
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-6xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "mb-8 text-center", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full mb-4 shadow-2xl", children: /* @__PURE__ */ jsxDEV(Headphones, { className: "w-10 h-10 text-white" }, void 0, false, {
        fileName: "/app/src/pages/Music.jsx?raw=",
        lineNumber: 411,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Music.jsx?raw=",
        lineNumber: 410,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("h1", { className: "text-4xl font-bold text-white mb-2", children: "Music Player" }, void 0, false, {
        fileName: "/app/src/pages/Music.jsx?raw=",
        lineNumber: 413,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("p", { className: "text-purple-200", children: "Search and play your favorite songs from YouTube" }, void 0, false, {
        fileName: "/app/src/pages/Music.jsx?raw=",
        lineNumber: 414,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Music.jsx?raw=",
      lineNumber: 409,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "grid lg:grid-cols-3 gap-6", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "lg:col-span-2 space-y-6", children: [
        /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/10 backdrop-blur-lg border-white/20 shadow-2xl", children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-white/10", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "flex items-center gap-2 text-white", children: [
            /* @__PURE__ */ jsxDEV(Search, { className: "w-5 h-5" }, void 0, false, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 424,
              columnNumber: 19
            }, this),
            "Find a Song"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 423,
            columnNumber: 17
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 422,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6 space-y-4", children: [
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxDEV(Label, { htmlFor: "songName", className: "text-white", children: "Song Name" }, void 0, false, {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 430,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(
                Input,
                {
                  id: "songName",
                  placeholder: "e.g., Con Calma",
                  value: songName,
                  onChange: (e) => setSongName(e.target.value),
                  onKeyDown: (e) => e.key === "Enter" && searchAndPlaySong(),
                  className: "bg-white/10 border-white/20 text-white placeholder:text-white/50",
                  disabled: searching
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 431,
                  columnNumber: 19
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 429,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxDEV(Label, { htmlFor: "artist", className: "text-white", children: "Artist" }, void 0, false, {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 442,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(
                Input,
                {
                  id: "artist",
                  placeholder: "e.g., Daddy Yankee",
                  value: artist,
                  onChange: (e) => setArtist(e.target.value),
                  onKeyDown: (e) => e.key === "Enter" && searchAndPlaySong(),
                  className: "bg-white/10 border-white/20 text-white placeholder:text-white/50",
                  disabled: searching
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 443,
                  columnNumber: 19
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 441,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(
              Button,
              {
                onClick: () => searchAndPlaySong(),
                disabled: searching || !songName.trim(),
                className: "w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-semibold py-6",
                children: searching ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
                  /* @__PURE__ */ jsxDEV(Loader2, { className: "w-5 h-5 mr-2 animate-spin" }, void 0, false, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 460,
                    columnNumber: 23
                  }, this),
                  "Searching YouTube..."
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 459,
                  columnNumber: 19
                }, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
                  /* @__PURE__ */ jsxDEV(Play, { className: "w-5 h-5 mr-2" }, void 0, false, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 465,
                    columnNumber: 23
                  }, this),
                  "Play Music"
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 464,
                  columnNumber: 19
                }, this)
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 453,
                columnNumber: 17
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 428,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Music.jsx?raw=",
          lineNumber: 421,
          columnNumber: 13
        }, this),
        currentSong && /* @__PURE__ */ jsxDEV(Card, { className: "bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-lg border-white/20 shadow-2xl", children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-white/10", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
            /* @__PURE__ */ jsxDEV(CardTitle, { className: "flex items-center gap-2 text-white", children: [
              /* @__PURE__ */ jsxDEV(MusicIcon, { className: "w-5 h-5" }, void 0, false, {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 479,
                columnNumber: 23
              }, this),
              "Now Playing"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 478,
              columnNumber: 21
            }, this),
            radioMode && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-green-500 text-white", children: [
              /* @__PURE__ */ jsxDEV(Radio, { className: "w-3 h-3 mr-1" }, void 0, false, {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 484,
                columnNumber: 25
              }, this),
              "Radio Mode"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 483,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 477,
            columnNumber: 19
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 476,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6 space-y-6", children: [
            /* @__PURE__ */ jsxDEV("div", { className: "text-center space-y-2", children: [
              /* @__PURE__ */ jsxDEV("h2", { className: "text-3xl font-bold text-white", children: currentSong.title }, void 0, false, {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 493,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV("p", { className: "text-xl text-purple-200", children: currentSong.artist }, void 0, false, {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 494,
                columnNumber: 21
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 492,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl p-8 border border-white/10", children: [
              /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-4 mb-6", children: [
                /* @__PURE__ */ jsxDEV("div", { className: "w-20 h-20 bg-gradient-to-br from-pink-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg", children: /* @__PURE__ */ jsxDEV(MusicIcon, { className: "w-10 h-10 text-white" }, void 0, false, {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 501,
                  columnNumber: 25
                }, this) }, void 0, false, {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 500,
                  columnNumber: 23
                }, this),
                /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
                  /* @__PURE__ */ jsxDEV("p", { className: "text-white font-bold text-xl truncate", children: currentSong.title }, void 0, false, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 504,
                    columnNumber: 25
                  }, this),
                  /* @__PURE__ */ jsxDEV("p", { className: "text-purple-200 text-base truncate", children: currentSong.artist }, void 0, false, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 505,
                    columnNumber: 25
                  }, this),
                  /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 mt-2", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: `w-2 h-2 rounded-full ${isPlaying ? "bg-green-400 animate-pulse" : "bg-gray-400"}` }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 507,
                      columnNumber: 27
                    }, this),
                    /* @__PURE__ */ jsxDEV("p", { className: `text-sm ${isPlaying ? "text-green-300" : "text-gray-400"}`, children: isPlaying ? "Playing audio" : "Paused" }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 508,
                      columnNumber: 27
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 506,
                    columnNumber: 25
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 503,
                  columnNumber: 23
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 499,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV("div", { className: "flex justify-center", children: /* @__PURE__ */ jsxDEV(
                Button,
                {
                  size: "lg",
                  onClick: () => {
                    setIsPlaying(!isPlaying);
                    if (playerRef.current) {
                      const src = playerRef.current.src;
                      if (isPlaying) {
                        playerRef.current.src = "";
                      } else {
                        playerRef.current.src = src;
                      }
                    }
                  },
                  className: "w-20 h-20 rounded-full bg-white hover:bg-white/90 text-purple-600 shadow-2xl",
                  children: isPlaying ? /* @__PURE__ */ jsxDEV(Pause, { className: "w-8 h-8" }, void 0, false, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 535,
                    columnNumber: 23
                  }, this) : /* @__PURE__ */ jsxDEV(Play, { className: "w-8 h-8" }, void 0, false, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 537,
                    columnNumber: 23
                  }, this)
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 517,
                  columnNumber: 23
                },
                this
              ) }, void 0, false, {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 516,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV(
                "iframe",
                {
                  ref: playerRef,
                  width: "0",
                  height: "0",
                  src: isPlaying ? `https://www.youtube.com/embed/${currentSong.youtube_id}?autoplay=1&controls=0` : "",
                  title: "Audio player",
                  frameBorder: "0",
                  allow: "autoplay; encrypted-media",
                  style: { display: "none" }
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 543,
                  columnNumber: 21
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 498,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-center gap-4 flex-wrap", children: [
              /* @__PURE__ */ jsxDEV(
                Button,
                {
                  size: "lg",
                  onClick: handleSkip,
                  className: "bg-white hover:bg-white/90 text-purple-600 gap-2",
                  children: [
                    /* @__PURE__ */ jsxDEV(SkipForward, { className: "w-5 h-5" }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 562,
                      columnNumber: 23
                    }, this),
                    radioMode ? "Next Song" : "Skip"
                  ]
                },
                void 0,
                true,
                {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 557,
                  columnNumber: 21
                },
                this
              ),
              /* @__PURE__ */ jsxDEV(
                Button,
                {
                  size: "lg",
                  onClick: handleShareSong,
                  className: "bg-blue-500 hover:bg-blue-600 text-white gap-2",
                  children: [
                    /* @__PURE__ */ jsxDEV(Share2, { className: "w-5 h-5" }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 571,
                      columnNumber: 23
                    }, this),
                    "Share with Community"
                  ]
                },
                void 0,
                true,
                {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 566,
                  columnNumber: 21
                },
                this
              ),
              !radioMode ? /* @__PURE__ */ jsxDEV(
                Button,
                {
                  size: "lg",
                  onClick: startRadioMode,
                  className: "bg-green-500 hover:bg-green-600 text-white gap-2",
                  disabled: loadingRecommendations,
                  title: "AI creates a playlist of similar songs and auto-plays them continuously",
                  children: [
                    loadingRecommendations ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-5 h-5 animate-spin" }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 584,
                      columnNumber: 21
                    }, this) : /* @__PURE__ */ jsxDEV(Radio, { className: "w-5 h-5" }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 586,
                      columnNumber: 21
                    }, this),
                    "Start Radio"
                  ]
                },
                void 0,
                true,
                {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 576,
                  columnNumber: 19
                },
                this
              ) : /* @__PURE__ */ jsxDEV(
                Button,
                {
                  size: "lg",
                  onClick: () => setRadioMode(false),
                  variant: "outline",
                  className: "bg-white/10 text-white border-white/20 hover:bg-white/20",
                  children: "Stop Radio"
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 591,
                  columnNumber: 19
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 556,
              columnNumber: 19
            }, this),
            radioMode && recommendations.length > 0 && /* @__PURE__ */ jsxDEV("div", { className: "bg-white/5 rounded-lg p-4", children: [
              /* @__PURE__ */ jsxDEV("p", { className: "text-white text-sm font-semibold mb-2", children: "Coming up next:" }, void 0, false, {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 604,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV("p", { className: "text-purple-200 text-sm", children: [
                recommendations[0]?.title,
                " - ",
                recommendations[0]?.artist
              ] }, void 0, true, {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 605,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV("p", { className: "text-white/60 text-xs mt-1", children: [
                recommendations.length - 1,
                " more songs in queue"
              ] }, void 0, true, {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 608,
                columnNumber: 23
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 603,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 490,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Music.jsx?raw=",
          lineNumber: 475,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Music.jsx?raw=",
        lineNumber: 419,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "space-y-6", children: /* @__PURE__ */ jsxDEV(Tabs, { defaultValue: "trending", className: "w-full", children: [
        /* @__PURE__ */ jsxDEV(TabsList, { className: "grid w-full grid-cols-4 bg-white/10", children: [
          /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "trending", className: "data-[state=active]:bg-purple-500", children: [
            /* @__PURE__ */ jsxDEV(Flame, { className: "w-4 h-4 mr-1" }, void 0, false, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 623,
              columnNumber: 19
            }, this),
            "Trending"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 622,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "community", className: "data-[state=active]:bg-purple-500", children: [
            /* @__PURE__ */ jsxDEV(Users, { className: "w-4 h-4 mr-1" }, void 0, false, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 627,
              columnNumber: 19
            }, this),
            "Community"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 626,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "recommendations", className: "data-[state=active]:bg-purple-500", children: [
            /* @__PURE__ */ jsxDEV(Sparkles, { className: "w-4 h-4 mr-1" }, void 0, false, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 631,
              columnNumber: 19
            }, this),
            "For You"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 630,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "history", className: "data-[state=active]:bg-purple-500", children: [
            /* @__PURE__ */ jsxDEV(Clock, { className: "w-4 h-4 mr-1" }, void 0, false, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 635,
              columnNumber: 19
            }, this),
            "History"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 634,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Music.jsx?raw=",
          lineNumber: 621,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV(TabsContent, { value: "trending", className: "mt-4", children: /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/10 backdrop-blur-lg border-white/20", children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-white/10", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-white text-lg flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(Flame, { className: "w-5 h-5" }, void 0, false, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 644,
              columnNumber: 23
            }, this),
            "Trending Now"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 643,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 642,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { className: "p-4", children: /* @__PURE__ */ jsxDEV("div", { className: "space-y-2 max-h-96 overflow-y-auto", children: trendingSongs.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "text-white/60 text-sm text-center py-8", children: "No trending songs yet. Share your favorites to get started!" }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 651,
            columnNumber: 23
          }, this) : trendingSongs.map(
            (song, idx) => /* @__PURE__ */ jsxDEV(
              "div",
              {
                className: "bg-white/5 hover:bg-white/10 rounded-lg p-3 transition-colors",
                children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-start gap-3", children: [
                  /* @__PURE__ */ jsxDEV("div", { className: "flex flex-col items-center gap-1 flex-shrink-0", children: [
                    /* @__PURE__ */ jsxDEV(Badge, { className: "bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 text-xs", children: [
                      "#",
                      idx + 1
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 662,
                      columnNumber: 33
                    }, this),
                    /* @__PURE__ */ jsxDEV(
                      "button",
                      {
                        onClick: () => handleToggleLike(song),
                        className: `transition-colors ${song.likes?.includes(user?.id) ? "text-red-500" : "text-white/40 hover:text-red-400"}`,
                        children: /* @__PURE__ */ jsxDEV(Heart, { className: `w-5 h-5 ${song.likes?.includes(user?.id) ? "fill-current" : ""}` }, void 0, false, {
                          fileName: "/app/src/pages/Music.jsx?raw=",
                          lineNumber: 671,
                          columnNumber: 35
                        }, this)
                      },
                      void 0,
                      false,
                      {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 665,
                        columnNumber: 33
                      },
                      this
                    )
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 661,
                    columnNumber: 31
                  }, this),
                  /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
                    /* @__PURE__ */ jsxDEV("p", { className: "text-white font-medium text-sm truncate", children: song.title }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 675,
                      columnNumber: 33
                    }, this),
                    /* @__PURE__ */ jsxDEV("p", { className: "text-purple-200 text-xs truncate", children: song.artist }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 678,
                      columnNumber: 33
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 mt-2 text-xs text-white/60", children: [
                      /* @__PURE__ */ jsxDEV("span", { className: "flex items-center gap-1", children: [
                        /* @__PURE__ */ jsxDEV(Heart, { className: "w-3 h-3" }, void 0, false, {
                          fileName: "/app/src/pages/Music.jsx?raw=",
                          lineNumber: 683,
                          columnNumber: 37
                        }, this),
                        song.likes?.length || 0
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 682,
                        columnNumber: 35
                      }, this),
                      /* @__PURE__ */ jsxDEV("span", { className: "flex items-center gap-1", children: [
                        /* @__PURE__ */ jsxDEV(Play, { className: "w-3 h-3" }, void 0, false, {
                          fileName: "/app/src/pages/Music.jsx?raw=",
                          lineNumber: 687,
                          columnNumber: 37
                        }, this),
                        song.play_count || 0
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 686,
                        columnNumber: 35
                      }, this),
                      /* @__PURE__ */ jsxDEV("span", { className: "flex items-center gap-1 text-purple-300 font-semibold", children: [
                        /* @__PURE__ */ jsxDEV(Users, { className: "w-3 h-3" }, void 0, false, {
                          fileName: "/app/src/pages/Music.jsx?raw=",
                          lineNumber: 691,
                          columnNumber: 35
                        }, this),
                        " ",
                        song.shared_by_name
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 690,
                        columnNumber: 35
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 681,
                      columnNumber: 33
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 674,
                    columnNumber: 31
                  }, this),
                  /* @__PURE__ */ jsxDEV(
                    Button,
                    {
                      size: "sm",
                      onClick: () => handlePlaySharedSong(song),
                      className: "bg-purple-500 hover:bg-purple-600 text-white flex-shrink-0",
                      children: /* @__PURE__ */ jsxDEV(Play, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 700,
                        columnNumber: 33
                      }, this)
                    },
                    void 0,
                    false,
                    {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 695,
                      columnNumber: 31
                    },
                    this
                  )
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 660,
                  columnNumber: 29
                }, this)
              },
              song.id,
              false,
              {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 656,
                columnNumber: 23
              },
              this
            )
          ) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 649,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 648,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Music.jsx?raw=",
          lineNumber: 641,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Music.jsx?raw=",
          lineNumber: 640,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV(TabsContent, { value: "community", className: "mt-4", children: /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/10 backdrop-blur-lg border-white/20", children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-white/10", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-white text-lg flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(Users, { className: "w-5 h-5" }, void 0, false, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 715,
              columnNumber: 23
            }, this),
            "Community Shares"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 714,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 713,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { className: "p-4", children: /* @__PURE__ */ jsxDEV("div", { className: "space-y-2 max-h-96 overflow-y-auto", children: sharedSongs.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "text-white/60 text-sm text-center py-8", children: "No shared songs yet. Be the first to share!" }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 722,
            columnNumber: 23
          }, this) : sharedSongs.map(
            (song) => /* @__PURE__ */ jsxDEV(
              "div",
              {
                className: "bg-white/5 hover:bg-white/10 rounded-lg p-3 transition-colors",
                children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-start gap-3", children: [
                  /* @__PURE__ */ jsxDEV(
                    "button",
                    {
                      onClick: () => handleToggleLike(song),
                      className: `flex-shrink-0 transition-colors ${song.likes?.includes(user?.id) ? "text-red-500" : "text-white/40 hover:text-red-400"}`,
                      children: /* @__PURE__ */ jsxDEV(Heart, { className: `w-5 h-5 ${song.likes?.includes(user?.id) ? "fill-current" : ""}` }, void 0, false, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 738,
                        columnNumber: 33
                      }, this)
                    },
                    void 0,
                    false,
                    {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 732,
                      columnNumber: 31
                    },
                    this
                  ),
                  /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 mb-1", children: [
                      /* @__PURE__ */ jsxDEV("p", { className: "text-white font-medium text-sm truncate", children: song.title }, void 0, false, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 742,
                        columnNumber: 35
                      }, this),
                      song.is_radio_station && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-green-500 text-white text-xs h-5", children: [
                        /* @__PURE__ */ jsxDEV(Radio, { className: "w-3 h-3 mr-1" }, void 0, false, {
                          fileName: "/app/src/pages/Music.jsx?raw=",
                          lineNumber: 747,
                          columnNumber: 39
                        }, this),
                        "Radio"
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 746,
                        columnNumber: 31
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 741,
                      columnNumber: 33
                    }, this),
                    /* @__PURE__ */ jsxDEV("p", { className: "text-purple-200 text-xs truncate", children: song.artist }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 752,
                      columnNumber: 33
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-1 mt-1", children: [
                      /* @__PURE__ */ jsxDEV("div", { className: "w-4 h-4 rounded-full bg-purple-400/50 flex items-center justify-center text-white text-xs font-bold flex-shrink-0", children: (song.shared_by_name || "?")[0].toUpperCase() }, void 0, false, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 756,
                        columnNumber: 35
                      }, this),
                      /* @__PURE__ */ jsxDEV("span", { className: "text-xs text-purple-300 font-semibold truncate", children: song.shared_by_name }, void 0, false, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 759,
                        columnNumber: 35
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 755,
                      columnNumber: 33
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 mt-1 text-xs text-white/60", children: [
                      /* @__PURE__ */ jsxDEV("span", { className: "flex items-center gap-1", children: [
                        /* @__PURE__ */ jsxDEV(Heart, { className: "w-3 h-3" }, void 0, false, {
                          fileName: "/app/src/pages/Music.jsx?raw=",
                          lineNumber: 763,
                          columnNumber: 37
                        }, this),
                        song.likes?.length || 0
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 762,
                        columnNumber: 35
                      }, this),
                      /* @__PURE__ */ jsxDEV("span", { className: "flex items-center gap-1", children: [
                        /* @__PURE__ */ jsxDEV(Play, { className: "w-3 h-3" }, void 0, false, {
                          fileName: "/app/src/pages/Music.jsx?raw=",
                          lineNumber: 767,
                          columnNumber: 37
                        }, this),
                        song.play_count || 0
                      ] }, void 0, true, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 766,
                        columnNumber: 35
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 761,
                      columnNumber: 33
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 740,
                    columnNumber: 31
                  }, this),
                  /* @__PURE__ */ jsxDEV(
                    Button,
                    {
                      size: "sm",
                      onClick: () => handlePlaySharedSong(song),
                      className: "bg-purple-500 hover:bg-purple-600 text-white flex-shrink-0",
                      children: /* @__PURE__ */ jsxDEV(Play, { className: "w-4 h-4" }, void 0, false, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 777,
                        columnNumber: 33
                      }, this)
                    },
                    void 0,
                    false,
                    {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 772,
                      columnNumber: 31
                    },
                    this
                  )
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 731,
                  columnNumber: 29
                }, this)
              },
              song.id,
              false,
              {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 727,
                columnNumber: 23
              },
              this
            )
          ) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 720,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 719,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Music.jsx?raw=",
          lineNumber: 712,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Music.jsx?raw=",
          lineNumber: 711,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV(TabsContent, { value: "recommendations", className: "mt-4", children: /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/10 backdrop-blur-lg border-white/20", children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-white/10", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-white text-lg flex items-center justify-between", children: /* @__PURE__ */ jsxDEV("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(Sparkles, { className: "w-5 h-5" }, void 0, false, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 793,
              columnNumber: 25
            }, this),
            "AI Recommendations"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 792,
            columnNumber: 23
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 791,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 790,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { className: "p-4", children: [
            /* @__PURE__ */ jsxDEV(
              Button,
              {
                onClick: getRecommendations,
                disabled: loadingRecommendations,
                className: "w-full mb-4 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600",
                children: loadingRecommendations ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
                  /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 mr-2 animate-spin" }, void 0, false, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 806,
                    columnNumber: 27
                  }, this),
                  "Getting recommendations..."
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 805,
                  columnNumber: 23
                }, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
                  /* @__PURE__ */ jsxDEV(TrendingUp, { className: "w-4 h-4 mr-2" }, void 0, false, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 811,
                    columnNumber: 27
                  }, this),
                  "Get Recommendations"
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 810,
                  columnNumber: 23
                }, this)
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 799,
                columnNumber: 21
              },
              this
            ),
            /* @__PURE__ */ jsxDEV("div", { className: "space-y-2 max-h-96 overflow-y-auto", children: recommendations.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "text-white/60 text-sm text-center py-8", children: "Click the button above to get AI-powered song recommendations based on your taste!" }, void 0, false, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 819,
              columnNumber: 23
            }, this) : recommendations.map(
              (rec, idx) => /* @__PURE__ */ jsxDEV(
                "div",
                {
                  onClick: () => searchAndPlaySong(rec.title, rec.artist),
                  className: "bg-white/5 hover:bg-white/10 rounded-lg p-3 cursor-pointer transition-colors",
                  children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-start gap-3", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "w-8 h-8 bg-purple-500/30 rounded flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxDEV(Play, { className: "w-4 h-4 text-white" }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 831,
                      columnNumber: 33
                    }, this) }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 830,
                      columnNumber: 31
                    }, this),
                    /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
                      /* @__PURE__ */ jsxDEV("p", { className: "text-white font-medium text-sm truncate", children: rec.title }, void 0, false, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 834,
                        columnNumber: 33
                      }, this),
                      /* @__PURE__ */ jsxDEV("p", { className: "text-purple-200 text-xs truncate", children: rec.artist }, void 0, false, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 837,
                        columnNumber: 33
                      }, this),
                      rec.reason && /* @__PURE__ */ jsxDEV("p", { className: "text-white/60 text-xs mt-1", children: rec.reason }, void 0, false, {
                        fileName: "/app/src/pages/Music.jsx?raw=",
                        lineNumber: 841,
                        columnNumber: 29
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 833,
                      columnNumber: 31
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 829,
                    columnNumber: 29
                  }, this)
                },
                idx,
                false,
                {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 824,
                  columnNumber: 23
                },
                this
              )
            ) }, void 0, false, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 817,
              columnNumber: 21
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 798,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Music.jsx?raw=",
          lineNumber: 789,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Music.jsx?raw=",
          lineNumber: 788,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV(TabsContent, { value: "history", className: "mt-4", children: /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/10 backdrop-blur-lg border-white/20", children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-white/10", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-white text-lg flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(Clock, { className: "w-5 h-5" }, void 0, false, {
              fileName: "/app/src/pages/Music.jsx?raw=",
              lineNumber: 859,
              columnNumber: 23
            }, this),
            "Recent Plays"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 858,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 857,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { className: "p-4", children: /* @__PURE__ */ jsxDEV("div", { className: "space-y-2 max-h-96 overflow-y-auto", children: recentPlays.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "text-white/60 text-sm text-center py-8", children: "No listening history yet. Start playing some music!" }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 866,
            columnNumber: 23
          }, this) : recentPlays.map(
            (history, idx) => /* @__PURE__ */ jsxDEV(
              "div",
              {
                onClick: () => searchAndPlaySong(history.song_name, history.artist),
                className: "bg-white/5 hover:bg-white/10 rounded-lg p-3 cursor-pointer transition-colors",
                children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3", children: [
                  /* @__PURE__ */ jsxDEV("div", { className: "w-8 h-8 bg-blue-500/30 rounded flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxDEV(Play, { className: "w-4 h-4 text-white" }, void 0, false, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 878,
                    columnNumber: 33
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 877,
                    columnNumber: 31
                  }, this),
                  /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
                    /* @__PURE__ */ jsxDEV("p", { className: "text-white font-medium text-sm truncate", children: history.song_name }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 881,
                      columnNumber: 33
                    }, this),
                    /* @__PURE__ */ jsxDEV("p", { className: "text-purple-200 text-xs truncate", children: history.artist }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 884,
                      columnNumber: 33
                    }, this),
                    /* @__PURE__ */ jsxDEV("p", { className: "text-white/40 text-xs mt-1", children: new Date(history.created_date).toLocaleDateString() }, void 0, false, {
                      fileName: "/app/src/pages/Music.jsx?raw=",
                      lineNumber: 887,
                      columnNumber: 33
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Music.jsx?raw=",
                    lineNumber: 880,
                    columnNumber: 31
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Music.jsx?raw=",
                  lineNumber: 876,
                  columnNumber: 29
                }, this)
              },
              history.id,
              false,
              {
                fileName: "/app/src/pages/Music.jsx?raw=",
                lineNumber: 871,
                columnNumber: 23
              },
              this
            )
          ) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 864,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Music.jsx?raw=",
            lineNumber: 863,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Music.jsx?raw=",
          lineNumber: 856,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Music.jsx?raw=",
          lineNumber: 855,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Music.jsx?raw=",
        lineNumber: 620,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Music.jsx?raw=",
        lineNumber: 619,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Music.jsx?raw=",
      lineNumber: 417,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Music.jsx?raw=",
    lineNumber: 408,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Music.jsx?raw=",
    lineNumber: 407,
    columnNumber: 5
  }, this);
}