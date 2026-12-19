const router = require("express").Router();
const { verifyToken } = require("../middleware/verifytoken")
const { handleMessage } = require("../controllers/chatbotController");

router.post("/message", verifyToken  , handleMessage);
module.exports = router;
