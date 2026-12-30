const express = require ("express");
const {
  getConversations,
  createConversation,
  deleteConversation,
  getConversationById,
  updateLastConversation,
  searchUsers,
  markAsRead
}= require ("../controllers/conversationControllers");

const { verifyToken } = require("../middleware/verifytoken");

const router = express.Router();
router.get("/getConversations", verifyToken, getConversations);
router.post("/create", verifyToken, createConversation);
router.get("/search", verifyToken, searchUsers); 
router.delete("/:conversationId", verifyToken, deleteConversation);
router.patch("/upadateLast-conversation",verifyToken,updateLastConversation)
router.get("/:conversationId", verifyToken, getConversationById);

router.put("/:conversationId/read", verifyToken, markAsRead);

module.exports = router;