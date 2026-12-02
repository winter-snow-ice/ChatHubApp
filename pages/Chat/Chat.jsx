import React, { useState, useEffect, useRef, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MessageCircle, Users as UsersIcon, Bot, UserCog, Pin, EyeOff, Archive, X } from "lucide-react";
import { useDevInspector, InspectButton } from "../components/devtester/DevInspector";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import MessageBubble, { isStaffCommandMessage } from "../components/chat/MessageBubble";
import MessageInput from "../components/chat/MessageInput";
import QuoteOfTheDay from "../components/chat/QuoteOfTheDay";
import PremiumExpiredBanner from "../components/premium/PremiumExpiredBanner";
import ReportMessageDialog from "../components/chat/ReportMessageDialog";
import RoleCommandMenu from "../components/admin/RoleCommandMenu";
import ChatPollCard from "../components/chat/ChatPollCard";
import { evaluateAutomationRules } from "@/lib/automationRules";
import { hasStaffPermission } from "@/lib/staffPermissions";
import { fetchStaffUsers, lookupStaffUser, staffUpdateUser } from "@/lib/staffUserOps";
import { findUserByName } from "@/lib/findUser";
import { invokeLLM } from "@/lib/integrationCredits";

const moderationInvoke = (params) =>
  invokeLLM(params, { feature: "Chat moderation", detail: "Message safety check" });
import {
  getSafetySettings,
  isAccountLocked,
  checkNewAccountRestriction,
  checkNewAccountLinkRestriction,
  checkBlockedLinks,
  recordBlockedAttempt,
} from "@/lib/safetyChecks";

export default function Chat() {
  const [user, setUser] = useState(null);
  const [usersMap, setUsersMap] = useState({});
  const [badgesMap, setBadgesMap] = useState({});
  const [impersonateId, setImpersonateId] = useState("me");
  const [customName, setCustomName] = useState("");
  const [customAvatar, setCustomAvatar] = useState("");
  const [deleteMode, setDeleteMode] = useState(false);
  const [archiveMode, setArchiveMode] = useState(false);
  const [dismissedPersonalMsgs, setDismissedPersonalMsgs] = useState([]);
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [botCreationStep, setBotCreationStep] = useState(null);
  const [botUsername, setBotUsername] = useState("");
  const [botAvatar, setBotAvatar] = useState("");
  const [activeBot, setActiveBot] = useState(null);
  const [showHiddenMessages, setShowHiddenMessages] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  const fetchUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  useEffect(() => {
    fetchUser();
  }, []);

  // Heartbeat: update last_active and status every minute
  useEffect(() => {
    if (!user) return;
    const updateHeartbeat = async () => {
      try {
        await base44.entities.User.update(user.id, {
          last_active: new Date().toISOString(),
          status: 'online',
        });
      } catch (e) {}
    };
    updateHeartbeat();
    const interval = setInterval(updateHeartbeat, 60000);
    const handleUnload = () => {
      base44.entities.User.update(user.id, { status: 'offline' }).catch(() => {});
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [user?.id]);

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: () => base44.entities.Message.list('-created_date', 100),
    refetchInterval: 3000,
    initialData: [],
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const me = await base44.auth.me().catch(() => null);
      const isStaffMember = me && (me.is_moderator || me.is_community_helper || me.is_support_staff || (me.staff_permissions || []).includes('staff_commands'));
      if (me && me.role !== 'admin' && isStaffMember) return fetchStaffUsers();
      return base44.entities.User.list();
    },
    initialData: [],
  });

  // Commands resolve a member by username, chat identity, display name or email — and if
  // the local list is stale, they ask the server before saying a member doesn't exist.
  const resolveTargetUser = async (name) => {
    const local = findUserByName(users, name);
    if (local) return local;
    try {
      const remote = await lookupStaffUser(name);
      if (remote) {
        queryClient.invalidateQueries({ queryKey: ["users"] });
        return remote;
      }
    } catch (e) {}
    return null;
  };

  const { data: badges = [] } = useQuery({
    queryKey: ['badges'],
    queryFn: () => base44.entities.Badge.list(),
    initialData: [],
  });

  const { data: purchases = [] } = useQuery({
    queryKey: ['purchases'],
    queryFn: () => base44.entities.UserPurchase.list(),
    initialData: [],
  });

  // Build purchasesMap: { userId -> [purchases] }
  const purchasesMap = useMemo(() => {
    const map = {};
    purchases.forEach(p => {
      if (!map[p.user_id]) map[p.user_id] = [];
      map[p.user_id].push(p);
    });
    return map;
  }, [purchases]);

  const usersById = useMemo(() => {
    const map = {};
    users.forEach(u => { map[u.id] = u; });
    return map;
  }, [users]);

  const { data: bots = [] } = useQuery({
    queryKey: ['bots'],
    queryFn: () => base44.entities.Bot.list(),
    initialData: [],
  });

  useEffect(() => {
    const map = {};
    users.forEach(u => {
      map[u.email] = u;
    });
    setUsersMap(map);
  }, [users]);

  useEffect(() => {
    const map = {};
    badges.forEach(b => {
      map[b.id] = b;
    });
    setBadgesMap(map);
  }, [badges]);

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData) => {
      // Gamification: Add XP and auto-reputation (2x for premium)
      if (user && impersonateId === 'me') {
        const currentXP = user.xp || 0;
        const xpGain = user.is_premium ? 20 : 10;
        const currentRep = user.reputation || 0;
        // Auto-rep: +1 every 10 messages (tracked via xp milestones)
        const newXP = currentXP + xpGain;
        const oldMilestone = Math.floor(currentXP / 100);
        const newMilestone = Math.floor(newXP / 100);
        const repGain = (newMilestone - oldMilestone) > 0 ? (newMilestone - oldMilestone) : 0;
        await base44.entities.User.update(user.id, { 
          xp: newXP,
          last_active: new Date().toISOString(),
          reputation: currentRep + repGain,
        });
        if (repGain > 0) {
          await base44.entities.ReputationEvent.create({
            user_id: user.id,
            user_name: user.username || user.full_name,
            points: repGain,
            reason: "Active participation in chat",
            type: "helpful_comment",
            given_by_id: "system",
            given_by_name: "System",
          }).catch(() => {});
        }
      }
      return base44.entities.Message.create(messageData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      scrollToBottom();
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (content) => {
    if (!user) return;

    // Multi-command support: run multiple slash commands sent in one message (one per line).
    // Non-command lines are appended to the preceding command's argument so multi-line
    // command text (e.g. /announce) still works. Each command is processed in order.
    const cmdSegments = [];
    let seg = null;
    for (const rawLine of content.split('\n')) {
      if (rawLine.trim().startsWith('/')) {
        if (seg) cmdSegments.push(seg);
        seg = rawLine.trim();
      } else if (seg) {
        seg += '\n' + rawLine;
      }
    }
    if (seg) cmdSegments.push(seg);
    if (cmdSegments.length > 1) {
      for (const cmd of cmdSegments) {
        await handleSendMessage(cmd);
      }
      return;
    }

    if (user.is_muted) {
      alert("You are currently muted and cannot send messages.");
      return;
    }

    if (user.is_banned) {
      window.location.href = "/Forms?slug=ban-appeal";
      return;
    }

    // Check kick block (temporary chat block)
    if (user.kick_blocked_until) {
      const blockedUntil = new Date(user.kick_blocked_until);
      if (blockedUntil > new Date()) {
        const remaining = Math.ceil((blockedUntil - new Date()) / 1000);
        alert(`You were kicked and cannot send messages for another ${remaining} seconds.`);
        return;
      }
    }

    // Spam-limited accounts cannot post (auto-detected disposable email)
    if (user.is_spam_limited && user.role !== 'admin') {
      alert("⚠️ Your account is limited. Your email was detected as a disposable/spam address. Please contact support to verify your account.");
      return;
    }

    // Account lockout check (security)
    if (isAccountLocked(user)) {
      const mins = Math.ceil((new Date(user.locked_until) - Date.now()) / 60000);
      alert(`🔒 Your account is temporarily locked. ${mins} minute(s) remaining. Reason: ${user.lockout_reason || "Security lockout"}`);
      return;
    }

    // New-account safety restrictions (verified email, account age)
    const safetySettings = await getSafetySettings();
    const newAcct = checkNewAccountRestriction(user, safetySettings);
    if (newAcct.blocked) { alert(newAcct.reason); return; }

    // New-account link posting restriction
    const newLink = checkNewAccountLinkRestriction(user, content, safetySettings);
    if (newLink.blocked) { alert(newLink.reason); return; }

    // Chat freeze enforcement (non-staff cannot send)
    const isStaffMember = user.role === 'admin' || user.is_moderator;
    if (!isStaffMember) {
      const frozenRecord = await base44.entities.PageContent.filter({ page_key: "chat_frozen" }).catch(() => []);
      if (frozenRecord?.[0]?.content === "1") {
        alert("❄️ Chat is currently frozen. Only staff can send messages.");
        return;
      }
    }

    // Slowmode enforcement
    if (user.last_message_at && !user.role !== 'admin' && !user.is_moderator) {
      const slowmodeRecord = await base44.entities.PageContent.filter({ page_key: "slowmode_seconds" }).catch(() => []);
      const slowSeconds = parseInt(slowmodeRecord?.[0]?.content || "0");
      if (slowSeconds > 0) {
        const lastMsg = new Date(user.last_message_at);
        const elapsed = (Date.now() - lastMsg.getTime()) / 1000;
        if (elapsed < slowSeconds) {
          const wait = Math.ceil(slowSeconds - elapsed);
          alert(`Slowmode is active. Please wait ${wait} more second${wait !== 1 ? 's' : ''}.`);
          return;
        }
      }
    }

    // /hidemessage command - toggle hidden messages view
    if (isStaffMember && content.trim() === '/hidemessage') {
      setShowHiddenMessages(!showHiddenMessages);
      alert(showHiddenMessages ? "Hidden messages view disabled" : "Now showing hidden messages");
      return;
    }

    // Check for banned words
    try {
      const bannedWords = await base44.entities.BannedWord.list();
      const hasBannedWord = bannedWords.some(bw => 
        content.toLowerCase().includes(bw.word.toLowerCase())
      );
      if (hasBannedWord) {
        alert("Message can't be sent - contains banned word");
        const update = await recordBlockedAttempt(user, safetySettings);
        if (update?.locked_until) setUser((prev) => prev ? { ...prev, ...update } : prev);
        return;
      }
    } catch (error) {
      console.error("Error checking banned words:", error);
    }

    // Blocked link filtering (staff-managed domain blocklist)
    try {
      const blockedDomains = await base44.entities.BlockedDomain.list();
      const linkCheck = checkBlockedLinks(content, blockedDomains);
      if (linkCheck.blocked.length > 0) {
        alert(`🚫 This message contains a blocked link: ${linkCheck.blocked[0].domain}`);
        const update = await recordBlockedAttempt(user, safetySettings);
        if (update?.locked_until) setUser((prev) => prev ? { ...prev, ...update } : prev);
        return;
      }
    } catch (error) {
      console.error("Error checking blocked links:", error);
    }

    // Check for watched words
    let isWatched = false;
    try {
      const watchedWords = await base44.entities.WatchedWord.list();
      isWatched = watchedWords.some(ww => 
        content.toLowerCase().includes(ww.word.toLowerCase())
      );
    } catch (error) {
      console.error("Error checking watched words:", error);
    }

    // Check for admin commands
    const isAdmin = user.role === 'admin';
    const isStaff = user.role === 'admin' || user.is_moderator || hasStaffPermission(user, 'staff_commands');
    const isStaffOrHelper = user.role === 'admin' || user.is_moderator || user.is_community_helper;

    // /report command - open report dialog (optionally with username)
    if (content.trim() === '/report' || content.trim().startsWith('/report ')) {
      // Report rate-limiting
      if (safetySettings.report_cooldown_seconds > 0 && user.last_report_at) {
        const elapsed = (Date.now() - new Date(user.last_report_at).getTime()) / 1000;
        if (elapsed < safetySettings.report_cooldown_seconds) {
          alert(`Please wait ${Math.ceil(safetySettings.report_cooldown_seconds - elapsed)}s before submitting another report.`);
          return;
        }
      }
      const parts = content.trim().split(' ');
      if (parts.length > 1) {
        const reportedUsername = parts.slice(1).join(' ').toLowerCase();
        const targetUser = await resolveTargetUser(reportedUsername);
        if (targetUser) {
          // Create a report directly
          try {
            await base44.entities.Report.create({
              target_id: targetUser.id,
              type: "user",
              reason: "other",
              custom_reason: "Reported via /report command in chat",
              reported_user_id: targetUser.id,
              reported_user_name: targetUser.username || targetUser.full_name,
              reporter_user_name: user.username || user.full_name,
              status: "pending",
            });
            // Notify all staff so the report enters the moderation queue
            const allUsers = await base44.entities.User.list();
            const staffUsers = allUsers.filter(u => u.role === 'admin' || u.is_moderator);
            for (const staff of staffUsers) {
              await base44.entities.Notification.create({
                user_id: staff.id,
                type: 'report',
                title: '🚩 New User Report',
                message: `${user.username || user.full_name} reported ${targetUser.username || targetUser.full_name} via /report. Review in Admin Dashboard → User Reports.`,
              }).catch(() => {});
            }
            await sendMessageMutation.mutateAsync({
              content: `🚩 Report submitted against ${targetUser.username || targetUser.full_name}. Staff have been notified and will review it in the Admin Dashboard.`,
              sender_name: "System",
              sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
            });
            // Evaluate automation rules (e.g. "3 spam reports → notify moderators")
            evaluateAutomationRules("spam_reports_threshold", {
              reportedUserId: targetUser.id,
              reportedUserName: targetUser.username || targetUser.full_name,
            }).catch(() => {});
            // Record report timestamp for rate-limiting
            await base44.entities.User.update(user.id, { last_report_at: new Date().toISOString() }).catch(() => {});
          } catch (e) {
            alert("Failed to submit report: " + (e.message || "Unknown error"));
          }
          return;
        } else {
          alert(`User "${reportedUsername}" not found. Opening report dialog...`);
        }
      }
      setReportDialogOpen(true);
      return;
    }

    // /warn command
    if (isStaff && content.startsWith('/warn ')) {
      const parts = content.substring(6).trim().split(' ');
      if (parts.length < 2) {
        await sendMessageMutation.mutateAsync({
          content: "⚠️ Usage: /warn [username] [reason]",
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
        });
        return;
      }
      const [username, ...reasonParts] = parts;
      const reason = reasonParts.join(' ');
      
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) {
        await sendMessageMutation.mutateAsync({
          content: `⚠️ User "${username}" not found`,
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
        });
        return;
      }

      await base44.entities.Warning.create({
        user_id: targetUser.id,
        user_name: targetUser.username || targetUser.full_name,
        warned_by: user.username || user.full_name,
        reason,
        severity: 'medium'
      });

      await base44.entities.Notification.create({
        user_id: targetUser.id,
        type: 'mod_action',
        title: '⚠️ Warning Issued',
        message: `You have been warned by ${user.username || user.full_name}. Reason: ${reason}`
      });

      await sendMessageMutation.mutateAsync({
        content: `⚠️ Warning issued to ${targetUser.username || targetUser.full_name}: ${reason}`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
      });
      return;
    }

    // /botcreate command - start bot creation
    if (isAdmin && content.trim() === '/botcreate') {
      setBotCreationStep('username');
      await sendMessageMutation.mutateAsync({
        content: "🤖 Bot creation started. Please send the bot's username.",
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
      });
      return;
    }

    // Bot creation steps
    if (isAdmin && botCreationStep === 'username') {
      setBotUsername(content);
      setBotCreationStep('avatar');
      await sendMessageMutation.mutateAsync({
        content: `✅ Bot username set to "${content}". Now send the profile picture URL.`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
      });
      return;
    }

    if (isAdmin && botCreationStep === 'avatar') {
      setBotAvatar(content);
      await base44.entities.Bot.create({
        username: botUsername,
        profile_picture_url: content,
        creator_email: user.email
      });
      await sendMessageMutation.mutateAsync({
        content: `✅ Bot "${botUsername}" created successfully! Use /botsend to send messages as this bot.`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
      });
      setBotCreationStep(null);
      setBotUsername("");
      setBotAvatar("");
      queryClient.invalidateQueries({ queryKey: ['bots'] });
      return;
    }

    // /botsend command
    if (isAdmin && content.startsWith('/botsend ')) {
      const botMessage = content.substring(9).trim();
      if (!activeBot) {
        await sendMessageMutation.mutateAsync({
          content: "⚠️ No bot selected. Use the bot dropdown to select a bot first.",
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
        });
        return;
      }
      const bot = bots.find(b => b.id === activeBot);
      if (!bot) {
        await sendMessageMutation.mutateAsync({
          content: "⚠️ Bot not found",
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
        });
        return;
      }
      await sendMessageMutation.mutateAsync({
        content: botMessage,
        sender_name: bot.username,
        sender_avatar: bot.profile_picture_url,
      });
      return;
    }

    // /botdelete command
    if (isAdmin && content.startsWith('/botdelete ')) {
      const botName = content.substring(11).trim();
      const bot = bots.find(b => b.username === botName);
      if (!bot) {
        await sendMessageMutation.mutateAsync({
          content: `⚠️ Bot "${botName}" not found`,
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
        });
        return;
      }
      await base44.entities.Bot.delete(bot.id);
      queryClient.invalidateQueries({ queryKey: ['bots'] });
      await sendMessageMutation.mutateAsync({
        content: `✅ Bot "${botName}" deleted successfully`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
      });
      return;
    }

    // /aprem command - give premium without credit card
    if (isAdmin && content.startsWith('/aprem ')) {
      const parts = content.substring(7).trim().split(' ');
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

      const targetUser = await resolveTargetUser(username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }

      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + months);
      
      await staffUpdateUser(user, targetUser.id, {
        is_premium: true,
        premium_expires_at: expiresAt.toISOString()
      });

      await base44.entities.Notification.create({
        user_id: targetUser.id,
        type: 'system',
        title: '🎁 Premium Granted!',
        message: `You've been granted ${months} ${months === 1 ? 'month' : 'months'} of Premium by an admin!`,
      });

      alert(`Granted ${months} months of premium to ${username}`);
      return;
    }

    // /delete command - toggle delete mode
    if (isStaff && content.trim() === '/delete') {
      setDeleteMode(!deleteMode);
      setSelectedMessages([]);
      return;
    }

    // /kick command - temporarily kick user (block chat for X seconds)
    if (isStaff && content.startsWith('/kick ')) {
      const parts = content.substring(6).trim().split(' ');
      const username = parts[0];
      const seconds = parseInt(parts[1]) || 300; // default 5 minutes
      const targetUser = await resolveTargetUser(username);
      
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }

      const blockedUntil = new Date(Date.now() + seconds * 1000).toISOString();
      await staffUpdateUser(user, targetUser.id, { kick_blocked_until: blockedUntil });

      await base44.entities.Notification.create({
        user_id: targetUser.id,
        type: 'mod_action',
        title: '⚠️ Kicked from Chat',
        message: `You have been kicked by ${user.username || user.full_name}. You cannot send messages for ${seconds} seconds.`
      });

      await sendMessageMutation.mutateAsync({
        content: `👢 ${targetUser.username || targetUser.full_name} has been kicked (chat blocked for ${seconds}s).`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
      });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /slowmode command - enable message rate limiting (persisted)
    if (isStaff && content.startsWith('/slowmode ')) {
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
        content: seconds > 0 
          ? `🐌 Slowmode enabled: Users can send messages every ${seconds} seconds` 
          : `✅ Slowmode disabled`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
      });
      return;
    }

    // /clearuser command - delete all messages from a specific user
    if (isStaff && content.startsWith('/clearuser ')) {
      const username = content.substring(11).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      if (!confirm(`Delete ALL messages from ${username}?`)) return;
      const allMsgs = await base44.entities.Message.list();
      const userMsgs = allMsgs.filter(m => m.created_by === targetUser.email || m.sender_name === (targetUser.username || targetUser.full_name));
      for (const msg of userMsgs) await base44.entities.Message.delete(msg.id);
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      await sendMessageMutation.mutateAsync({
        content: `🗑️ All messages from ${targetUser.username || targetUser.full_name} have been cleared.`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
      });
      return;
    }

    // /level command - check user level and XP
    if (content.startsWith('/level ')) {
      const chatIdentity = content.substring(7).trim();
      if (!chatIdentity) {
        alert("Usage: /level @username");
        return;
      }

      const targetUser = await resolveTargetUser(chatIdentity);

      if (!targetUser) {
        alert(`User "${chatIdentity}" not found`);
        return;
      }

      const currentXP = targetUser.xp || 0;
      const currentLevel = Math.floor(Math.sqrt(currentXP / 10));
      const nextLevel = currentLevel + 1;
      const xpForNextLevel = nextLevel * nextLevel * 10;
      const xpNeeded = xpForNextLevel - currentXP;
      const progress = ((currentXP - (currentLevel * currentLevel * 10)) / ((nextLevel * nextLevel * 10) - (currentLevel * currentLevel * 10)) * 100).toFixed(1);

      await sendMessageMutation.mutateAsync({
        content: `📊 **${targetUser.chat_identity || targetUser.username}**\n\n🏆 Level: ${currentLevel}\n✨ XP: ${currentXP}\n🎯 Next Level: ${xpNeeded} XP needed (${progress}% complete)`,
        sender_name: "ChatHub System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
      });
      return;
    }

    // /rep command - give reputation points
    if (isAdmin && content.startsWith('/rep ')) {
      const parts = content.substring(5).trim().split(' ');
      if (parts.length < 3) {
        await sendMessageMutation.mutateAsync({ content: "⚠️ Usage: /rep [username] [points] [reason]", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
        return;
      }
      const [username, pointsStr, ...reasonParts] = parts;
      const points = parseInt(pointsStr);
      const reason = reasonParts.join(' ');
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      const newRep = (targetUser.reputation || 0) + points;
      await staffUpdateUser(user, targetUser.id, { reputation: newRep });
      await base44.entities.ReputationEvent.create({ user_id: targetUser.id, user_name: targetUser.username || targetUser.full_name, points, reason, type: 'admin_grant', given_by_id: user.id, given_by_name: user.username || user.full_name });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: `⭐ ${points > 0 ? '+' : ''}${points} Reputation!`, message: `You received reputation from ${user.username || user.full_name}. Reason: ${reason}` });
      await sendMessageMutation.mutateAsync({ content: `⭐ ${points > 0 ? '+' : ''}${points} reputation given to ${targetUser.username || targetUser.full_name}! (${reason}) — New total: ${newRep}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /apts command - give points
    if (isAdmin && content.startsWith('/apts ')) {
      const parts = content.substring(6).trim().split(' ');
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

      const targetUser = await resolveTargetUser(username);
      if (!targetUser) {
        alert(`User "${username}" not found`);
        return;
      }

      const currentPoints = targetUser.points || 0;
      const newPoints = currentPoints + points;
      const newXP = newPoints * 10;
      
      await staffUpdateUser(user, targetUser.id, {
        points: newPoints,
        xp: newXP
      });

      await base44.entities.Notification.create({
        user_id: targetUser.id,
        type: 'system',
        title: '⭐ Points Awarded!',
        message: `You've been awarded ${points} points by an admin! (Level ${Math.floor(Math.sqrt(newXP / 10))})`,
      });

      alert(`Granted ${points} points to ${username} (new level: ${Math.floor(Math.sqrt(newXP / 10))})`);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }
    
    if (isStaff && content.startsWith('/pin ')) {
      const messageToPin = content.substring(5).trim();
      if (!messageToPin) {
        alert("Please provide a message to pin. Usage: /pin [message]");
        return;
      }

      // Unpin all existing pinned messages first
      const pinnedMsgs = messages.filter(m => m.is_pinned);
      for (const msg of pinnedMsgs) {
        await base44.entities.Message.update(msg.id, { is_pinned: false });
      }

      // Create and pin new message
      await sendMessageMutation.mutateAsync({
        content: messageToPin,
        sender_name: user.username || user.full_name,
        sender_avatar: user.profile_picture_url,
        is_pinned: true,
      });
      return;
    }

    if (isStaff && content.trim() === '/unpin') {
      // Unpin all pinned messages
      const pinnedMsgs = messages.filter(m => m.is_pinned);
      for (const msg of pinnedMsgs) {
        await base44.entities.Message.update(msg.id, { is_pinned: false });
      }
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      return;
    }

    // /mute command - mute a user
    if (isStaff && content.startsWith('/mute ')) {
      const parts = content.substring(6).trim().split(' ');
      const username = parts[0];
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_muted: true });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'mod_action', title: '🔇 You have been muted', message: `You were muted by ${user.username || user.full_name}. You cannot send messages.` });
      await sendMessageMutation.mutateAsync({ content: `🔇 ${targetUser.username || targetUser.full_name} has been muted.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /unmute command - unmute a user
    if (isStaff && content.startsWith('/unmute ')) {
      const username = content.substring(8).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_muted: false });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: '🔊 Mute Lifted', message: `Your mute has been lifted by ${user.username || user.full_name}. You can send messages again.` });
      await sendMessageMutation.mutateAsync({ content: `🔊 ${targetUser.username || targetUser.full_name} has been unmuted.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /pause command - pause a user account (mods + helpers)
    if (isStaffOrHelper && content.startsWith('/pause ')) {
      const reason = content.substring(7).trim();
      if (!reason) { alert("Usage: /pause [username] [reason]"); return; }
      const parts = reason.split(' ');
      const username = parts[0];
      const pauseReason = parts.slice(1).join(' ') || 'No reason given';
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      if (targetUser.role === 'admin') { alert("Cannot pause an admin."); return; }
      await staffUpdateUser(user, targetUser.id, { is_paused: true, pause_reason: pauseReason });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'mod_action', title: '⏸️ Account Paused', message: `Your account has been paused by ${user.username || user.full_name}. Reason: ${pauseReason}. You can still access Support.` });
      await base44.entities.ActionLog.create({ action: 'pause_user', actor_name: user.username || user.full_name, actor_email: user.email, target: `User: ${targetUser.username || targetUser.email}`, details: pauseReason }).catch(() => {});
      await sendMessageMutation.mutateAsync({ content: `⏸️ ${targetUser.username || targetUser.full_name} has been paused. Reason: ${pauseReason}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /unpause command - unpause a user account (mods + helpers)
    if (isStaffOrHelper && content.startsWith('/unpause ')) {
      const username = content.substring(9).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_paused: false, pause_reason: null, pause_allowed_pages: [] });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: '▶️ Account Unpaused', message: `Your account has been unpaused by ${user.username || user.full_name}. Full access restored.` });
      await base44.entities.ActionLog.create({ action: 'unpause_user', actor_name: user.username || user.full_name, actor_email: user.email, target: `User: ${targetUser.username || targetUser.email}`, details: '' }).catch(() => {});
      await sendMessageMutation.mutateAsync({ content: `▶️ ${targetUser.username || targetUser.full_name} has been unpaused.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /ban command - ban a user
    if (isAdmin && content.startsWith('/ban ')) {
      const parts = content.substring(5).trim().split(' ');
      const username = parts[0];
      const reason = parts.slice(1).join(' ') || 'No reason given';
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_banned: true });
      await base44.entities.Consequence.create({ user_id: targetUser.id, user_name: targetUser.username || targetUser.full_name, type: 'ban', reason, issued_by_id: user.id, issued_by_name: user.username || user.full_name, is_active: true });
      await sendMessageMutation.mutateAsync({ content: `🔨 ${targetUser.username || targetUser.full_name} has been banned. Reason: ${reason}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /unban command - unban a user
    if (isAdmin && content.startsWith('/unban ')) {
      const username = content.substring(7).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_banned: false });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: '✅ Ban Lifted', message: `Your ban has been lifted by ${user.username || user.full_name}.` });
      await sendMessageMutation.mutateAsync({ content: `✅ ${targetUser.username || targetUser.full_name} has been unbanned.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /shadowban command - silently shadow ban a user (their messages only show to themselves)
    if (isAdmin && content.startsWith('/shadowban ')) {
      const username = content.substring(11).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      if (targetUser.role === 'admin') { alert("Cannot shadow ban an admin."); return; }
      await staffUpdateUser(user, targetUser.id, { is_shadow_banned: true });
      await base44.entities.ActionLog.create({ action: 'shadowban_user', actor_name: user.username || user.full_name, actor_email: user.email, target: `User: ${targetUser.username || targetUser.email}`, details: 'Shadow banned via /shadowban', severity: 'warning' }).catch(() => {});
      alert(`👻 ${targetUser.username || targetUser.full_name} has been shadow banned. Their messages will only be visible to themselves.`);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /unshadowban command - lift a shadow ban
    if (isAdmin && content.startsWith('/unshadowban ')) {
      const username = content.substring(13).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_shadow_banned: false });
      await base44.entities.ActionLog.create({ action: 'unshadowban_user', actor_name: user.username || user.full_name, actor_email: user.email, target: `User: ${targetUser.username || targetUser.email}`, details: '', severity: 'info' }).catch(() => {});
      alert(`✅ ${targetUser.username || targetUser.full_name} is no longer shadow banned.`);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /mod command - grant moderator role
    if (isAdmin && content.startsWith('/mod ')) {
      const username = content.substring(5).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_moderator: true });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: '🛡️ Moderator Role', message: `You have been promoted to Moderator by ${user.username || user.full_name}!` });
      await sendMessageMutation.mutateAsync({ content: `🛡️ ${targetUser.username || targetUser.full_name} has been promoted to Moderator!`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /unmod command - remove moderator role
    if (isAdmin && content.startsWith('/unmod ')) {
      const username = content.substring(7).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_moderator: false });
      await sendMessageMutation.mutateAsync({ content: `🛡️ ${targetUser.username || targetUser.full_name}'s Moderator role has been removed.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /announce command - send a highlighted announcement to chat
    if (isAdmin && content.startsWith('/announce ')) {
      const announcement = content.substring(10).trim();
      await sendMessageMutation.mutateAsync({ content: `📢 ANNOUNCEMENT: ${announcement}`, sender_name: "ChatHub Admin", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Admin", real_sender_id: user.id });
      return;
    }

    // ctrl+2.3 — secret admin-only toggle for the sidebar nav reorder mode.
    // The chat verifies the sender's role first; only admins proceed.
    if (content.trim().toLowerCase() === 'ctrl+2.3') {
      await sendMessageMutation.mutateAsync({
        content: "🔒 Verifying roles...",
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
        visible_only_to: user.id,
      });
      if (user.role === 'admin') {
        await sendMessageMutation.mutateAsync({
          content: "✅ Admin role verified. Toggling sidebar reorder mode — press the toggle again (or type ctrl+2.3 once more) to save and exit.",
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
          visible_only_to: user.id,
        });
        window.dispatchEvent(new CustomEvent('chathub-toggle-nav-reorder'));
      } else {
        await sendMessageMutation.mutateAsync({
          content: "❌ Access denied. Admin role required to use this command.",
          sender_name: "System",
          sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System",
          visible_only_to: user.id,
        });
      }
      return;
    }

    // /clearall command - delete all chat messages
    if (isAdmin && content.trim() === '/clearall') {
      if (!confirm('Are you sure you want to delete ALL chat messages? This cannot be undone.')) return;
      const allMsgs = await base44.entities.Message.list();
      for (const msg of allMsgs) await base44.entities.Message.delete(msg.id);
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      return;
    }

    // /clear command - hide all non-pinned messages and post a recoverable clear marker
    if (isStaff && content.trim() === '/clear') {
      if (!confirm('Clear all non-pinned messages? They will be hidden and can be recovered or permanently deleted from the clear marker.')) return;
      const allMsgs = await base44.entities.Message.list();
      const toHide = allMsgs.filter(m => !m.is_pinned && !m.is_hidden && !m.is_clear_marker);
      if (toHide.length === 0) { alert('No messages to clear.'); return; }
      const batchId = 'clear_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
      await base44.entities.Message.bulkUpdate(toHide.map(m => ({ id: m.id, is_hidden: true, clear_batch_id: batchId })));
      await sendMessageMutation.mutateAsync({
        content: `🧹 Chat cleared by ${user.username || user.full_name} — ${toHide.length} message(s) hidden. Pinned messages remain.`,
        sender_name: 'System',
        sender_avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=System',
        is_clear_marker: true,
        clear_batch_id: batchId,
      });
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      return;
    }

    // /archive command - toggle archive selection mode (pick messages to move to the archive)
    if (isStaff && content.trim() === '/archive') {
      setArchiveMode(!archiveMode);
      setSelectedMessages([]);
      return;
    }

    // /stats command - show chat stats
    if (isStaff && content.trim() === '/stats') {
      const totalMsgs = messages.length;
      const hiddenMsgs = messages.filter(m => m.is_hidden).length;
      const pinnedMsgs = messages.filter(m => m.is_pinned).length;
      await sendMessageMutation.mutateAsync({ content: `📊 Chat Stats:\n💬 Total messages: ${totalMsgs}\n🙈 Hidden: ${hiddenMsgs}\n📌 Pinned: ${pinnedMsgs}\n👥 Members: ${users.length}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }

    // /help [command] — specific help for a command
    if (content.startsWith('/help')) {
      const cmdQuery = content.substring(5).trim().replace(/^\//, '');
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
        clear: "📋 /clear — Hide all non-pinned messages and post a recoverable clear marker.",
        archive: "📋 /archive — Toggle selection mode to pick messages and move them to the archive (viewable in the Admin Room).",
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
        poll: "📋 /poll [Question] | [Option 1] | [Option 2] | ... — Create a live feedback poll in chat. Separate question and options with |.",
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
        userinfo: "📋 /userinfo [username] — Show detailed info about a user.",
        note: "📋 /note [username] [text] — Set internal staff notes on a user.",
        watch: "📋 /watch [username] — Monitor a user (messages auto-hidden & flagged).",
        unwatch: "📋 /unwatch [username] — Stop monitoring a user.",
        title: "📋 /title [username] [title] — Set a custom staff title on a user.",
        remind: "📋 /remind [username] [message] — Send a reminder notification to a user.",
        lock: "📋 /lock [username] [minutes] [reason] — Temporarily lock a user account (security).",
        unlock: "📋 /unlock [username] — Release an account lock.",
      };
      
      const helpText = cmdQuery && helpMap[cmdQuery]
        ? helpMap[cmdQuery]
        : isAdmin
        ? `📋 Admin Commands (use /help [cmd] for details):\n/activate /announce /aprem /apts /archive /ban /botcreate /botdelete /botsend /clear /clearall /clearuser /deactivate /delete /devtest /freeze /ghost /kick /level /lock /massannounce /mod /mute /nick /note /pin /remind /rep /role /setmod /slowmode /stats /support /timeout /title /unban /unlock /unmod /unmute /unpin /unsupport /unwatch /userinfo /vip /warn /watch\n\nFun: /8ball /flip /roll`
        : isStaff
        ? `📋 Mod Commands:\n/archive /clear /delete /freeze /kick /level /lock /mute /note /pin /remind /slowmode /stats /timeout /title /unlock /unmute /unpin /unwatch /userinfo /warn /watch\n\nFun: /8ball /flip /roll`
        : `📋 User Commands:\n/8ball [question] /flip /level [user] /poll /report /roll\n\nType /help [command] for more info.`;

      await sendMessageMutation.mutateAsync({ content: helpText, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System", visible_only_to: user.id });
      return;
    }

    // /commands command - show available commands
    if (content.trim() === '/commands') {
      const cmds = isAdmin
        ? `📋 Admin Commands:\n/activate /announce /aprem /apts /archive /ban /botcreate /botdelete /botsend /clear /clearall /clearuser /deactivate /delete /devtest /freeze /ghost /kick /level /lock /massannounce /mod /mute /nick /note /pin /remind /rep /role /setmod /slowmode /stats /support /timeout /title /unban /unlock /unmod /unmute /unpin /unsupport /unwatch /userinfo /vip /warn /watch\n\nType /help [command] for detailed usage.`
        : isStaff
        ? `📋 Mod Commands:\n/archive /clear /delete /freeze /kick /level /lock /mute /note /pin /remind /slowmode /stats /timeout /title /unlock /unmute /unpin /unwatch /userinfo /warn /watch\n\nType /help [command] for detailed usage.`
        : `📋 User Commands:\n/8ball [question] — magic 8 ball\n/flip — flip a coin\n/level [user] — check user level\n/poll [Q | opt1 | opt2] — create a feedback poll\n/report — report a message\n/roll [sides] — roll dice`;
      await sendMessageMutation.mutateAsync({ content: cmds, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }

    // /freeze command - freeze chat (only admins/mods can send)
    if (isAdmin && content.startsWith('/freeze')) {
      const parts = content.trim().split(' ');
      const freeze = parts[1] !== 'off';
      const existing = await base44.entities.PageContent.filter({ page_key: "chat_frozen" }).catch(() => []);
      if (existing?.length > 0) {
        await base44.entities.PageContent.update(existing[0].id, { content: freeze ? "1" : "0" });
      } else {
        await base44.entities.PageContent.create({ page_key: "chat_frozen", title: "Chat Frozen", content: "1" });
      }
      await sendMessageMutation.mutateAsync({ content: freeze ? "🧊 Chat has been frozen. Only staff can send messages." : "✅ Chat has been unfrozen.", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }

    // /timeout command - temp mute with auto-expire (minutes)
    if (isStaff && content.startsWith('/timeout ')) {
      const parts = content.substring(9).trim().split(' ');
      const username = parts[0];
      const minutes = parseInt(parts[1]) || 5;
      const reason = parts.slice(2).join(' ') || 'No reason given';
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      const expiresAt = new Date(Date.now() + minutes * 60 * 1000).toISOString();
      await staffUpdateUser(user, targetUser.id, { is_muted: true, mute_expires_at: expiresAt });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'mod_action', title: `⏱️ Timed out for ${minutes}m`, message: `You've been timed out by ${user.username || user.full_name} for ${minutes} minute(s). Reason: ${reason}` });
      await sendMessageMutation.mutateAsync({ content: `⏱️ ${targetUser.username || targetUser.full_name} has been timed out for ${minutes} minute(s). Reason: ${reason}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /nick command - change a user's display name/chat identity
    if (isAdmin && content.startsWith('/nick ')) {
      const parts = content.substring(6).trim().split(' ');
      if (parts.length < 2) { alert("Usage: /nick [username] [new_nick]"); return; }
      const [username, ...nickParts] = parts;
      const newNick = nickParts.join(' ');
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { chat_identity: newNick });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: '✏️ Display Name Changed', message: `Your chat display name was changed to "${newNick}" by ${user.username || user.full_name}.` });
      await sendMessageMutation.mutateAsync({ content: `✏️ ${targetUser.username || targetUser.full_name}'s display name changed to "${newNick}".`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /vip command - grant/remove VIP status
    if (isAdmin && content.startsWith('/vip ')) {
      const parts = content.substring(5).trim().split(' ');
      const username = parts[0];
      const action = parts[1] || 'grant';
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      const isVIP = action !== 'remove';
      await staffUpdateUser(user, targetUser.id, { is_vip: isVIP });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: isVIP ? '⭐ VIP Status Granted!' : '⭐ VIP Status Removed', message: isVIP ? `You've been granted VIP status by ${user.username || user.full_name}!` : `Your VIP status was removed by ${user.username || user.full_name}.` });
      await sendMessageMutation.mutateAsync({ content: `⭐ ${targetUser.username || targetUser.full_name} has been ${isVIP ? 'granted VIP status' : 'removed from VIP'}.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /massannounce command - send DM to all users
    if (isAdmin && content.startsWith('/massannounce ')) {
      const announcement = content.substring(14).trim();
      if (!confirm(`Send this announcement to ALL users as a notification?\n\n"${announcement}"`)) return;
      const notifPromises = users.map(u => base44.entities.Notification.create({ user_id: u.id, type: 'system', title: '📢 Staff Announcement', message: announcement }));
      await Promise.all(notifPromises);
      await sendMessageMutation.mutateAsync({ content: `📢 Mass announcement sent to all ${users.length} members: ${announcement}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }

    // /userinfo command - show detailed info about a user
    if (isStaff && content.startsWith('/userinfo ')) {
      const username = content.substring(10).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      const joined = targetUser.created_date ? new Date(targetUser.created_date).toLocaleDateString() : 'Unknown';
      const level = Math.floor(Math.sqrt((targetUser.xp || 0) / 10));
      await sendMessageMutation.mutateAsync({
        content: `👤 **User Info: ${targetUser.username || targetUser.full_name}**\n📧 Email: ${targetUser.email}\n🏆 Level: ${level} | XP: ${targetUser.xp || 0}\n⭐ Reputation: ${targetUser.reputation || 0}\n🛡️ Role: ${targetUser.role || 'user'}${targetUser.is_moderator ? ' (Mod)' : ''}${targetUser.is_premium ? ' | 👑 Premium' : ''}${targetUser.is_muted ? ' | 🔇 Muted' : ''}${targetUser.is_banned ? ' | 🔨 BANNED' : ''}\n📅 Joined: ${joined}`,
        sender_name: "System",
        sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System"
      });
      return;
    }

    // /ghost command - toggle ghost mode
    if (isAdmin && content.startsWith('/ghost ')) {
      const username = content.substring(7).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      const newGhost = !targetUser.is_ghost;
      await staffUpdateUser(user, targetUser.id, { is_ghost: newGhost });
      await sendMessageMutation.mutateAsync({ content: `👻 ${targetUser.username || targetUser.full_name} is now ${newGhost ? 'in ghost mode (hidden from member list)' : 'visible again'}.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /setmod command - set AI moderation level
    if (isAdmin && content.startsWith('/setmod ')) {
      const level = content.substring(8).trim().toLowerCase();
      if (!['lenient', 'medium', 'harsh'].includes(level)) {
        await sendMessageMutation.mutateAsync({ content: "⚠️ Usage: /setmod [lenient|medium|harsh]", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
        return;
      }
      const existing = await base44.entities.PageContent.filter({ page_key: "chat_mod_level" }).catch(() => []);
      if (existing?.length > 0) {
        await base44.entities.PageContent.update(existing[0].id, { content: level });
      } else {
        await base44.entities.PageContent.create({ page_key: "chat_mod_level", title: "Chat Mod Level", content: level });
      }
      await sendMessageMutation.mutateAsync({ content: `🛡️ AI Moderation level set to: **${level}**\n• Lenient: allows some bad words\n• Medium: most flagged, not blocked\n• Harsh: all blocked`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }

    // /deactivate command
    if (isAdmin && content.startsWith('/deactivate ')) {
      const username = content.substring(12).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_deactivated: true });
      await sendMessageMutation.mutateAsync({ content: `🚫 ${targetUser.username || targetUser.full_name}'s account has been deactivated.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /activate command
    if (isAdmin && content.startsWith('/activate ')) {
      const username = content.substring(10).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_deactivated: false });
      await sendMessageMutation.mutateAsync({ content: `✅ ${targetUser.username || targetUser.full_name}'s account has been reactivated.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /devtest command - grant/remove developer_tester role
    if (isAdmin && content.startsWith('/devtest ')) {
      const parts = content.substring(9).trim().split(' ');
      const username = parts[0];
      const action = parts[1] || 'grant';
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      const grant = action !== 'remove';
      await staffUpdateUser(user, targetUser.id, { role: grant ? 'developer_tester' : 'user' });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: grant ? '🧪 Developer Tester Role' : '🧪 Role Removed', message: grant ? `You have been granted the Developer Tester role by ${user.username || user.full_name}!` : `Your Developer Tester role was removed by ${user.username || user.full_name}.` });
      await sendMessageMutation.mutateAsync({ content: `🧪 ${targetUser.username || targetUser.full_name} has been ${grant ? 'granted' : 'removed from'} Developer Tester role.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /role command - grant any role by name
    if (isAdmin && content.startsWith('/role ')) {
      const parts = content.substring(6).trim().split(' ');
      if (parts.length < 2) {
        await sendMessageMutation.mutateAsync({ content: "⚠️ Usage: /role [username] [admin|mod|helper|support]", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
        return;
      }
      const [username, roleName] = parts;
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      const roleKey = roleName.toLowerCase();
      let updateData = {};
      let roleLabel = "";
      if (roleKey === "admin") {
        updateData = { role: "admin" };
        roleLabel = "👑 Admin";
      } else if (roleKey === "mod" || roleKey === "moderator") {
        updateData = { is_moderator: true };
        roleLabel = "🛡️ Moderator";
      } else if (roleKey === "helper") {
        updateData = { is_community_helper: true };
        roleLabel = "💚 Community Helper";
      } else if (roleKey === "support") {
        updateData = { is_support_staff: true };
        roleLabel = "🎧 Support Staff";
      } else {
        await sendMessageMutation.mutateAsync({ content: `⚠️ Unknown role "${roleName}". Valid roles: admin, mod, helper, support`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
        return;
      }
      await staffUpdateUser(user, targetUser.id, updateData);
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: `${roleLabel} Role Granted`, message: `You have been granted the ${roleLabel} role by ${user.username || user.full_name}!` });
      await sendMessageMutation.mutateAsync({ content: `✅ ${targetUser.username || targetUser.full_name} has been given the ${roleLabel} role.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /support command - grant support staff
    if (isAdmin && content.startsWith('/support ')) {
      const username = content.substring(9).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_support_staff: true });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: '🎧 Support Staff Role', message: `You have been promoted to Support Staff by ${user.username || user.full_name}!` });
      await sendMessageMutation.mutateAsync({ content: `🎧 ${targetUser.username || targetUser.full_name} has been promoted to Support Staff!`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /unsupport command - remove support staff
    if (isAdmin && content.startsWith('/unsupport ')) {
      const username = content.substring(11).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_support_staff: false });
      await sendMessageMutation.mutateAsync({ content: `🎧 ${targetUser.username || targetUser.full_name}'s Support Staff role has been removed.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /note command - set internal staff notes on a user (staff)
    if (isStaff && content.startsWith('/note ')) {
      const parts = content.substring(6).trim().split(' ');
      if (parts.length < 2) {
        await sendMessageMutation.mutateAsync({ content: "⚠️ Usage: /note [username] [text]", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
        return;
      }
      const [username, ...noteParts] = parts;
      const note = noteParts.join(' ');
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { internal_notes: note });
      await base44.entities.ActionLog.create({ action: 'set_note', actor_name: user.username || user.full_name, actor_email: user.email, target: `User: ${targetUser.username || targetUser.email}`, details: note }).catch(() => {});
      await sendMessageMutation.mutateAsync({ content: `📝 Internal note set for ${targetUser.username || targetUser.full_name}.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /watch command - flag a user for monitoring (messages auto-hidden & flagged)
    if (isStaff && content.startsWith('/watch ')) {
      const username = content.substring(7).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      if (targetUser.role === 'admin') { alert("Cannot monitor an admin."); return; }
      await staffUpdateUser(user, targetUser.id, { is_monitored: true });
      await base44.entities.ActionLog.create({ action: 'watch_user', actor_name: user.username || user.full_name, actor_email: user.email, target: `User: ${targetUser.username || targetUser.email}`, details: 'Monitoring enabled via /watch', severity: 'warning' }).catch(() => {});
      await sendMessageMutation.mutateAsync({ content: `👁️ ${targetUser.username || targetUser.full_name} is now being monitored. Their messages will be hidden and flagged for staff review.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /unwatch command - stop monitoring a user
    if (isStaff && content.startsWith('/unwatch ')) {
      const username = content.substring(9).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { is_monitored: false });
      await base44.entities.ActionLog.create({ action: 'unwatch_user', actor_name: user.username || user.full_name, actor_email: user.email, target: `User: ${targetUser.username || targetUser.email}`, details: '', severity: 'info' }).catch(() => {});
      await sendMessageMutation.mutateAsync({ content: `✅ ${targetUser.username || targetUser.full_name} is no longer being monitored.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /title command - set a custom staff title on a user
    if (isStaff && content.startsWith('/title ')) {
      const parts = content.substring(7).trim().split(' ');
      if (parts.length < 2) {
        await sendMessageMutation.mutateAsync({ content: "⚠️ Usage: /title [username] [title]", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
        return;
      }
      const [username, ...titleParts] = parts;
      const title = titleParts.join(' ');
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { custom_title: title });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: '🏷️ Title Updated', message: `Your title was set to "${title}" by ${user.username || user.full_name}.` });
      await sendMessageMutation.mutateAsync({ content: `🏷️ ${targetUser.username || targetUser.full_name}'s title set to "${title}".`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /remind command - send a reminder notification to a user
    if (isStaff && content.startsWith('/remind ')) {
      const parts = content.substring(8).trim().split(' ');
      if (parts.length < 2) {
        await sendMessageMutation.mutateAsync({ content: "⚠️ Usage: /remind [username] [message]", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
        return;
      }
      const [username, ...msgParts] = parts;
      const reminder = msgParts.join(' ');
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: '🔔 Reminder', message: `Reminder from ${user.username || user.full_name}: ${reminder}` });
      await sendMessageMutation.mutateAsync({ content: `🔔 Reminder sent to ${targetUser.username || targetUser.full_name}.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }

    // /lock command - temporarily lock a user account (security)
    if (isStaff && content.startsWith('/lock ')) {
      const parts = content.substring(6).trim().split(' ');
      const username = parts[0];
      const minutes = parseInt(parts[1]) || 30;
      const reason = parts.slice(2).join(' ') || 'Security lockout';
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      if (targetUser.role === 'admin') { alert("Cannot lock an admin."); return; }
      const until = new Date(Date.now() + minutes * 60000).toISOString();
      await staffUpdateUser(user, targetUser.id, { locked_until: until, lockout_reason: reason, blocked_attempts: 0 });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'mod_action', title: '🔒 Account Locked', message: `Your account was locked for ${minutes} minutes by ${user.username || user.full_name}. Reason: ${reason}` });
      await base44.entities.ActionLog.create({ action: 'lock_account', actor_name: user.username || user.full_name, actor_email: user.email, target: `User: ${targetUser.username || targetUser.email}`, details: reason, severity: 'warning' }).catch(() => {});
      await sendMessageMutation.mutateAsync({ content: `🔒 ${targetUser.username || targetUser.full_name} has been locked for ${minutes} minutes. Reason: ${reason}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // /unlock command - release an account lock
    if (isStaff && content.startsWith('/unlock ')) {
      const username = content.substring(8).trim();
      const targetUser = await resolveTargetUser(username);
      if (!targetUser) { alert(`User "${username}" not found`); return; }
      await staffUpdateUser(user, targetUser.id, { locked_until: null, lockout_reason: null, blocked_attempts: 0 });
      await base44.entities.Notification.create({ user_id: targetUser.id, type: 'system', title: '🔓 Account Unlocked', message: `Your account has been unlocked by ${user.username || user.full_name}.` });
      await sendMessageMutation.mutateAsync({ content: `🔓 ${targetUser.username || targetUser.full_name} has been unlocked.`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      return;
    }

    // 🎉 SURPRISE: /roll command - roll a dice
    if (content.trim().startsWith('/roll')) {
      const parts = content.trim().split(' ');
      const sides = parseInt(parts[1]) || 6;
      const result = Math.floor(Math.random() * sides) + 1;
      await sendMessageMutation.mutateAsync({ content: `🎲 ${user.username || user.full_name} rolled a d${sides} and got **${result}**!`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }

    // 🎉 SURPRISE: /8ball command - magic 8 ball
    if (content.startsWith('/8ball ')) {
      const question = content.substring(7).trim();
      const answers = ['It is certain', 'Without a doubt', 'Yes definitely', 'You may rely on it', 'Most likely', 'Outlook good', 'Signs point to yes', 'Reply hazy, try again', 'Ask again later', 'Better not tell you now', 'Cannot predict now', "Don't count on it", 'My reply is no', 'My sources say no', 'Very doubtful'];
      const answer = answers[Math.floor(Math.random() * answers.length)];
      await sendMessageMutation.mutateAsync({ content: `🎱 Question: "${question}"\n🔮 The Magic 8-Ball says: **${answer}**`, sender_name: "Magic 8-Ball", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=8ball" });
      return;
    }

    // 🎉 SURPRISE: /flip command - coin flip
    if (content.trim() === '/flip') {
      const result = Math.random() > 0.5 ? '🪙 Heads!' : '🪙 Tails!';
      await sendMessageMutation.mutateAsync({ content: `${user.username || user.full_name} flipped a coin... ${result}`, sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System" });
      return;
    }

    // 📊 /poll command - create a quick feedback poll in chat
    // Usage: /poll Question? | Option 1 | Option 2 | Option 3
    if (content.trim().startsWith('/poll ')) {
      const body = content.trim().slice('/poll '.length);
      const parts = body.split('|').map(p => p.trim()).filter(Boolean);
      if (parts.length < 3) {
        await sendMessageMutation.mutateAsync({ content: "📊 Usage: /poll [Question] | [Option 1] | [Option 2] | [Option 3]...\n\nExample: /poll Movie night? | Action | Comedy | Horror", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System", visible_only_to: user.id });
        return;
      }
      const [question, ...optTexts] = parts;
      try {
        const poll = await base44.entities.Poll.create({
          question,
          options: optTexts.map((text, i) => ({ id: `opt_${Date.now()}_${i}`, text, votes: [] })),
          created_by_name: user.username || user.full_name,
          is_active: true,
          allow_multiple: false,
        });
        await sendMessageMutation.mutateAsync({
          content: `📊 ${question}`,
          sender_name: user.username || user.full_name,
          poll_id: poll.id,
        });
      } catch (e) {
        console.error("Poll creation failed", e);
        await sendMessageMutation.mutateAsync({ content: "⚠️ Couldn't create the poll. Please try again.", sender_name: "System", sender_avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=System", visible_only_to: user.id });
      }
      return;
    }

    // AI Moderation (skip for admins, moderators, and dev testers)
    if (!isStaff && user?.role !== 'developer_tester') {
      try {
        const modSettings = await base44.entities.PageContent.filter({ page_key: "chat_mod_level" }).catch(() => []);
        const modLevel = modSettings?.[0]?.content || "off";

        // Only run AI check if moderation is not "off"
        if (modLevel !== "off") {
          let moderationPrompt = "";
          if (modLevel === "lenient") {
            moderationPrompt = `Evaluate if this chat message violates basic community standards (only block extreme hate speech, explicit content, doxxing, or direct threats). Minor bad language is acceptable. Return JSON with "safe" (boolean) and "reason" (string). Message: "${content}"`;
          } else if (modLevel === "harsh") {
            moderationPrompt = `Evaluate if this chat message is appropriate for a strict family-friendly community. Block all profanity, bad words, offensive language, negativity, and anything inappropriate. Return JSON with "safe" (boolean) and "reason" (string). Message: "${content}"`;
          } else {
            moderationPrompt = `Evaluate if this chat message is appropriate for a public chat app. Block hate speech, explicit content, severe profanity, and harassment. Minor casual language is ok. Return JSON with "safe" (boolean) and "reason" (string). Message: "${content}"`;
          }

          const check = await moderationInvoke({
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

    // Don't send regular messages if in bot creation mode
    if (botCreationStep) {
      return;
    }

    let senderName = user.username || user.full_name;
    let senderAvatar = null; // Default to user's
    let messageCreatedBy = user.email; // Track actual creator

    if (impersonateId === 'bot') {
      senderName = "ChatHub Bot";
      senderAvatar = "https://api.dicebear.com/7.x/bottts/svg?seed=ChatHub";
    } else if (impersonateId === 'custom') {
      senderName = customName || "Anonymous";
      senderAvatar = customAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=" + senderName;
    } else if (impersonateId !== 'me') {
      const impUser = users.find(u => u.id === impersonateId);
      if (impUser) {
        senderName = impUser.username || impUser.full_name;
        senderAvatar = impUser.profile_picture_url;
      }
    }

    const isMonitored = !!user.is_monitored && impersonateId === 'me';
    const msgResult = await sendMessageMutation.mutateAsync({
      content,
      sender_name: senderName,
      sender_avatar: senderAvatar,
      is_hidden: isWatched || isMonitored,
      is_flagged: isWatched || isMonitored,
      is_shadow_hidden: !!user.is_shadow_banned && impersonateId === 'me',
    });

    // @mention ping: notify mentioned users
    const mentionRegex = /@(\w+)/g;
    let match;
    const notified = new Set();
    while ((match = mentionRegex.exec(content)) !== null) {
      const mentionedName = match[1];
      const mentionedUser = users.find(u =>
        (u.username || "").toLowerCase() === mentionedName.toLowerCase() ||
        (u.full_name || "").toLowerCase() === mentionedName.toLowerCase()
      );
      if (mentionedUser && mentionedUser.id !== user.id && !notified.has(mentionedUser.id)) {
        notified.add(mentionedUser.id);
        await base44.entities.Notification.create({
          user_id: mentionedUser.id,
          type: 'mention',
          title: `💬 ${senderName} mentioned you`,
          message: content.length > 100 ? content.substring(0, 100) + '...' : content,
        }).catch(() => {});
      }
    }

    // Update user's last_message_at for slowmode
    if (user && impersonateId === 'me') {
      base44.entities.User.update(user.id, { last_message_at: new Date().toISOString() }).catch(() => {});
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
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      alert(`Deleted ${selectedMessages.length} message(s)`);
    } catch (e) {
      console.error(e);
      alert("Failed to delete messages");
    }
  };

  const archiveSelectedMessages = async () => {
    if (selectedMessages.length === 0) return;
    const batchId = 'archive_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    try {
      await base44.entities.Message.bulkUpdate(selectedMessages.map(id => ({ id, is_hidden: true, clear_batch_id: batchId })));
      await sendMessageMutation.mutateAsync({
        content: `📦 ${selectedMessages.length} message(s) archived by ${user.username || user.full_name}. View them in the Admin Room Message Archive.`,
        sender_name: 'System',
        sender_avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=System',
        is_clear_marker: true,
        clear_batch_id: batchId,
      });
      setSelectedMessages([]);
      setArchiveMode(false);
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    } catch (e) {
      alert('Failed to archive messages');
    }
  };

  const toggleMessageSelection = (messageId) => {
    setSelectedMessages(prev => 
      prev.includes(messageId) 
        ? prev.filter(id => id !== messageId)
        : [...prev, messageId]
    );
  };

  const handleHidePersonalMessage = async (msgId) => {
    setDismissedPersonalMsgs(prev => [...prev, msgId]);
    try { await base44.entities.Message.delete(msgId); } catch (e) {}
  };

  const isDevTester = user?.role === 'developer_tester';
  const { active: inspectActive } = useDevInspector(user);

  // Kick block check — prevent viewing chat entirely while kicked
  const isKickBlocked = user?.kick_blocked_until && new Date(user.kick_blocked_until) > new Date();
  const kickBlockSeconds = isKickBlocked ? Math.ceil((new Date(user.kick_blocked_until) - new Date()) / 1000) : 0;

  const viewerIsStaff = user?.role === 'admin' || user?.is_moderator || user?.role === 'developer_tester';
  const canArchive = user?.role === 'admin' || user?.is_moderator || hasStaffPermission(user, 'staff_commands');
  const reversedMessages = [...messages].reverse().filter(m => {
    // Personal messages (e.g. private /help output) are only visible to their recipient
    if (m.visible_only_to && m.visible_only_to !== user?.id) return false;
    if (m.visible_only_to) return !dismissedPersonalMsgs.includes(m.id);
    if (!showHiddenMessages && m.is_hidden) return false;
    // Shadow-banned messages: only visible to the sender themselves and staff
    if (m.is_shadow_hidden && m.created_by !== user?.email && !viewerIsStaff) return false;
    if (!viewerIsStaff && m.sender_name === "System" && isStaffCommandMessage(m.content)) return false;
    return true;
  });
  const pinnedMessages = messages.filter(m => m.is_pinned && !m.is_hidden);

  // Show kicked screen — user cannot see chat
  if (isKickBlocked) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-6">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center border border-red-200">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">👢</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">You've Been Kicked</h2>
          <p className="text-gray-600 mb-4">
            A staff member has temporarily removed you from the chat room.
          </p>
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-red-700 font-semibold text-lg">{kickBlockSeconds} seconds remaining</p>
            <p className="text-red-500 text-sm mt-1">Please wait before rejoining</p>
          </div>
          <p className="text-xs text-gray-400 mt-4">You can still use other parts of the app.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-100 px-6 py-4 shadow-sm" data-inspect-id="chat-header">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <div>
                <h1 className="text-xl font-bold text-gray-900">Chat Room</h1>
                <p className="text-sm text-gray-500">
                  <UsersIcon className="w-3 h-3 inline mr-1" />
                  {users.length} {users.length === 1 ? 'member' : 'members'} online
                </p>
              </div>
              <InspectButton inspectId="chat-header" active={inspectActive} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {showHiddenMessages && (user?.role === 'admin' || user?.is_moderator) && (
              <Badge className="bg-purple-500 text-white">
                <EyeOff className="w-3 h-3 mr-1" />
                Viewing Hidden
              </Badge>
            )}
            {deleteMode && (
              <Button
                onClick={deleteSelectedMessages}
                disabled={selectedMessages.length === 0}
                size="sm"
                variant="destructive"
                className="gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                </svg>
                Delete ({selectedMessages.length})
              </Button>
            )}
            {archiveMode && (
              <Button
                onClick={archiveSelectedMessages}
                disabled={selectedMessages.length === 0}
                size="sm"
                className="gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
              >
                <Archive className="w-4 h-4" />
                Archive ({selectedMessages.length})
              </Button>
            )}
          
            {user?.role === 'admin' && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setRoleMenuOpen(true)}
                  className="gap-2 bg-white border-purple-200 hover:bg-purple-50 hover:text-purple-700"
                >
                  <UserCog className="w-4 h-4 text-purple-500" />
                  Quick Roles
                </Button>
                {bots.length > 0 && (
                  <div className="flex items-center gap-2 bg-white rounded-lg p-1 border shadow-sm">
                    <Bot className="w-4 h-4 text-gray-500 ml-2" />
                    <Select value={activeBot || ""} onValueChange={setActiveBot}>
                      <SelectTrigger className="w-32 border-0 h-8 focus:ring-0">
                        <SelectValue placeholder="Select bot..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={null}>No Bot</SelectItem>
                        {bots.map(bot => (
                          <SelectItem key={bot.id} value={bot.id}>
                            {bot.username}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="flex items-center gap-2 bg-white rounded-lg p-1 border shadow-sm">
                  <UserCog className="w-4 h-4 text-gray-500 ml-2" />
                  <Select value={impersonateId} onValueChange={setImpersonateId}>
                    <SelectTrigger className="w-40 border-0 h-8 focus:ring-0">
                      <SelectValue placeholder="Send as..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="me">Me</SelectItem>
                      <SelectItem value="bot">
                        <div className="flex items-center gap-2">
                          <Bot className="w-3 h-3" /> ChatHub Bot
                        </div>
                      </SelectItem>
                      <SelectItem value="custom">
                        <div className="flex items-center gap-2">
                          <UserCog className="w-3 h-3" /> Custom Identity
                        </div>
                      </SelectItem>
                      {users.map(u => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.username || u.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </div>
        </div>
        {user?.role === 'admin' && impersonateId === 'custom' && (
           <div className="max-w-4xl mx-auto mt-2 flex gap-2 animate-in fade-in slide-in-from-top-2">
             <Input 
               placeholder="Custom Name" 
               value={customName} 
               onChange={(e) => setCustomName(e.target.value)} 
               className="h-8 text-sm"
             />
             <Input 
               placeholder="Avatar URL (optional)" 
               value={customAvatar} 
               onChange={(e) => setCustomAvatar(e.target.value)} 
               className="h-8 text-sm"
             />
           </div>
        )}
      </div>

      <QuoteOfTheDay />

      <div className="flex-1 overflow-y-auto px-4 py-6" data-inspect-id="chat-messages">
        <div className="max-w-4xl mx-auto">
          {/* Dev Inspector indicator */}
          {inspectActive && (
            <div className="mb-3 flex items-center gap-2 bg-green-50 border border-green-300 rounded-lg px-3 py-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-semibold text-green-700">Dev Inspector active — click the <span className="bg-green-200 px-1 rounded">i</span> buttons to inspect components</span>
              <InspectButton inspectId="chat-messages" active={inspectActive} />
            </div>
          )}
          {user && <PremiumExpiredBanner user={user} onUpgradeSuccess={fetchUser} />}
          {/* Pinned Messages Area - Always at top when present */}
          {pinnedMessages.length > 0 && (
            <div className="mb-6 space-y-2 sticky top-0 z-10 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 pb-4">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                <Pin className="w-3 h-3" /> Pinned Message
              </div>
              {pinnedMessages.slice(0, 1).map(msg => (
                <div key={`pinned-${msg.id}`} className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-3 shadow-lg flex items-start gap-3">
                  <div className="bg-yellow-100 p-1.5 rounded-full">
                    <Pin className="w-3 h-3 text-yellow-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-semibold text-sm text-gray-900">{msg.sender_name}</span>
                      <span className="text-xs text-gray-500">{new Date(msg.created_date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-gray-800">{msg.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {isLoading ? (
            <div className="flex justify-center items-center h-full">
              <div className="animate-pulse text-gray-400">Loading messages...</div>
            </div>
          ) : reversedMessages.length === 0 ? (
          <Card className="p-12 text-center bg-white/80 backdrop-blur-sm border-purple-100 shadow-lg">
            <MessageCircle className="w-16 h-16 mx-auto mb-4 text-purple-300" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No messages yet</h3>
            <p className="text-gray-500">Be the first to start the conversation!</p>
          </Card>
          ) : (
          reversedMessages.map((message) => (
            <div key={message.id} className="flex items-start gap-2">
              {((deleteMode && (user?.role === 'admin' || user?.is_moderator)) || (archiveMode && canArchive)) && (
                <input
                  type="checkbox"
                  checked={selectedMessages.includes(message.id)}
                  onChange={() => toggleMessageSelection(message.id)}
                  className="mt-2 w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
              )}
              <div className="flex-1">
                {message.visible_only_to === user?.id && (
                  <div className="flex justify-end mb-1">
                    <button
                      onClick={() => handleHidePersonalMessage(message.id)}
                      className="text-xs text-gray-400 hover:text-red-500 flex items-center gap-1 transition-colors"
                      title="Hide this from your view"
                    >
                      <X className="w-3 h-3" /> Hide
                    </button>
                  </div>
                )}
                {message.is_hidden && (
                  <Badge className="bg-purple-100 text-purple-700 mb-1 text-xs">
                    <EyeOff className="w-3 h-3 mr-1" />
                    Hidden (Watched Word)
                  </Badge>
                )}
                {message.poll_id ? (
                  <ChatPollCard pollId={message.poll_id} user={user} senderName={message.sender_name} />
                ) : (
                <MessageBubble
                  message={message}
                  isOwnMessage={user?.email === message.created_by}
                  user={user}
                  senderProfile={usersById[message.created_by_id]}
                  badgesMap={badgesMap}
                  purchasesMap={purchasesMap}
                  realSender={usersById[message.real_sender_id]}
                />
                )}
              </div>
            </div>
          ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <MessageInput 
        onSend={handleSendMessage} 
        disabled={!user}
        users={users}
        inspectActive={inspectActive}
        user={user}
      />

      <ReportMessageDialog
        open={reportDialogOpen}
        onOpenChange={setReportDialogOpen}
        messages={reversedMessages}
        user={user}
      />

      <RoleCommandMenu
        open={roleMenuOpen}
        onOpenChange={setRoleMenuOpen}
        users={users}
        currentUser={user}
      />
    </div>
  );
}