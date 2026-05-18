function Chat() {
  _s();
  const [user, setUser] = useState(null);
  const [usersMap, setUsersMap] = useState({});
  const [badgesMap, setBadgesMap] = useState({});
  const [impersonateId, setImpersonateId] = useState("me");
  const [customName, setCustomName] = useState("");
  const [customAvatar, setCustomAvatar] = useState("");
  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [botCreationStep, setBotCreationStep] = useState(null);
  const [botUsername, setBotUsername] = useState("");
  const [botAvatar, setBotAvatar] = useState("");
  const [activeBot, setActiveBot] = useState(null);
  const [showHiddenMessages, setShowHiddenMessages] = useState(false);
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();
  const fetchUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };
  useEffect(() => {
    fetchUser();
  }, []);
  useEffect(() => {
    if (!user) return;
    const updateHeartbeat = async () => {
      try {
        await base44.entities.User.update(user.id, {
          last_active: (/* @__PURE__ */ new Date()).toISOString(),
          status: "online"
        });
      } catch (e) {
      }
    };
    updateHeartbeat();
    const interval = setInterval(updateHeartbeat, 6e4);
    const handleUnload = () => {
      base44.entities.User.update(user.id, { status: "offline" }).catch(() => {
      });
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => {
      clearInterval(interval);
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, [user?.id]);
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["messages"],
    queryFn: () => base44.entities.Message.list("-created_date", 100),
    refetchInterval: 3e3,
    initialData: []
  });
  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: () => base44.entities.User.list(),
    initialData: []
  });
  const { data: badges = [] } = useQuery({
    queryKey: ["badges"],
    queryFn: () => base44.entities.Badge.list(),
    initialData: []
  });
  const { data: bots = [] } = useQuery({
    queryKey: ["bots"],
    queryFn: () => base44.entities.Bot.list(),
    initialData: []
  });
  useEffect(() => {
    const map = {};
    users.forEach((u) => {
      map[u.email] = u;
    });
    setUsersMap(map);
  }, [users]);
  useEffect(() => {
    const map = {};
    badges.forEach((b) => {
      map[b.id] = b;
    });
    setBadgesMap(map);
  }, [badges]);
  const sendMessageMutation = useMutation({
    mutationFn: async (messageData) => {
      if (user && impersonateId === "me") {
        const currentXP = user.xp || 0;
        const xpGain = user.is_premium ? 20 : 10;
        const currentRep = user.reputation || 0;
        const newXP = currentXP + xpGain;
        const oldMilestone = Math.floor(currentXP / 100);
        const newMilestone = Math.floor(newXP / 100);
        const repGain = newMilestone - oldMilestone > 0 ? newMilestone - oldMilestone : 0;
        await base44.entities.User.update(user.id, {
          xp: newXP,
          last_active: (/* @__PURE__ */ new Date()).toISOString(),
          reputation: currentRep + repGain
        });
        if (repGain > 0) {
          await base44.entities.ReputationEvent.create({
            user_id: user.id,
            user_name: user.username || user.full_name,
            points: repGain,
            reason: "Active participation in chat",
            type: "helpful_comment",
            given_by_id: "system",
            given_by_name: "System"
          }).catch(() => {
          });
        }
      }
      return base44.entities.Message.create(messageData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      scrollToBottom();
    }
  });
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  const handleSendMessage = async (content) => {
    if (!user) return;
    if (user.is_muted) {
      alert("You are currently muted and cannot send messages.");
      return;
    }
    if (user.is_banned) {
      window.location.href = "/Forms?slug=ban-appeal";
      return;
    }
    if (user.kick_blocked_until) {
      const blockedUntil = new Date(user.kick_blocked_until);
      if (blockedUntil > /* @__PURE__ */ new Date()) {
        const remaining = Math.ceil((blockedUntil - /* @__PURE__ */ new Date()) / 1e3);
        alert(`You were kicked and cannot send messages for another ${remaining} seconds.`);
        return;
      }
    }
    const isStaffMember = user.role === "admin" || user.is_moderator;
    if (!isStaffMember) {
      const frozenRecord = await base44.entities.PageContent.filter({ page_key: "chat_frozen" }).catch(() => []);
      if (frozenRecord?.[0]?.content === "1") {
        alert("❄️ Chat is currently frozen. Only staff can send messages.");
        return;
      }
    }
    if (user.last_message_at && !user.role !== "admin" && !user.is_moderator) {
      const slowmodeRecord = await base44.entities.PageContent.filter({ page_key: "slowmode_seconds" }).catch(() => []);
      const slowSeconds = parseInt(slowmodeRecord?.[0]?.content || "0");
      if (slowSeconds > 0) {
        const lastMsg = new Date(user.last_message_at);
        const elapsed = (Date.now() - lastMsg.getTime()) / 1e3;
        if (elapsed < slowSeconds) {
          const wait = Math.ceil(slowSeconds - elapsed);
          alert(`Slowmode is active. Please wait ${wait} more second${wait !== 1 ? "s" : ""}.`);
          return;
        }
      }
    }
    if (isStaffMember && content.trim() === "/hidemessage") {
      setShowHiddenMessages(!showHiddenMessages);
      alert(showHiddenMessages ? "Hidden messages view disabled" : "Now showing hidden messages");
      return;
    }
    try {
      const bannedWords = await base44.entities.BannedWord.list();
      const hasBannedWord = bannedWords.some(
        (bw) => content.toLowerCase().includes(bw.word.toLowerCase())
      );
      if (hasBannedWord) {
        alert("Message can't be sent - contains banned word");
        return;
      }
    } catch (error) {
      console.error("Error checking banned words:", error);
    }
    let isWatched = false;
    try {
      const watchedWords = await base44.entities.WatchedWord.list();
      isWatched = watchedWords.some(
        (ww) => content.toLowerCase().includes(ww.word.toLowerCase())
      );
    } catch (error) {
      console.error("Error checking watched words:", error);
    }
    const isAdmin = user.role === "admin";
    const isStaff = user.role === "admin" || user.is_moderator;
    if (content.trim() === "/report") {
      setReportDialogOpen(true);
      return;
    }
    if (isStaff && content.startsWith("/warn ")) {
      const parts = content.substring(6).trim().split(" ");
      if (parts.length < 2) {
        await sendMessageMutation.mutateAsync({
          content: "⚠️ Usage: /warn [username] [reason]",
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
        });
        return;
      }
      const [username, ...reasonParts] = parts;
      const reason = reasonParts.join(" ");
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        await sendMessageMutation.mutateAsync({
          content: `⚠️ User "${username}" not found`,
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
        });
        return;
      }
      await base44.entities.Warning.create({
        user_id: targetUser.id,
        user_name: targetUser.username || targetUser.full_name,
        warned_by: user.username || user.full_name,
        reason,
        severity: "medium"
      });
      await base44.entities.Notification.create({
        user_id: targetUser.id,
        type: "mod_action",
        title: "⚠️ Warning Issued",
        message: `You have been warned by ${user.username || user.full_name}. Reason: ${reason}`
      });
      await sendMessageMutation.mutateAsync({
        content: `⚠️ Warning issued to ${targetUser.username || targetUser.full_name}: ${reason}`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
      });
      return;
    }
    if (isAdmin && content.trim() === "/botcreate") {
      setBotCreationStep("username");
      await sendMessageMutation.mutateAsync({
        content: "🤖 Bot creation started. Please send the bot's username.",
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
      });
      return;
    }
    if (isAdmin && botCreationStep === "username") {
      setBotUsername(content);
      setBotCreationStep("avatar");
      await sendMessageMutation.mutateAsync({
        content: `✅ Bot username set to "${content}". Now send the profile picture URL.`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
      });
      return;
    }
    if (isAdmin && botCreationStep === "avatar") {
      setBotAvatar(content);
      await base44.entities.Bot.create({
        username: botUsername,
        profile_picture_url: content,
        creator_email: user.email
      });
      await sendMessageMutation.mutateAsync({
        content: `✅ Bot "${botUsername}" created successfully! Use /botsend to send messages as this bot.`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
      });
      setBotCreationStep(null);
      setBotUsername("");
      setBotAvatar("");
      queryClient.invalidateQueries({ queryKey: ["bots"] });
      return;
    }
    if (isAdmin && content.startsWith("/botsend ")) {
      const botMessage = content.substring(9).trim();
      if (!activeBot) {
        await sendMessageMutation.mutateAsync({
          content: "⚠️ No bot selected. Use the bot dropdown to select a bot first.",
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
        });
        return;
      }
      const bot = bots.find((b) => b.id === activeBot);
      if (!bot) {
        await sendMessageMutation.mutateAsync({
          content: "⚠️ Bot not found",
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
        });
        return;
      }
      await sendMessageMutation.mutateAsync({
        content: botMessage,
        sender_name: bot.username,
        sender_avatar: bot.profile_picture_url
      });
      return;
    }
    if (isAdmin && content.startsWith("/botdelete ")) {
      const botName = content.substring(11).trim();
      const bot = bots.find((b) => b.username === botName);
      if (!bot) {
        await sendMessageMutation.mutateAsync({
          content: `⚠️ Bot "${botName}" not found`,
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
        });
        return;
      }
      await base44.entities.Bot.delete(bot.id);
      queryClient.invalidateQueries({ queryKey: ["bots"] });
      await sendMessageMutation.mutateAsync({
        content: `✅ Bot "${botName}" deleted successfully`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
      });
      return;
    }
    if (isAdmin && content.startsWith("/aprem ")) {
      const parts = content.substring(7).trim().split(" ");
      if (parts.length < 2) {
        alert("Usage: /aprem [username/chat_identity] [months]");
        return;
      }
      const [username, monthsStr] = parts;
      const months = parseInt(monthsStr);
      if (isNaN(months) || months < 1) {
        alert("Invalid number of months");
        return;
      }
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      const expiresAt = /* @__PURE__ */ new Date();
      expiresAt.setMonth(expiresAt.getMonth() + months);
      await base44.entities.User.update(targetUser.id, {
        is_premium: true,
        premium_expires_at: expiresAt.toISOString()
      });
      await base44.entities.Notification.create({
        user_id: targetUser.id,
        type: "system",
        title: "🎁 Premium Granted!",
        message: `You've been granted ${months} ${months === 1 ? "month" : "months"} of Premium by an admin!`
      });
      alert(`Granted ${months} months of premium to ${username}`);
      return;
    }
    if (isStaff && content.trim() === "/delete") {
      setDeleteMode(!deleteMode);
      setSelectedMessages([]);
      return;
    }
    if (isStaff && content.startsWith("/kick ")) {
      const parts = content.substring(6).trim().split(" ");
      const username = parts[0];
      const seconds = parseInt(parts[1]) || 300;
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      const blockedUntil = new Date(Date.now() + seconds * 1e3).toISOString();
      await base44.entities.User.update(targetUser.id, { kick_blocked_until: blockedUntil });
      await base44.entities.Notification.create({
        user_id: targetUser.id,
        type: "mod_action",
        title: "⚠️ Kicked from Chat",
        message: `You have been kicked by ${user.username || user.full_name}. You cannot send messages for ${seconds} seconds.`
      });
      await sendMessageMutation.mutateAsync({
        content: `👢 ${targetUser.username || targetUser.full_name} has been kicked (chat blocked for ${seconds}s).`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
      });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isStaff && content.startsWith("/slowmode ")) {
      const seconds = parseInt(content.substring(10).trim());
      if (isNaN(seconds) || seconds < 0) {
        alert("Invalid time. Usage: /slowmode [seconds] (0 to disable)");
        return;
      }
      const existing = await base44.entities.PageContent.filter({ page_key: "slowmode_seconds" }).catch(() => []);
      if (existing?.length > 0) {
        await base44.entities.PageContent.update(existing[0].id, { content: String(seconds) });
      } else {
        await base44.entities.PageContent.create({ page_key: "slowmode_seconds", title: "Slowmode Seconds", content: String(seconds) });
      }
      await sendMessageMutation.mutateAsync({
        content: seconds > 0 ? `🐌 Slowmode enabled: Users can send messages every ${seconds} seconds` : `✅ Slowmode disabled`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
      });
      return;
    }
    if (isStaff && content.startsWith("/clearuser ")) {
      const username = content.substring(11).trim();
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      if (!confirm(`Delete ALL messages from ${username}?`)) return;
      const allMsgs = await base44.entities.Message.list();
      const userMsgs = allMsgs.filter((m) => m.created_by === targetUser.email || m.sender_name === (targetUser.username || targetUser.full_name));
      for (const msg of userMsgs) await base44.entities.Message.delete(msg.id);
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      await sendMessageMutation.mutateAsync({
        content: `🗑️ All messages from ${targetUser.username || targetUser.full_name} have been cleared.`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
      });
      return;
    }
    if (content.startsWith("/level ")) {
      const chatIdentity = content.substring(7).trim();
      if (!chatIdentity) {
        alert("Usage: /level @username");
        return;
      }
      const targetUser = users.find(
        (u) => u.chat_identity === chatIdentity || u.chat_identity === chatIdentity.replace("@", "") || u.username === chatIdentity.replace("@", "")
      );
      if (!targetUser) {
        alert(`User "${chatIdentity}" not found`);
        return;
      }
      const currentXP = targetUser.xp || 0;
      const currentLevel = Math.floor(Math.sqrt(currentXP / 10));
      const nextLevel = currentLevel + 1;
      const xpForNextLevel = nextLevel * nextLevel * 10;
      const xpNeeded = xpForNextLevel - currentXP;
      const progress = ((currentXP - currentLevel * currentLevel * 10) / (nextLevel * nextLevel * 10 - currentLevel * currentLevel * 10) * 100).toFixed(1);
      await sendMessageMutation.mutateAsync({
        content: `📊 **${targetUser.chat_identity || targetUser.username}**

🏆 Level: ${currentLevel}
✨ XP: ${currentXP}
🎯 Next Level: ${xpNeeded} XP needed (${progress}% complete)`,
        sender_name: "ChatHub System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
      });
      return;
    }
    if (isAdmin && content.startsWith("/rep ")) {
      const parts = content.substring(5).trim().split(" ");
      if (parts.length < 3) {
        await sendMessageMutation.mutateAsync({ content: "⚠️ Usage: /rep [username] [points] [reason]", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
        return;
      }
      const [username, pointsStr, ...reasonParts] = parts;
      const points = parseInt(pointsStr);
      const reason = reasonParts.join(" ");
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      const newRep = (targetUser.reputation || 0) + points;
      await base44.entities.User.update(targetUser.id, { reputation: newRep });
      await base44.entities.ReputationEvent.create({ user_id: targetUser.id, user_name: targetUser.username || targetUser.full_name, points, reason, type: "admin_grant", given_by_id: user.id, given_by_name: user.username || user.full_name });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: "system", title: `⭐ ${points > 0 ? "+" : ""}${points} Reputation!`, message: `You received reputation from ${user.username || user.full_name}. Reason: ${reason}` });
      await sendMessageMutation.mutateAsync({ content: `⭐ ${points > 0 ? "+" : ""}${points} reputation given to ${targetUser.username || targetUser.full_name}! (${reason}) — New total: ${newRep}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/apts ")) {
      const parts = content.substring(6).trim().split(" ");
      if (parts.length < 2) {
        alert("Usage: /apts [username/chat_identity] [points]");
        return;
      }
      const [username, pointsStr] = parts;
      const points = parseInt(pointsStr);
      if (isNaN(points) || points < 1) {
        alert("Invalid number of points");
        return;
      }
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      const currentPoints = targetUser.points || 0;
      const newPoints = currentPoints + points;
      const newXP = newPoints * 10;
      await base44.entities.User.update(targetUser.id, {
        points: newPoints,
        xp: newXP
      });
      await base44.entities.Notification.create({
        user_id: targetUser.id,
        type: "system",
        title: "⭐ Points Awarded!",
        message: `You've been awarded ${points} points by an admin! (Level ${Math.floor(Math.sqrt(newXP / 10))})`
      });
      alert(`Granted ${points} points to ${username} (new level: ${Math.floor(Math.sqrt(newXP / 10))})`);
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isStaff && content.startsWith("/pin ")) {
      const messageToPin = content.substring(5).trim();
      if (!messageToPin) {
        alert("Please provide a message to pin. Usage: /pin [message]");
        return;
      }
      const pinnedMsgs = messages.filter((m) => m.is_pinned);
      for (const msg of pinnedMsgs) {
        await base44.entities.Message.update(msg.id, { is_pinned: false });
      }
      await sendMessageMutation.mutateAsync({
        content: messageToPin,
        sender_name: user.username || user.full_name,
        sender_avatar: user.profile_picture_url,
        is_pinned: true
      });
      return;
    }
    if (isStaff && content.trim() === "/unpin") {
      const pinnedMsgs = messages.filter((m) => m.is_pinned);
      for (const msg of pinnedMsgs) {
        await base44.entities.Message.update(msg.id, { is_pinned: false });
      }
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      return;
    }
    if (isStaff && content.startsWith("/mute ")) {
      const parts = content.substring(6).trim().split(" ");
      const username = parts[0];
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      await base44.entities.User.update(targetUser.id, { is_muted: true });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: "mod_action", title: "🔇 You have been muted", message: `You were muted by ${user.username || user.full_name}. You cannot send messages.` });
      await sendMessageMutation.mutateAsync({ content: `🔇 ${targetUser.username || targetUser.full_name} has been muted.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isStaff && content.startsWith("/unmute ")) {
      const username = content.substring(8).trim();
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      await base44.entities.User.update(targetUser.id, { is_muted: false });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: "system", title: "🔊 Mute Lifted", message: `Your mute has been lifted by ${user.username || user.full_name}. You can send messages again.` });
      await sendMessageMutation.mutateAsync({ content: `🔊 ${targetUser.username || targetUser.full_name} has been unmuted.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/ban ")) {
      const parts = content.substring(5).trim().split(" ");
      const username = parts[0];
      const reason = parts.slice(1).join(" ") || "No reason given";
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      await base44.entities.User.update(targetUser.id, { is_banned: true });
      await base44.entities.Consequence.create({ user_id: targetUser.id, user_name: targetUser.username || targetUser.full_name, type: "ban", reason, issued_by_id: user.id, issued_by_name: user.username || user.full_name, is_active: true });
      await sendMessageMutation.mutateAsync({ content: `🔨 ${targetUser.username || targetUser.full_name} has been banned. Reason: ${reason}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/unban ")) {
      const username = content.substring(7).trim();
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      await base44.entities.User.update(targetUser.id, { is_banned: false });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: "system", title: "✅ Ban Lifted", message: `Your ban has been lifted by ${user.username || user.full_name}.` });
      await sendMessageMutation.mutateAsync({ content: `✅ ${targetUser.username || targetUser.full_name} has been unbanned.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/mod ")) {
      const username = content.substring(5).trim();
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      await base44.entities.User.update(targetUser.id, { is_moderator: true });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: "system", title: "🛡️ Moderator Role", message: `You have been promoted to Moderator by ${user.username || user.full_name}!` });
      await sendMessageMutation.mutateAsync({ content: `🛡️ ${targetUser.username || targetUser.full_name} has been promoted to Moderator!`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/unmod ")) {
      const username = content.substring(7).trim();
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      await base44.entities.User.update(targetUser.id, { is_moderator: false });
      await sendMessageMutation.mutateAsync({ content: `🛡️ ${targetUser.username || targetUser.full_name}'s Moderator role has been removed.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/announce ")) {
      const announcement = content.substring(10).trim();
      await sendMessageMutation.mutateAsync({ content: `📢 ANNOUNCEMENT: ${announcement}`, sender_name: "ChatHub Admin", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Admin" });
      return;
    }
    if (isAdmin && content.trim() === "/clearall") {
      if (!confirm("Are you sure you want to delete ALL chat messages? This cannot be undone.")) return;
      const allMsgs = await base44.entities.Message.list();
      for (const msg of allMsgs) await base44.entities.Message.delete(msg.id);
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      return;
    }
    if (isStaff && content.trim() === "/stats") {
      const totalMsgs = messages.length;
      const hiddenMsgs = messages.filter((m) => m.is_hidden).length;
      const pinnedMsgs = messages.filter((m) => m.is_pinned).length;
      await sendMessageMutation.mutateAsync({ content: `📊 Chat Stats:
💬 Total messages: ${totalMsgs}
🙈 Hidden: ${hiddenMsgs}
📌 Pinned: ${pinnedMsgs}
👥 Members: ${users.length}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }
    if (content.startsWith("/help")) {
      const cmdQuery = content.substring(5).trim().replace(/^\//, "");
      const helpMap = {
        warn: "📋 /warn [username] [reason] — Issue a formal warning to a user.",
        mute: "📋 /mute [username] — Prevent user from sending messages.",
        unmute: "📋 /unmute [username] — Restore a muted user's ability to chat.",
        ban: "📋 /ban [username] [reason] — Permanently ban a user.",
        unban: "📋 /unban [username] — Lift a user's ban.",
        kick: "📋 /kick [username] [seconds] — Block user from chat for X seconds (default 300).",
        clearuser: "📋 /clearuser [username] — Delete all messages from a specific user.",
        mod: "📋 /mod [username] — Promote user to Moderator.",
        unmod: "📋 /unmod [username] — Remove Moderator role.",
        pin: "📋 /pin [message] — Pin a message at the top of chat.",
        unpin: "📋 /unpin — Remove pinned messages.",
        announce: "📋 /announce [message] — Post an admin announcement to chat.",
        clearall: "📋 /clearall — Delete all messages in the chat (irreversible!).",
        delete: "📋 /delete — Toggle message selection mode to bulk delete.",
        slowmode: "📋 /slowmode [seconds] — Set message rate limit. Use 0 to disable.",
        aprem: "📋 /aprem [username] [months] — Grant premium to a user for N months.",
        apts: "📋 /apts [username] [points] — Award XP points to a user.",
        rep: "📋 /rep [username] [points] [reason] — Give/take reputation points.",
        stats: "📋 /stats — Show current chat statistics.",
        botcreate: "📋 /botcreate — Start the bot creation wizard.",
        botsend: "📋 /botsend [message] — Send a message as the selected bot.",
        botdelete: "📋 /botdelete [name] — Delete a bot by name.",
        level: "📋 /level [username] — Check a user's XP level progress.",
        roll: "📋 /roll [sides] — Roll a dice (default: 6 sides).",
        "8ball": "📋 /8ball [question] — Ask the magic 8-ball.",
        flip: "📋 /flip — Flip a coin.",
        ghost: "📋 /ghost [username] — Toggle ghost mode for a user (hidden from member list).",
        setmod: "📋 /setmod [lenient|medium|harsh] — Set AI moderation strictness level.",
        deactivate: "📋 /deactivate [username] — Deactivate a user account (they'll be logged out).",
        activate: "📋 /activate [username] — Reactivate a deactivated account.",
        support: "📋 /support [username] — Promote user to support staff.",
        unsupport: "📋 /unsupport [username] — Remove support staff role.",
        freeze: "📋 /freeze [off] — Freeze chat so only staff can send messages. Use /freeze off to unfreeze.",
        timeout: "📋 /timeout [username] [minutes] [reason] — Temporarily mute a user for X minutes.",
        nick: "📋 /nick [username] [new_nick] — Change a user's chat display name.",
        vip: "📋 /vip [username] [remove] — Grant or remove VIP status.",
        massannounce: "📋 /massannounce [message] — Send a notification to ALL users.",
        userinfo: "📋 /userinfo [username] — Show detailed info about a user."
      };
      const helpText = cmdQuery && helpMap[cmdQuery] ? helpMap[cmdQuery] : isAdmin ? `📋 Admin Commands (use /help [cmd] for details):
/warn /mute /unmute /timeout /ban /unban /kick /mod /unmod /pin /unpin /announce /massannounce /clearall /delete /slowmode /freeze /aprem /apts /rep /stats /botcreate /botsend /botdelete /level /ghost /nick /vip /setmod /deactivate /activate /support /unsupport /userinfo

Fun: /roll /8ball /flip` : isStaff ? `📋 Mod Commands:
/warn /mute /unmute /timeout /kick /pin /unpin /delete /slowmode /freeze /stats /level /userinfo

Fun: /roll /8ball /flip` : `📋 User Commands:
/report /level [user] /roll /8ball [question] /flip

Type /help [command] for more info.`;
      await sendMessageMutation.mutateAsync({ content: helpText, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }
    if (content.trim() === "/commands") {
      const cmds = isAdmin ? `📋 Admin Commands:
/warn /mute /unmute /timeout /ban /unban /kick /mod /unmod /pin /unpin /announce /massannounce /clearall /delete /slowmode /freeze /aprem /apts /rep /stats /botcreate /botsend /botdelete /level /ghost /nick /vip /setmod /deactivate /activate /support /unsupport /userinfo

Type /help [command] for detailed usage.` : isStaff ? `📋 Mod Commands:
/warn /mute /unmute /timeout /kick /pin /unpin /delete /slowmode /freeze /stats /level /userinfo

Type /help [command] for detailed usage.` : `📋 User Commands:
/report — report a message
/level [user] — check user level
/roll /8ball /flip — fun commands`;
      await sendMessageMutation.mutateAsync({ content: cmds, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }
    if (isAdmin && content.startsWith("/freeze")) {
      const parts = content.trim().split(" ");
      const freeze = parts[1] !== "off";
      const existing = await base44.entities.PageContent.filter({ page_key: "chat_frozen" }).catch(() => []);
      if (existing?.length > 0) {
        await base44.entities.PageContent.update(existing[0].id, { content: freeze ? "1" : "0" });
      } else {
        await base44.entities.PageContent.create({ page_key: "chat_frozen", title: "Chat Frozen", content: "1" });
      }
      await sendMessageMutation.mutateAsync({ content: freeze ? "🧊 Chat has been frozen. Only staff can send messages." : "✅ Chat has been unfrozen.", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }
    if (isStaff && content.startsWith("/timeout ")) {
      const parts = content.substring(9).trim().split(" ");
      const username = parts[0];
      const minutes = parseInt(parts[1]) || 5;
      const reason = parts.slice(2).join(" ") || "No reason given";
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      const expiresAt = new Date(Date.now() + minutes * 60 * 1e3).toISOString();
      await base44.entities.User.update(targetUser.id, { is_muted: true, mute_expires_at: expiresAt });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: "mod_action", title: `⏱️ Timed out for ${minutes}m`, message: `You've been timed out by ${user.username || user.full_name} for ${minutes} minute(s). Reason: ${reason}` });
      await sendMessageMutation.mutateAsync({ content: `⏱️ ${targetUser.username || targetUser.full_name} has been timed out for ${minutes} minute(s). Reason: ${reason}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/nick ")) {
      const parts = content.substring(6).trim().split(" ");
      if (parts.length < 2) {
        alert("Usage: /nick [username] [new_nick]");
        return;
      }
      const [username, ...nickParts] = parts;
      const newNick = nickParts.join(" ");
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      await base44.entities.User.update(targetUser.id, { chat_identity: newNick });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: "system", title: "✏️ Display Name Changed", message: `Your chat display name was changed to "${newNick}" by ${user.username || user.full_name}.` });
      await sendMessageMutation.mutateAsync({ content: `✏️ ${targetUser.username || targetUser.full_name}'s display name changed to "${newNick}".`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/vip ")) {
      const parts = content.substring(5).trim().split(" ");
      const username = parts[0];
      const action = parts[1] || "grant";
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      const isVIP = action !== "remove";
      await base44.entities.User.update(targetUser.id, { is_vip: isVIP });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: "system", title: isVIP ? "⭐ VIP Status Granted!" : "⭐ VIP Status Removed", message: isVIP ? `You've been granted VIP status by ${user.username || user.full_name}!` : `Your VIP status was removed by ${user.username || user.full_name}.` });
      await sendMessageMutation.mutateAsync({ content: `⭐ ${targetUser.username || targetUser.full_name} has been ${isVIP ? "granted VIP status" : "removed from VIP"}.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/massannounce ")) {
      const announcement = content.substring(14).trim();
      if (!confirm(`Send this announcement to ALL users as a notification?

"${announcement}"`)) return;
      const notifPromises = users.map((u) => base44.entities.Notification.create({ user_id: u.id, type: "system", title: "📢 Staff Announcement", message: announcement }));
      await Promise.all(notifPromises);
      await sendMessageMutation.mutateAsync({ content: `📢 Mass announcement sent to all ${users.length} members: ${announcement}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }
    if (isStaff && content.startsWith("/userinfo ")) {
      const username = content.substring(10).trim();
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      const joined = targetUser.created_date ? new Date(targetUser.created_date).toLocaleDateString() : "Unknown";
      const level = Math.floor(Math.sqrt((targetUser.xp || 0) / 10));
      await sendMessageMutation.mutateAsync({
        content: `👤 **User Info: ${targetUser.username || targetUser.full_name}**
📧 Email: ${targetUser.email}
🏆 Level: ${level} | XP: ${targetUser.xp || 0}
⭐ Reputation: ${targetUser.reputation || 0}
🛡️ Role: ${targetUser.role || "user"}${targetUser.is_moderator ? " (Mod)" : ""}${targetUser.is_premium ? " | 👑 Premium" : ""}${targetUser.is_muted ? " | 🔇 Muted" : ""}${targetUser.is_banned ? " | 🔨 BANNED" : ""}
📅 Joined: ${joined}`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
      });
      return;
    }
    if (isAdmin && content.startsWith("/ghost ")) {
      const username = content.substring(7).trim();
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      const newGhost = !targetUser.is_ghost;
      await base44.entities.User.update(targetUser.id, { is_ghost: newGhost });
      await sendMessageMutation.mutateAsync({ content: `👻 ${targetUser.username || targetUser.full_name} is now ${newGhost ? "in ghost mode (hidden from member list)" : "visible again"}.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/setmod ")) {
      const level = content.substring(8).trim().toLowerCase();
      if (!["lenient", "medium", "harsh"].includes(level)) {
        await sendMessageMutation.mutateAsync({ content: "⚠️ Usage: /setmod [lenient|medium|harsh]", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
        return;
      }
      const existing = await base44.entities.PageContent.filter({ page_key: "chat_mod_level" }).catch(() => []);
      if (existing?.length > 0) {
        await base44.entities.PageContent.update(existing[0].id, { content: level });
      } else {
        await base44.entities.PageContent.create({ page_key: "chat_mod_level", title: "Chat Mod Level", content: level });
      }
      await sendMessageMutation.mutateAsync({ content: `🛡️ AI Moderation level set to: **${level}**
• Lenient: allows some bad words
• Medium: most flagged, not blocked
• Harsh: all blocked`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }
    if (isAdmin && content.startsWith("/deactivate ")) {
      const username = content.substring(12).trim();
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      await base44.entities.User.update(targetUser.id, { is_deactivated: true });
      await sendMessageMutation.mutateAsync({ content: `🚫 ${targetUser.username || targetUser.full_name}'s account has been deactivated.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/activate ")) {
      const username = content.substring(10).trim();
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      await base44.entities.User.update(targetUser.id, { is_deactivated: false });
      await sendMessageMutation.mutateAsync({ content: `✅ ${targetUser.username || targetUser.full_name}'s account has been reactivated.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/devtest ")) {
      const parts = content.substring(9).trim().split(" ");
      const username = parts[0];
      const action = parts[1] || "grant";
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      const grant = action !== "remove";
      await base44.entities.User.update(targetUser.id, { role: grant ? "developer_tester" : "user" });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: "system", title: grant ? "🧪 Developer Tester Role" : "🧪 Role Removed", message: grant ? `You have been granted the Developer Tester role by ${user.username || user.full_name}!` : `Your Developer Tester role was removed by ${user.username || user.full_name}.` });
      await sendMessageMutation.mutateAsync({ content: `🧪 ${targetUser.username || targetUser.full_name} has been ${grant ? "granted" : "removed from"} Developer Tester role.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/support ")) {
      const username = content.substring(9).trim();
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      await base44.entities.User.update(targetUser.id, { is_support_staff: true });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: "system", title: "🎧 Support Staff Role", message: `You have been promoted to Support Staff by ${user.username || user.full_name}!` });
      await sendMessageMutation.mutateAsync({ content: `🎧 ${targetUser.username || targetUser.full_name} has been promoted to Support Staff!`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (isAdmin && content.startsWith("/unsupport ")) {
      const username = content.substring(11).trim();
      const targetUser = users.find((u) => u.username === username || u.chat_identity === username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }
      await base44.entities.User.update(targetUser.id, { is_support_staff: false });
      await sendMessageMutation.mutateAsync({ content: `🎧 ${targetUser.username || targetUser.full_name}'s Support Staff role has been removed.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      return;
    }
    if (content.trim().startsWith("/roll")) {
      const parts = content.trim().split(" ");
      const sides = parseInt(parts[1]) || 6;
      const result = Math.floor(Math.random() * sides) + 1;
      await sendMessageMutation.mutateAsync({ content: `🎲 ${user.username || user.full_name} rolled a d${sides} and got **${result}**!`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }
    if (content.startsWith("/8ball ")) {
      const question = content.substring(7).trim();
      const answers = ["It is certain", "Without a doubt", "Yes definitely", "You may rely on it", "Most likely", "Outlook good", "Signs point to yes", "Reply hazy, try again", "Ask again later", "Better not tell you now", "Cannot predict now", "Don't count on it", "My reply is no", "My sources say no", "Very doubtful"];
      const answer = answers[Math.floor(Math.random() * answers.length)];
      await sendMessageMutation.mutateAsync({ content: `🎱 Question: "${question}"
🔮 The Magic 8-Ball says: **${answer}**`, sender_name: "Magic 8-Ball", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=8ball" });
      return;
    }
    if (content.trim() === "/flip") {
      const result = Math.random() > 0.5 ? "🪙 Heads!" : "🪙 Tails!";
      await sendMessageMutation.mutateAsync({ content: `${user.username || user.full_name} flipped a coin... ${result}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }
    if (!isStaff && user?.role !== "developer_tester") {
      try {
        const modSettings = await base44.entities.PageContent.filter({ page_key: "chat_mod_level" }).catch(() => []);
        const modLevel = modSettings?.[0]?.content || "off";
        if (modLevel !== "off") {
          let moderationPrompt = "";
          if (modLevel === "lenient") {
            moderationPrompt = `Evaluate if this chat message violates basic community standards (only block extreme hate speech, explicit content, doxxing, or direct threats). Minor bad language is acceptable. Return JSON with "safe" (boolean) and "reason" (string). Message: "${content}"`;
          } else if (modLevel === "harsh") {
            moderationPrompt = `Evaluate if this chat message is appropriate for a strict family-friendly community. Block all profanity, bad words, offensive language, negativity, and anything inappropriate. Return JSON with "safe" (boolean) and "reason" (string). Message: "${content}"`;
          } else {
            moderationPrompt = `Evaluate if this chat message is appropriate for a public chat app. Block hate speech, explicit content, severe profanity, and harassment. Minor casual language is ok. Return JSON with "safe" (boolean) and "reason" (string). Message: "${content}"`;
          }
          const check = await base44.integrations.Core.InvokeLLM({
            prompt: moderationPrompt,
            response_json_schema: {
              type: "object",
              properties: {
                safe: { type: "boolean" },
                reason: { type: "string" }
              },
              required: ["safe", "reason"]
            }
          });
          if (!check.safe) {
            alert(`Message blocked by AI Moderation: ${check.reason}`);
            return;
          }
        }
      } catch (error) {
        console.error("AI Moderation failed, allowing message conservatively", error);
      }
    }
    if (botCreationStep) {
      return;
    }
    let senderName = user.username || user.full_name;
    let senderAvatar = null;
    let messageCreatedBy = user.email;
    if (impersonateId === "bot") {
      senderName = "ChatHub Bot";
      senderAvatar = "https://api.dicebear.com/7.x/bottts/svg?seed=ChatHub";
    } else if (impersonateId === "custom") {
      senderName = customName || "Anonymous";
      senderAvatar = customAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=" + senderName;
    } else if (impersonateId !== "me") {
      const impUser = users.find((u) => u.id === impersonateId);
      if (impUser) {
        senderName = impUser.username || impUser.full_name;
        senderAvatar = impUser.profile_picture_url;
      }
    }
    const msgResult = await sendMessageMutation.mutateAsync({
      content,
      sender_name: senderName,
      sender_avatar: senderAvatar,
      is_hidden: isWatched,
      is_flagged: isWatched
    });
    const mentionRegex = /@(\w+)/g;
    let match;
    const notified = /* @__PURE__ */ new Set();
    while ((match = mentionRegex.exec(content)) !== null) {
      const mentionedName = match[1];
      const mentionedUser = users.find(
        (u) => (u.username || "").toLowerCase() === mentionedName.toLowerCase() || (u.full_name || "").toLowerCase() === mentionedName.toLowerCase()
      );
      if (mentionedUser && mentionedUser.id !== user.id && !notified.has(mentionedUser.id)) {
        notified.add(mentionedUser.id);
        await base44.entities.Notification.create({
          user_id: mentionedUser.id,
          type: "mention",
          title: `💬 ${senderName} mentioned you`,
          message: content.length > 100 ? content.substring(0, 100) + "..." : content
        }).catch(() => {
        });
      }
    }
    if (user && impersonateId === "me") {
      base44.entities.User.update(user.id, { last_message_at: (/* @__PURE__ */ new Date()).toISOString() }).catch(() => {
      });
    }
  };
  const deleteSelectedMessages = async () => {
    if (selectedMessages.length === 0) return;
    if (!confirm(`Delete ${selectedMessages.length} message(s)?`)) return;
    try {
      for (const msgId of selectedMessages) {
        await base44.entities.Message.delete(msgId);
      }
      setSelectedMessages([]);
      setDeleteMode(false);
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      alert(`Deleted ${selectedMessages.length} message(s)`);
    } catch (e) {
      console.error(e);
      alert("Failed to delete messages");
    }
  };
  const toggleMessageSelection = (messageId) => {
    setSelectedMessages(
      (prev) => prev.includes(messageId) ? prev.filter((id) => id !== messageId) : [...prev, messageId]
    );
  };
  const isDevTester = user?.role === "developer_tester";
  const { active: inspectActive } = useDevInspector(user);
  const reversedMessages = [...messages].reverse().filter((m) => showHiddenMessages ? true : !m.is_hidden);
  const pinnedMessages = messages.filter((m) => m.is_pinned && !m.is_hidden);
  return /* @__PURE__ */ jsxDEV("div", { className: "h-screen flex flex-col bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "bg-white/80 backdrop-blur-sm border-b border-purple-100 px-6 py-4 shadow-sm", "data-inspect-id": "chat-header", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "max-w-4xl mx-auto flex items-center justify-between", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV(MessageCircle, { className: "w-6 h-6 text-white" }, void 0, false, {
            fileName: "/app/src/pages/Chat.jsx?raw=",
            lineNumber: 1151,
            columnNumber: 15
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Chat.jsx?raw=",
            lineNumber: 1150,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("h1", { className: "text-xl font-bold text-gray-900", children: "Chat Room" }, void 0, false, {
                fileName: "/app/src/pages/Chat.jsx?raw=",
                lineNumber: 1155,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500", children: [
                /* @__PURE__ */ jsxDEV(UsersIcon, { className: "w-3 h-3 inline mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/Chat.jsx?raw=",
                  lineNumber: 1157,
                  columnNumber: 19
                }, this),
                users.length,
                " ",
                users.length === 1 ? "member" : "members",
                " online"
              ] }, void 0, true, {
                fileName: "/app/src/pages/Chat.jsx?raw=",
                lineNumber: 1156,
                columnNumber: 17
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Chat.jsx?raw=",
              lineNumber: 1154,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV(InspectButton, { inspectId: "chat-header", active: inspectActive }, void 0, false, {
              fileName: "/app/src/pages/Chat.jsx?raw=",
              lineNumber: 1161,
              columnNumber: 15
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Chat.jsx?raw=",
            lineNumber: 1153,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Chat.jsx?raw=",
          lineNumber: 1149,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
          showHiddenMessages && (user?.role === "admin" || user?.is_moderator) && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-purple-500 text-white", children: [
            /* @__PURE__ */ jsxDEV(EyeOff, { className: "w-3 h-3 mr-1" }, void 0, false, {
              fileName: "/app/src/pages/Chat.jsx?raw=",
              lineNumber: 1168,
              columnNumber: 17
            }, this),
            "Viewing Hidden"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Chat.jsx?raw=",
            lineNumber: 1167,
            columnNumber: 13
          }, this),
          deleteMode && /* @__PURE__ */ jsxDEV(
            Button,
            {
              onClick: deleteSelectedMessages,
              disabled: selectedMessages.length === 0,
              size: "sm",
              variant: "destructive",
              className: "gap-2",
              children: [
                /* @__PURE__ */ jsxDEV("svg", { xmlns: "http://www.w3.org/2000/svg", className: "w-4 h-4", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: /* @__PURE__ */ jsxDEV("path", { d: "M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" }, void 0, false, {
                  fileName: "/app/src/pages/Chat.jsx?raw=",
                  lineNumber: 1181,
                  columnNumber: 19
                }, this) }, void 0, false, {
                  fileName: "/app/src/pages/Chat.jsx?raw=",
                  lineNumber: 1180,
                  columnNumber: 17
                }, this),
                "Delete (",
                selectedMessages.length,
                ")"
              ]
            },
            void 0,
            true,
            {
              fileName: "/app/src/pages/Chat.jsx?raw=",
              lineNumber: 1173,
              columnNumber: 13
            },
            this
          ),
          user?.role === "admin" && /* @__PURE__ */ jsxDEV(Fragment, { children: [
            bots.length > 0 && /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 bg-white rounded-lg p-1 border shadow-sm", children: [
              /* @__PURE__ */ jsxDEV(Bot, { className: "w-4 h-4 text-gray-500 ml-2" }, void 0, false, {
                fileName: "/app/src/pages/Chat.jsx?raw=",
                lineNumber: 1191,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV(Select, { value: activeBot || "", onValueChange: setActiveBot, children: [
                /* @__PURE__ */ jsxDEV(SelectTrigger, { className: "w-32 border-0 h-8 focus:ring-0", children: /* @__PURE__ */ jsxDEV(SelectValue, { placeholder: "Select bot..." }, void 0, false, {
                  fileName: "/app/src/pages/Chat.jsx?raw=",
                  lineNumber: 1194,
                  columnNumber: 25
                }, this) }, void 0, false, {
                  fileName: "/app/src/pages/Chat.jsx?raw=",
                  lineNumber: 1193,
                  columnNumber: 23
                }, this),
                /* @__PURE__ */ jsxDEV(SelectContent, { children: [
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: null, children: "No Bot" }, void 0, false, {
                    fileName: "/app/src/pages/Chat.jsx?raw=",
                    lineNumber: 1197,
                    columnNumber: 25
                  }, this),
                  bots.map(
                    (bot) => /* @__PURE__ */ jsxDEV(SelectItem, { value: bot.id, children: bot.username }, bot.id, false, {
                      fileName: "/app/src/pages/Chat.jsx?raw=",
                      lineNumber: 1199,
                      columnNumber: 21
                    }, this)
                  )
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Chat.jsx?raw=",
                  lineNumber: 1196,
                  columnNumber: 23
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Chat.jsx?raw=",
                lineNumber: 1192,
                columnNumber: 21
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Chat.jsx?raw=",
              lineNumber: 1190,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 bg-white rounded-lg p-1 border shadow-sm", children: [
              /* @__PURE__ */ jsxDEV(UserCog, { className: "w-4 h-4 text-gray-500 ml-2" }, void 0, false, {
                fileName: "/app/src/pages/Chat.jsx?raw=",
                lineNumber: 1208,
                columnNumber: 19
              }, this),
              /* @__PURE__ */ jsxDEV(Select, { value: impersonateId, onValueChange: setImpersonateId, children: [
                /* @__PURE__ */ jsxDEV(SelectTrigger, { className: "w-40 border-0 h-8 focus:ring-0", children: /* @__PURE__ */ jsxDEV(SelectValue, { placeholder: "Send as..." }, void 0, false, {
                  fileName: "/app/src/pages/Chat.jsx?raw=",
                  lineNumber: 1211,
                  columnNumber: 23
                }, this) }, void 0, false, {
                  fileName: "/app/src/pages/Chat.jsx?raw=",
                  lineNumber: 1210,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV(SelectContent, { children: [
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "me", children: "Me" }, void 0, false, {
                    fileName: "/app/src/pages/Chat.jsx?raw=",
                    lineNumber: 1214,
                    columnNumber: 23
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "bot", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxDEV(Bot, { className: "w-3 h-3" }, void 0, false, {
                      fileName: "/app/src/pages/Chat.jsx?raw=",
                      lineNumber: 1217,
                      columnNumber: 27
                    }, this),
                    " ChatHub Bot"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Chat.jsx?raw=",
                    lineNumber: 1216,
                    columnNumber: 25
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Chat.jsx?raw=",
                    lineNumber: 1215,
                    columnNumber: 23
                  }, this),
                  /* @__PURE__ */ jsxDEV(SelectItem, { value: "custom", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxDEV(UserCog, { className: "w-3 h-3" }, void 0, false, {
                      fileName: "/app/src/pages/Chat.jsx?raw=",
                      lineNumber: 1222,
                      columnNumber: 27
                    }, this),
                    " Custom Identity"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Chat.jsx?raw=",
                    lineNumber: 1221,
                    columnNumber: 25
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Chat.jsx?raw=",
                    lineNumber: 1220,
                    columnNumber: 23
                  }, this),
                  users.map(
                    (u) => /* @__PURE__ */ jsxDEV(SelectItem, { value: u.id, children: u.username || u.full_name }, u.id, false, {
                      fileName: "/app/src/pages/Chat.jsx?raw=",
                      lineNumber: 1226,
                      columnNumber: 21
                    }, this)
                  )
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Chat.jsx?raw=",
                  lineNumber: 1213,
                  columnNumber: 21
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Chat.jsx?raw=",
                lineNumber: 1209,
                columnNumber: 19
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Chat.jsx?raw=",
              lineNumber: 1207,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Chat.jsx?raw=",
            lineNumber: 1188,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Chat.jsx?raw=",
          lineNumber: 1165,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Chat.jsx?raw=",
        lineNumber: 1148,
        columnNumber: 9
      }, this),
      user?.role === "admin" && impersonateId === "custom" && /* @__PURE__ */ jsxDEV("div", { className: "max-w-4xl mx-auto mt-2 flex gap-2 animate-in fade-in slide-in-from-top-2", children: [
        /* @__PURE__ */ jsxDEV(
          Input,
          {
            placeholder: "Custom Name",
            value: customName,
            onChange: (e) => setCustomName(e.target.value),
            className: "h-8 text-sm"
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/Chat.jsx?raw=",
            lineNumber: 1239,
            columnNumber: 14
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Input,
          {
            placeholder: "Avatar URL (optional)",
            value: customAvatar,
            onChange: (e) => setCustomAvatar(e.target.value),
            className: "h-8 text-sm"
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/Chat.jsx?raw=",
            lineNumber: 1245,
            columnNumber: 14
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/app/src/pages/Chat.jsx?raw=",
        lineNumber: 1238,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Chat.jsx?raw=",
      lineNumber: 1147,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "flex-1 overflow-y-auto px-4 py-6", "data-inspect-id": "chat-messages", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-4xl mx-auto", children: [
      inspectActive && /* @__PURE__ */ jsxDEV("div", { className: "mb-3 flex items-center gap-2 bg-green-50 border border-green-300 rounded-lg px-3 py-2", children: [
        /* @__PURE__ */ jsxDEV("span", { className: "w-2 h-2 rounded-full bg-green-500 animate-pulse" }, void 0, false, {
          fileName: "/app/src/pages/Chat.jsx?raw=",
          lineNumber: 1260,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("span", { className: "text-xs font-semibold text-green-700", children: [
          "Dev Inspector active — click the ",
          /* @__PURE__ */ jsxDEV("span", { className: "bg-green-200 px-1 rounded", children: "i" }, void 0, false, {
            fileName: "/app/src/pages/Chat.jsx?raw=",
            lineNumber: 1261,
            columnNumber: 103
          }, this),
          " buttons to inspect components"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Chat.jsx?raw=",
          lineNumber: 1261,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV(InspectButton, { inspectId: "chat-messages", active: inspectActive }, void 0, false, {
          fileName: "/app/src/pages/Chat.jsx?raw=",
          lineNumber: 1262,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Chat.jsx?raw=",
        lineNumber: 1259,
        columnNumber: 11
      }, this),
      user && /* @__PURE__ */ jsxDEV(PremiumExpiredBanner, { user, onUpgradeSuccess: fetchUser }, void 0, false, {
        fileName: "/app/src/pages/Chat.jsx?raw=",
        lineNumber: 1265,
        columnNumber: 20
      }, this),
      pinnedMessages.length > 0 && /* @__PURE__ */ jsxDEV("div", { className: "mb-6 space-y-2 sticky top-0 z-10 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 pb-4", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2", children: [
          /* @__PURE__ */ jsxDEV(Pin, { className: "w-3 h-3" }, void 0, false, {
            fileName: "/app/src/pages/Chat.jsx?raw=",
            lineNumber: 1270,
            columnNumber: 17
          }, this),
          " Pinned Message"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Chat.jsx?raw=",
          lineNumber: 1269,
          columnNumber: 15
        }, this),
        pinnedMessages.slice(0, 1).map(
          (msg) => /* @__PURE__ */ jsxDEV("div", { className: "bg-yellow-50 border-2 border-yellow-300 rounded-lg p-3 shadow-lg flex items-start gap-3", children: [
            /* @__PURE__ */ jsxDEV("div", { className: "bg-yellow-100 p-1.5 rounded-full", children: /* @__PURE__ */ jsxDEV(Pin, { className: "w-3 h-3 text-yellow-600" }, void 0, false, {
              fileName: "/app/src/pages/Chat.jsx?raw=",
              lineNumber: 1275,
              columnNumber: 21
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Chat.jsx?raw=",
              lineNumber: 1274,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex-1", children: [
              /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 mb-0.5", children: [
                /* @__PURE__ */ jsxDEV("span", { className: "font-semibold text-sm text-gray-900", children: msg.sender_name }, void 0, false, {
                  fileName: "/app/src/pages/Chat.jsx?raw=",
                  lineNumber: 1279,
                  columnNumber: 23
                }, this),
                /* @__PURE__ */ jsxDEV("span", { className: "text-xs text-gray-500", children: new Date(msg.created_date).toLocaleDateString() }, void 0, false, {
                  fileName: "/app/src/pages/Chat.jsx?raw=",
                  lineNumber: 1280,
                  columnNumber: 23
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Chat.jsx?raw=",
                lineNumber: 1278,
                columnNumber: 21
              }, this),
              /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-800", children: msg.content }, void 0, false, {
                fileName: "/app/src/pages/Chat.jsx?raw=",
                lineNumber: 1282,
                columnNumber: 21
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Chat.jsx?raw=",
              lineNumber: 1277,
              columnNumber: 19
            }, this)
          ] }, `pinned-${msg.id}`, true, {
            fileName: "/app/src/pages/Chat.jsx?raw=",
            lineNumber: 1273,
            columnNumber: 13
          }, this)
        )
      ] }, void 0, true, {
        fileName: "/app/src/pages/Chat.jsx?raw=",
        lineNumber: 1268,
        columnNumber: 11
      }, this),
      isLoading ? /* @__PURE__ */ jsxDEV("div", { className: "flex justify-center items-center h-full", children: /* @__PURE__ */ jsxDEV("div", { className: "animate-pulse text-gray-400", children: "Loading messages..." }, void 0, false, {
        fileName: "/app/src/pages/Chat.jsx?raw=",
        lineNumber: 1291,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Chat.jsx?raw=",
        lineNumber: 1290,
        columnNumber: 11
      }, this) : reversedMessages.length === 0 ? /* @__PURE__ */ jsxDEV(Card, { className: "p-12 text-center bg-white/80 backdrop-blur-sm border-purple-100 shadow-lg", children: [
        /* @__PURE__ */ jsxDEV(MessageCircle, { className: "w-16 h-16 mx-auto mb-4 text-purple-300" }, void 0, false, {
          fileName: "/app/src/pages/Chat.jsx?raw=",
          lineNumber: 1295,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("h3", { className: "text-xl font-semibold text-gray-900 mb-2", children: "No messages yet" }, void 0, false, {
          fileName: "/app/src/pages/Chat.jsx?raw=",
          lineNumber: 1296,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "Be the first to start the conversation!" }, void 0, false, {
          fileName: "/app/src/pages/Chat.jsx?raw=",
          lineNumber: 1297,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Chat.jsx?raw=",
        lineNumber: 1294,
        columnNumber: 11
      }, this) : reversedMessages.map(
        (message) => /* @__PURE__ */ jsxDEV("div", { className: "flex items-start gap-2", children: [
          deleteMode && (user?.role === "admin" || user?.is_moderator) && /* @__PURE__ */ jsxDEV(
            "input",
            {
              type: "checkbox",
              checked: selectedMessages.includes(message.id),
              onChange: () => toggleMessageSelection(message.id),
              className: "mt-2 w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Chat.jsx?raw=",
              lineNumber: 1303,
              columnNumber: 13
            },
            this
          ),
          /* @__PURE__ */ jsxDEV("div", { className: "flex-1", children: [
            message.is_hidden && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-purple-100 text-purple-700 mb-1 text-xs", children: [
              /* @__PURE__ */ jsxDEV(EyeOff, { className: "w-3 h-3 mr-1" }, void 0, false, {
                fileName: "/app/src/pages/Chat.jsx?raw=",
                lineNumber: 1313,
                columnNumber: 21
              }, this),
              "Hidden (Watched Word)"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Chat.jsx?raw=",
              lineNumber: 1312,
              columnNumber: 15
            }, this),
            /* @__PURE__ */ jsxDEV(
              MessageBubble,
              {
                message,
                isOwnMessage: user?.email === message.created_by,
                user,
                senderProfile: usersMap[message.created_by],
                badgesMap
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/Chat.jsx?raw=",
                lineNumber: 1317,
                columnNumber: 17
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/src/pages/Chat.jsx?raw=",
            lineNumber: 1310,
            columnNumber: 15
          }, this)
        ] }, message.id, true, {
          fileName: "/app/src/pages/Chat.jsx?raw=",
          lineNumber: 1301,
          columnNumber: 11
        }, this)
      ),
      /* @__PURE__ */ jsxDEV("div", { ref: messagesEndRef }, void 0, false, {
        fileName: "/app/src/pages/Chat.jsx?raw=",
        lineNumber: 1328,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Chat.jsx?raw=",
      lineNumber: 1256,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Chat.jsx?raw=",
      lineNumber: 1255,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(
      MessageInput,
      {
        onSend: handleSendMessage,
        disabled: !user,
        users,
        inspectActive
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Chat.jsx?raw=",
        lineNumber: 1332,
        columnNumber: 7
      },
      this
    ),
    /* @__PURE__ */ jsxDEV(
      ReportMessageDialog,
      {
        open: reportDialogOpen,
        onOpenChange: setReportDialogOpen,
        messages: reversedMessages,
        user
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Chat.jsx?raw=",
        lineNumber: 1339,
        columnNumber: 7
      },
      this
    )
  ] }, void 0, true, {
    fileName: "/app/src/pages/Chat.jsx?raw=",
    lineNumber: 1146,
    columnNumber: 5
  }, this);
}