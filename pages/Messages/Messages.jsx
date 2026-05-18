function Messages() {
  _s();
  const [user, setUser] = useState(null);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [messageInput, setMessageInput] = useState("");
  const [showNewMessage, setShowNewMessage] = useState(false);
  const [search, setSearch] = useState("");
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();
  useEffect(() => {
    base44.auth.me().then(setUser);
  }, []);
  const { data: sentMessages = [] } = useQuery({
    queryKey: ["privateMessagesSent"],
    queryFn: () => base44.entities.PrivateMessage.filter({ sender_id: user.id }, "-created_date", 200),
    enabled: !!user,
    refetchInterval: 4e3
  });
  const { data: receivedMessages = [] } = useQuery({
    queryKey: ["privateMessagesReceived"],
    queryFn: () => base44.entities.PrivateMessage.filter({ recipient_id: user.id }, "-created_date", 200),
    enabled: !!user,
    refetchInterval: 4e3
  });
  const allMessages = [...sentMessages, ...receivedMessages].filter((m, i, arr) => arr.findIndex((x) => x.id === m.id) === i);
  const { data: allUsers = [] } = useQuery({
    queryKey: ["usersForMessaging"],
    queryFn: () => base44.entities.User.list(),
    enabled: !!user
  });
  const myMessages = allMessages.filter(
    (m) => m.sender_id === user?.id || m.recipient_id === user?.id
  );
  const conversationMap = myMessages.reduce((acc, msg) => {
    if (!acc[msg.conversation_id] || new Date(msg.created_date) > new Date(acc[msg.conversation_id].created_date)) {
      acc[msg.conversation_id] = msg;
    }
    return acc;
  }, {});
  const conversations = Object.values(conversationMap).sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
  const conversationMessages = myMessages.filter((m) => m.conversation_id === selectedConversationId).sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
  const getOtherPerson = (msg) => {
    if (!user) return null;
    return msg.sender_id === user.id ? { id: msg.recipient_id, name: msg.recipient_name } : { id: msg.sender_id, name: msg.sender_name };
  };
  const filteredConversations = conversations.filter((msg) => {
    const other = getOtherPerson(msg);
    return !search || other?.name?.toLowerCase().includes(search.toLowerCase());
  });
  const isStaff = user?.role === "admin" || user?.is_moderator;
  const { active: inspectActive } = useDevInspector(user);
  const deleteMessageMutation = useMutation({
    mutationFn: (msgId) => base44.entities.PrivateMessage.delete(msgId),
    onSuccess: () => {
      queryClient.invalidateQueries(["privateMessagesSent"]);
      queryClient.invalidateQueries(["privateMessagesReceived"]);
    }
  });
  const flagMessageMutation = useMutation({
    mutationFn: async (msg) => {
      await base44.entities.ForumFlag.create({
        target_type: "reply",
        target_id: msg.id,
        target_preview: msg.content?.slice(0, 200),
        reported_user_id: msg.sender_id,
        reported_user_name: msg.sender_name,
        reason: "inappropriate",
        flagged_by_id: user.id,
        flagged_by_name: user.username || user.full_name,
        status: "pending"
      });
    }
  });
  const sendMessageMutation = useMutation({
    mutationFn: async (content) => {
      const refMsg = myMessages.find((m) => m.conversation_id === selectedConversationId);
      const other = getOtherPerson(refMsg);
      return base44.entities.PrivateMessage.create({
        conversation_id: selectedConversationId,
        sender_id: user.id,
        sender_name: user.username || user.full_name,
        recipient_id: other.id,
        recipient_name: other.name,
        content,
        is_read: false
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["privateMessagesSent"]);
      queryClient.invalidateQueries(["privateMessagesReceived"]);
      setMessageInput("");
    }
  });
  useEffect(() => {
    if (selectedConversationId && user) {
      const unread = conversationMessages.filter((m) => m.recipient_id === user.id && !m.is_read);
      unread.forEach((m) => base44.entities.PrivateMessage.update(m.id, { is_read: true }));
    }
  }, [selectedConversationId, conversationMessages.length]);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversationMessages]);
  const handleSend = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    sendMessageMutation.mutate(messageInput);
  };
  const startNewConversation = (targetUser) => {
    const conversationId = [user.id, targetUser.id].sort().join("_");
    setSelectedConversationId(conversationId);
    setShowNewMessage(false);
  };
  const selectedRefMsg = myMessages.find((m) => m.conversation_id === selectedConversationId);
  const selectedOther = selectedRefMsg ? getOtherPerson(selectedRefMsg) : null;
  const totalUnread = myMessages.filter((m) => m.recipient_id === user?.id && !m.is_read).length;
  return /* @__PURE__ */ jsxDEV("div", { className: "h-screen flex flex-col bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flex-1 flex overflow-hidden p-4 gap-4", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "w-80 flex flex-col gap-3 shrink-0", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-xl font-bold text-gray-900 flex items-center gap-2", children: [
            "Messages",
            /* @__PURE__ */ jsxDEV(InspectButton, { inspectId: "private-messages", active: inspectActive }, void 0, false, {
              fileName: "/app/src/pages/Messages.jsx?raw=",
              lineNumber: 180,
              columnNumber: 15
            }, this),
            totalUnread > 0 && /* @__PURE__ */ jsxDEV("span", { className: "bg-indigo-600 text-white text-xs rounded-full px-2 py-0.5", children: totalUnread }, void 0, false, {
              fileName: "/app/src/pages/Messages.jsx?raw=",
              lineNumber: 182,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 178,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV(Button, { size: "sm", onClick: () => setShowNewMessage(true), className: "bg-gradient-to-r from-indigo-600 to-purple-600", children: /* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4" }, void 0, false, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 186,
            columnNumber: 15
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 185,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Messages.jsx?raw=",
          lineNumber: 177,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "relative", children: [
          /* @__PURE__ */ jsxDEV(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" }, void 0, false, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 191,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV(Input, { value: search, onChange: (e) => setSearch(e.target.value), placeholder: "Search...", className: "pl-9" }, void 0, false, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 192,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Messages.jsx?raw=",
          lineNumber: 190,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "flex-1 space-y-1 overflow-y-auto", children: [
          filteredConversations.length === 0 && /* @__PURE__ */ jsxDEV("div", { className: "text-center py-12 text-gray-500", children: [
            /* @__PURE__ */ jsxDEV(MessageSquare, { className: "w-10 h-10 mx-auto text-gray-200 mb-2" }, void 0, false, {
              fileName: "/app/src/pages/Messages.jsx?raw=",
              lineNumber: 198,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV("p", { className: "text-sm", children: "No conversations yet" }, void 0, false, {
              fileName: "/app/src/pages/Messages.jsx?raw=",
              lineNumber: 199,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "outline", className: "mt-3", onClick: () => setShowNewMessage(true), children: "Start one" }, void 0, false, {
              fileName: "/app/src/pages/Messages.jsx?raw=",
              lineNumber: 200,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 197,
            columnNumber: 13
          }, this),
          filteredConversations.map((msg) => {
            const other = getOtherPerson(msg);
            const isUnread = msg.recipient_id === user?.id && !msg.is_read;
            const isSelected = msg.conversation_id === selectedConversationId;
            return /* @__PURE__ */ jsxDEV(
              "button",
              {
                onClick: () => setSelectedConversationId(msg.conversation_id),
                className: `w-full text-left p-3 rounded-xl transition-all ${isSelected ? "bg-indigo-600 text-white" : "bg-white hover:bg-indigo-50 border border-purple-100"}`,
                children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3", children: [
                  /* @__PURE__ */ jsxDEV("div", { className: "w-10 h-10 rounded-full bg-gradient-to-r from-indigo-400 to-purple-400 flex items-center justify-center text-white font-bold shrink-0", children: other?.name?.[0]?.toUpperCase() || "?" }, void 0, false, {
                    fileName: "/app/src/pages/Messages.jsx?raw=",
                    lineNumber: 218,
                    columnNumber: 21
                  }, this),
                  /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
                      /* @__PURE__ */ jsxDEV("p", { className: `font-semibold text-sm truncate ${isSelected ? "text-white" : "text-gray-900"}`, children: other?.name }, void 0, false, {
                        fileName: "/app/src/pages/Messages.jsx?raw=",
                        lineNumber: 223,
                        columnNumber: 25
                      }, this),
                      /* @__PURE__ */ jsxDEV("p", { className: `text-xs shrink-0 ml-1 ${isSelected ? "text-indigo-200" : "text-gray-400"}`, children: moment(msg.created_date).fromNow() }, void 0, false, {
                        fileName: "/app/src/pages/Messages.jsx?raw=",
                        lineNumber: 224,
                        columnNumber: 25
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/Messages.jsx?raw=",
                      lineNumber: 222,
                      columnNumber: 23
                    }, this),
                    /* @__PURE__ */ jsxDEV("p", { className: `text-xs truncate ${isSelected ? "text-indigo-200" : isUnread ? "font-semibold text-gray-800" : "text-gray-500"}`, children: msg.content }, void 0, false, {
                      fileName: "/app/src/pages/Messages.jsx?raw=",
                      lineNumber: 226,
                      columnNumber: 23
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Messages.jsx?raw=",
                    lineNumber: 221,
                    columnNumber: 21
                  }, this),
                  isUnread && !isSelected && /* @__PURE__ */ jsxDEV("div", { className: "w-2 h-2 rounded-full bg-indigo-600 shrink-0" }, void 0, false, {
                    fileName: "/app/src/pages/Messages.jsx?raw=",
                    lineNumber: 228,
                    columnNumber: 49
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Messages.jsx?raw=",
                  lineNumber: 217,
                  columnNumber: 19
                }, this)
              },
              msg.conversation_id,
              false,
              {
                fileName: "/app/src/pages/Messages.jsx?raw=",
                lineNumber: 210,
                columnNumber: 17
              },
              this
            );
          })
        ] }, void 0, true, {
          fileName: "/app/src/pages/Messages.jsx?raw=",
          lineNumber: 195,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Messages.jsx?raw=",
        lineNumber: 176,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex-1 flex flex-col bg-white/80 backdrop-blur-sm rounded-2xl border-2 border-purple-100 overflow-hidden", children: !selectedConversationId ? /* @__PURE__ */ jsxDEV("div", { className: "flex-1 flex items-center justify-center text-gray-400", children: /* @__PURE__ */ jsxDEV("div", { className: "text-center", children: [
        /* @__PURE__ */ jsxDEV(MessageSquare, { className: "w-16 h-16 mx-auto text-gray-200 mb-4" }, void 0, false, {
          fileName: "/app/src/pages/Messages.jsx?raw=",
          lineNumber: 241,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-lg font-medium", children: "Select a conversation" }, void 0, false, {
          fileName: "/app/src/pages/Messages.jsx?raw=",
          lineNumber: 242,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-400", children: "or start a new one" }, void 0, false, {
          fileName: "/app/src/pages/Messages.jsx?raw=",
          lineNumber: 243,
          columnNumber: 17
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Messages.jsx?raw=",
        lineNumber: 240,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Messages.jsx?raw=",
        lineNumber: 239,
        columnNumber: 11
      }, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("div", { className: "p-4 border-b border-purple-100 flex items-center gap-3", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "w-9 h-9 rounded-full bg-gradient-to-r from-indigo-400 to-purple-400 flex items-center justify-center text-white font-bold", children: selectedOther?.name?.[0]?.toUpperCase() || "?" }, void 0, false, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 249,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "font-bold text-gray-900", children: selectedOther?.name }, void 0, false, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 252,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Messages.jsx?raw=",
          lineNumber: 248,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "flex-1 overflow-y-auto p-4 space-y-3", children: [
          isStaff && /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-2", children: [
            /* @__PURE__ */ jsxDEV(Shield, { className: "w-4 h-4 text-amber-600" }, void 0, false, {
              fileName: "/app/src/pages/Messages.jsx?raw=",
              lineNumber: 258,
              columnNumber: 21
            }, this),
            /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-amber-700 font-medium", children: "Staff view — you can delete or flag any message" }, void 0, false, {
              fileName: "/app/src/pages/Messages.jsx?raw=",
              lineNumber: 259,
              columnNumber: 21
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 257,
            columnNumber: 15
          }, this),
          conversationMessages.map((msg) => {
            const isOwn = msg.sender_id === user?.id;
            return /* @__PURE__ */ jsxDEV("div", { className: `flex group ${isOwn ? "justify-end" : "justify-start"}`, children: /* @__PURE__ */ jsxDEV("div", { className: "relative flex items-end gap-2 max-w-[75%]", children: [
              (isStaff || isOwn) && /* @__PURE__ */ jsxDEV("div", { className: `opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 mb-1 ${isOwn ? "order-first" : "order-last"}`, children: [
                isStaff && !isOwn && /* @__PURE__ */ jsxDEV(
                  "button",
                  {
                    onClick: () => flagMessageMutation.mutate(msg),
                    title: "Flag message",
                    className: "p-1 rounded bg-white border border-gray-200 hover:bg-orange-50 hover:border-orange-300 shadow-sm",
                    children: /* @__PURE__ */ jsxDEV(Flag, { className: "w-3 h-3 text-orange-500" }, void 0, false, {
                      fileName: "/app/src/pages/Messages.jsx?raw=",
                      lineNumber: 276,
                      columnNumber: 33
                    }, this)
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/src/pages/Messages.jsx?raw=",
                    lineNumber: 271,
                    columnNumber: 25
                  },
                  this
                ),
                (isStaff || isOwn) && /* @__PURE__ */ jsxDEV(
                  "button",
                  {
                    onClick: () => deleteMessageMutation.mutate(msg.id),
                    title: "Delete message",
                    className: "p-1 rounded bg-white border border-gray-200 hover:bg-red-50 hover:border-red-300 shadow-sm",
                    children: /* @__PURE__ */ jsxDEV(Trash2, { className: "w-3 h-3 text-red-500" }, void 0, false, {
                      fileName: "/app/src/pages/Messages.jsx?raw=",
                      lineNumber: 285,
                      columnNumber: 33
                    }, this)
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/src/pages/Messages.jsx?raw=",
                    lineNumber: 280,
                    columnNumber: 25
                  },
                  this
                )
              ] }, void 0, true, {
                fileName: "/app/src/pages/Messages.jsx?raw=",
                lineNumber: 269,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV("div", { className: `rounded-2xl px-4 py-2.5 ${isOwn ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-900"}`, children: [
                /* @__PURE__ */ jsxDEV("p", { className: "text-sm", children: msg.content }, void 0, false, {
                  fileName: "/app/src/pages/Messages.jsx?raw=",
                  lineNumber: 291,
                  columnNumber: 27
                }, this),
                /* @__PURE__ */ jsxDEV("p", { className: `text-xs mt-1 ${isOwn ? "text-indigo-200" : "text-gray-400"}`, children: moment(msg.created_date).format("h:mm A") }, void 0, false, {
                  fileName: "/app/src/pages/Messages.jsx?raw=",
                  lineNumber: 292,
                  columnNumber: 27
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Messages.jsx?raw=",
                lineNumber: 290,
                columnNumber: 25
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Messages.jsx?raw=",
              lineNumber: 266,
              columnNumber: 23
            }, this) }, msg.id, false, {
              fileName: "/app/src/pages/Messages.jsx?raw=",
              lineNumber: 265,
              columnNumber: 19
            }, this);
          }),
          /* @__PURE__ */ jsxDEV("div", { ref: messagesEndRef }, void 0, false, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 298,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Messages.jsx?raw=",
          lineNumber: 255,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("form", { onSubmit: handleSend, className: "p-4 border-t border-purple-100 flex gap-2", children: [
          /* @__PURE__ */ jsxDEV(
            Input,
            {
              value: messageInput,
              onChange: (e) => setMessageInput(e.target.value),
              placeholder: "Type a message...",
              className: "flex-1"
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Messages.jsx?raw=",
              lineNumber: 302,
              columnNumber: 17
            },
            this
          ),
          /* @__PURE__ */ jsxDEV(Button, { type: "submit", disabled: !messageInput.trim(), className: "bg-indigo-600 hover:bg-indigo-700", children: /* @__PURE__ */ jsxDEV(Send, { className: "w-4 h-4" }, void 0, false, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 309,
            columnNumber: 19
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Messages.jsx?raw=",
            lineNumber: 308,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Messages.jsx?raw=",
          lineNumber: 301,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Messages.jsx?raw=",
        lineNumber: 247,
        columnNumber: 11
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Messages.jsx?raw=",
        lineNumber: 237,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Messages.jsx?raw=",
      lineNumber: 174,
      columnNumber: 7
    }, this),
    showNewMessage && /* @__PURE__ */ jsxDEV(
      NewMessageDialog,
      {
        open: showNewMessage,
        onClose: () => setShowNewMessage(false),
        users: allUsers.filter((u) => u.id !== user?.id),
        onSelect: startNewConversation
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Messages.jsx?raw=",
        lineNumber: 318,
        columnNumber: 7
      },
      this
    )
  ] }, void 0, true, {
    fileName: "/app/src/pages/Messages.jsx?raw=",
    lineNumber: 173,
    columnNumber: 5
  }, this);
}