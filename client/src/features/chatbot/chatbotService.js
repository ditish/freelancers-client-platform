
import API from "../../utiles/axiosConfigaxios.js";
export const sendChatbotMessage = async (message) => {
  const res = await API.post("/api/chatbot/message", { message }, { withCredentials: true })
  return res;
}