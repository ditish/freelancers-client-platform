const express = require("express")
const router = express.Router();
const { verifyToken } = require("../middleware/verifytoken")
const { handleMessage } = require("../controllers/chatbotControllers");

router.post("/chatbot/message", verifyToken  , handleMessage);
module.exports = router;
