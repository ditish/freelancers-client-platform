import React from "react";
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice.js";
import projectReducer from "../features/Project/projectSlice"
import taskReducer from "../features/task/taskslice";
import invoiceReducer from "../features/invoice/invoiceSlice";
import conversationReducer from "../features/conversation/convesationSlice"
import messageReducer from "../features/message/messageSlice"
 import searchReducer from "../features/search/serachSlice"
import profileReducer from "../features/profile/profileSlice"
import paymentReducer from "../features/payment/paymentSlice.js";
import chatbotReducer from "../features/chatbot/chatbotSlice";




export const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectReducer,
    tasks: taskReducer,
    invoices: invoiceReducer,
    conversations: conversationReducer,
    messages: messageReducer,
    search: searchReducer,
    profile: profileReducer,
    payments: paymentReducer,
    chatbot:chatbotReducer,
    
     },
});

