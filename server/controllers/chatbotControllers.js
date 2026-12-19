const { classify } = require("../chatbot/classifier");

exports.handleMessage = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== "string" || message.length > 500) {
      return res.status(400).json({ message: "Invalid message" });
    }

    const rule = classify(message, req.user);

    if (rule) {
      const reply = rule.response(req.user);
      return res.json({ route: "traditional", intent: rule.intent, ...reply });
    }

    // Later: send to FastAPI for RAG / tool calling / LLM
    return res.json({
      route: "fallback",
      text: "I'm not sure about that yet. Try one of these topics, or contact support.",
      quickReplies: ["Create a project", "Invoices", "Reset password", "Contact support"],
    });
  } catch (err) {
    res.status(500).json({ message: "Chatbot error" });
  }
};