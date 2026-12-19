import { createSlice } from "@reduxjs/toolkit";
import { sendChatbotMessage } from "../services/chatbotService";
import { resetLogin } from "../auth/authSlice";

const slice = createSlice({
  name: "chatbot",
  initialState: { messages: [], isOpen: false, isTyping: false },
  reducers: {
    toggleChatbot: (s) => { s.isOpen = !s.isOpen; },
    addMessage: (s, a) => { s.messages.push(a.payload); },
    setTyping: (s, a) => { s.isTyping = a.payload; },
    clearChat: (s) => {
      s.messages = [];
      s.isOpen = false;
      s.isTyping = false;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(resetLogin, () => ({
      messages: [],
      isOpen: false,
      isTyping: false,
    }));
  },
});


export const { toggleChatbot, addMessage, setTyping,clearChat } = slice.actions;

export const askChatbot = (text) => async (dispatch) => {
  dispatch(addMessage({ id: Date.now(), from: "user", text }));
  dispatch(setTyping(true));
  try {
    const { data } = await sendChatbotMessage(text);
    dispatch(addMessage({ id: Date.now() + 1, from: "bot", ...data }));
  } catch {
    dispatch(addMessage({ id: Date.now() + 1, from: "bot", text: "Something went wrong. Please try again." }));
  } finally {
    dispatch(setTyping(false));
  }
};

export default slice.reducer;