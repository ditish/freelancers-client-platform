module.exports = [
  {
    intent: "greeting",
    patterns: [/\b(hi|hello|hey|good (morning|evening))\b/],
    response: (user) => ({
      text: `Hi ${user.name?.split(" ")[0] || "there"}! How can I help you today?`,
      quickReplies: ["Create a project", "Invoices", "Reset password", "Switch role"],
    }),
  },
  {
    intent: "create_project",
    roles: ["client"],
    patterns: [/\b(create|start|post|add|new)\b.*\bproject\b/, /\bhow.*hire\b/],
    response: () => ({
      text: "To create a project: go to Dashboard → Projects → New Project, fill in the title, description and budget, then save. You can assign a freelancer afterward.",
      quickReplies: ["Assign a freelancer", "Add tasks"],
    }),
  },
  {
    intent: "find_work",
    roles: ["freelancer"],
    patterns: [/\b(find|get)\b.*\b(work|client|project|job)s?\b/],
    response: () => ({
      text: "Complete your profile and skills first, then clients can find and assign you to projects. Assigned projects appear on your dashboard.",
    }),
  },
  {
    intent: "invoices",
    patterns: [/\binvoice/, /\bbilling\b/, /\bpayment\b/],
    response: (user) => ({
      text:
        user.role === "freelancer"
          ? "You can create and send invoices from the Invoices page after a project is assigned to you."
          : "Invoices sent by your freelancers appear under Invoices in your dashboard, where you can review them.",
    }),
  },
  {
    intent: "reset_password",
    patterns: [/\b(forgot|reset|change)\b.*\bpassword\b/, /\bcan'?t (log ?in|sign ?in)\b/],
    response: () => ({
      text: "On the login page click 'Forgot password', enter your email, and use the OTP we send you. The OTP expires after a short time, so use it promptly.",
    }),
  },
  {
    intent: "switch_role",
    patterns: [/\b(switch|change)\b.*\brole\b/, /\bclient and freelancer\b/],
    response: () => ({
      text: "You can use the same email as both a client and a freelancer. Sign up or log in with the other role selected.",
    }),
  },
  {
    intent: "chat_help",
    patterns: [/\b(message|chat)\b.*\b(edit|delete|reply)\b/, /\bhow.*\b(edit|delete|reply)\b.*\bmessage\b/],
    response: () => ({
      text: "Right-click (or long-press) a message to reply, copy, edit or delete it.",
    }),
  },
  {
    intent: "human_support",
    patterns: [/\b(human|agent|support|contact|help me)\b/],
    response: () => ({
      text: "You can reach our team at support@yourdomain.com.",
    }),
  },
];