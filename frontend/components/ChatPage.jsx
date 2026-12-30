import React, { useEffect, useState, useRef } from "react";
import "../styles/theme.css";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { clearMessages, fetchMessages, sendMessage,addMessage, deleteMessage, editMessage, updateMessage, updateDeleteMessage } from "../src/features/message/messageSlice";
import {  deleteConversationById, fetchConversations,  markConversationRead,  setSelectedConversation, updateLastmessage, updateLastRead,searchUsers, clearSearchResults, createConversation } from "../src/features/conversation/convesationSlice"; 
import socket from "../src/utiles/Socket"
import { IoArrowBack } from "react-icons/io5";

const ChatPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {unreadCounts} = useSelector((state) => state.conversations);
  const { user, isloadingUser } = useSelector((state) => state.auth);
  const { conversations, selectedConversation, isLoading } = useSelector((state) => state.conversations);
  const { messages } = useSelector((state) => state.messages);
  console.log("this is message in chatpage", messages);
  const [contextMenu, setContextMenu] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [results, setResults] = useState([])//keep the result of serach convesrationid in sidebar
const [Editmessage, setEditmessage] = useState(null);
  const [text, setText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showScrollButton, setShowScrollButton] = useState(false);
  const messagesContainerRef = useRef(null);
  const selectedConversationRef = useRef(selectedConversation);
  const messagesEndRef = useRef(null);
  const conversationsRef = useRef(conversations);
  const activeConversationId = selectedConversation?._id;
  const lastMessageId = messages[messages.length - 1]?._id;
  const { searchResults } = useSelector((state) => state.conversations);

  const getUserId = (user) => user?._id || user?.id;




  useEffect(() => {
    dispatch(fetchConversations());
  }, [dispatch]);
   useEffect(() => {
  return () => {
    dispatch(setSelectedConversation(null));
  };
}, []);

  useEffect(() => {
  conversationsRef.current = conversations;
  }, [conversations]);

useEffect(() => {
  if (!activeConversationId) return;

  const markRead = () => {
    if (document.visibilityState !== "visible") return;
    dispatch(markConversationRead(activeConversationId));
    socket.emit("markAsRead", {
      conversationId: activeConversationId,
      userId: getUserId(user),
    });
  };

  markRead();
  document.addEventListener("visibilitychange", markRead);
  return () => document.removeEventListener("visibilitychange", markRead);
}, [activeConversationId, lastMessageId, user?._id, user?.id, dispatch]);
  

  

 useEffect(() => {
  if (conversations.length === 0) return;
    if (selectedConversation?._id) return;
 const latestConversation = conversations.find((c) => c.lastMessage);

  if (latestConversation) {
      dispatch(setSelectedConversation(latestConversation));
    }
  
}, [conversations]);

  useEffect(() => {
    if (selectedConversation?._id) {
      dispatch(fetchMessages(selectedConversation._id));
    }
    return () => {
       dispatch(clearMessages());
       console.log("clearing the messeage")
     };
  }, [selectedConversation, dispatch]);
//update the seen messages
  useEffect(() => {
  const handleRead = (data) => dispatch(updateLastRead(data));
  socket.on("markAsRead", handleRead);
  return () => socket.off("markAsRead", handleRead);
  }, [dispatch]);
 useEffect(() => {
  const join = () => {
    socket.emit("join", getUserId(user));
    if (activeConversationId) socket.emit("join-chat", activeConversationId);
  };

  const handleNewMessage = (message) => {
    const { conversationId, text } = message;
    dispatch(updateLastmessage({ conversationId, text, moveToTop: true }));

    if (conversationId === activeConversationId) dispatch(addMessage(message));
    else dispatch(incrementUnread({ conversationId }));
  };

  join();
  socket.on("connect", join);
  socket.on("receive-message", handleNewMessage);

  return () => {
    socket.off("connect", join);
    socket.off("receive-message", handleNewMessage);
  };
}, [activeConversationId, user?._id, user?.id, dispatch]);
  
// update the deleted andd updated messages
useEffect(() => {
  if (!selectedConversation?._id) return;
socket.emit("join-chat", selectedConversation._id);
  socket.off("message-edited");
  socket.on("message-edited", (message) => {
    dispatch(updateMessage(message));
    if (message?.isLastmessage) {
      dispatch(updateLastmessage({
        conversationId: message.conversationId,
        text: message.text,
      }));
    }
  });
    socket.off("message-deleted");
  socket.on("message-deleted", (message) => {
    dispatch(updateDeleteMessage(message._id
      ));
    if (message?.isLastmessage) {
      dispatch(updateLastmessage({
        conversationId: message.conversationId,
        text:"the message is deleted",
      }));
    }
  });
    

  return () => {
    socket.off("message-edited");
    socket.off("message-deleted");
  };
}, [selectedConversation]);
  

  useEffect(() => {
    const container = messagesContainerRef.current;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      setShowScrollButton(scrollHeight - scrollTop - clientHeight > 300);
    };
    container?.addEventListener("scroll", handleScroll);
    return () => container?.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handelOndelete = (selectedId) => {
    console.log("deleted conversationId ", selectedId)
     dispatch(deleteConversationById(selectedId));
    }
const handleSend = async() => {
    if (!text.trim() || !selectedConversation?._id) return;
  if (Editmessage) {
    // Handle edit
     const updatedMessage = await dispatch(editMessage({ messageId: Editmessage._id, text, conversationId: selectedConversation._id,   }));
   
    if (updatedMessage) {
         socket.emit("edit-message", {
      ...updatedMessage,
       conversationId: selectedConversation._id
      });
    }
 
    setEditmessage(null);
    setText("");
    return;
  }
const savedMessage = await  dispatch(sendMessage({ conversationId: selectedConversation._id, text, replyTo: replyTo?._id || null, }))
    // Emit to other participants via socket
      if (savedMessage) {
        console.log("savedMessage to emit:", savedMessage);
          dispatch(updateLastmessage({
    conversationId: selectedConversation._id,
    text: savedMessage.text,
    moveToTop: true,
  }));
       socket.emit("send-message", {
        ...savedMessage,
        conversationId: selectedConversation._id,
      });
    }
    ;
    setText("");
    setReplyTo(null);
  };

  const getOtherParticipant = (conv) => {
    if (!conv?.participants) return null;
    const userId = getUserId(user);
    return conv.participants.find((p) => {
      const id = p?._id?.toString() ?? p?.toString();
      return id !== userId?.toString();
    });
  };

  const getDisplayName = (participant) => {
    if (!participant) return "Unknown";
    if (typeof participant === "object") return participant.name || "Unknown";
    return "User";
  };
  const myId = getUserId(user);
const other = getOtherParticipant(selectedConversation);
const otherId = other?._id || other;

const activeConvo = conversations.find((c) => c._id === selectedConversation?._id);
const otherReadAt = activeConvo?.lastRead?.find(
  (r) => (r.user?._id || r.user) === otherId,
)?.timestamp;

const lastMyMessage = [...messages]
  .reverse()
  .find((m) => (m.sender?._id || m.sender) === myId && !m.isDeleted);

const isSeen =
  lastMyMessage && otherReadAt &&
    new Date(otherReadAt) >= new Date(lastMyMessage.createdAt)
  //search query for the conevsration id
  useEffect(() => {
  const q = searchTerm.trim();
  dispatch(clearSearchResults());
  if (!q) return;

  let request;
  const timer = setTimeout(() => {
    request = dispatch(searchUsers(q));
  }, 300);

  return () => {
    clearTimeout(timer);
    request?.abort();
  };
}, [searchTerm, dispatch]);
const query = searchTerm.trim().toLowerCase();

const getRank = (conv) => {
  const name = getDisplayName(getOtherParticipant(conv)).toLowerCase();
  if (name.startsWith(query)) return 0;                                 // "Sita Rai"
  if (name.split(" ").some((word) => word.startsWith(query))) return 1;  // "Ram Sharma"
  if (name.includes(query)) return 2;                                   // "Krishna"
  return 3;                                                             // no match
};

const visibleConversations = conversations
  .filter((conv) => conv.lastMessage) // hide chats with no messages
  .filter((conv) => !query || getRank(conv) < 3)
    .sort((a, b) => (query ? getRank(a) - getRank(b) : 0));
  
  const chatUserIds = new Set(
  visibleConversations.map((c) => String(getOtherParticipant(c)?._id)),
);
const newUsers = searchResults.filter((u) => !chatUserIds.has(String(u._id)));
  
  
  if (!user || isLoading || isloadingUser) return (
    <div className="flex h-[100dvh] items-center justify-center text-white/40 bg-black">Loading...</div>
  );

  return (
    <div className="chat-shell flex h-[100dvh] min-h-0 overflow-hidden bg-black text-white">

      {/* LEFT SIDEBAR */}
     <div className={`chat-list w-full md:w-[340px] lg:w-[380px] shrink-0 border-r border-white/10 overflow-y-auto ${selectedConversation ? "hidden md:block" : "block"}`}>
  <div className="sticky top-0 z-[1] border-b border-white/10 bg-black/95 px-5 py-5 backdrop-blur">
    <p className="text-xl font-bold tracking-tight text-white">Messages</p>
    <p className="mt-1 text-xs text-white/40">Your conversations</p>
    <input
      type="text"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      placeholder="Search by name..."
      className="mt-3 w-full rounded-lg px-4 py-2 text-sm glass-input"
    />
  </div>

  {visibleConversations.length === 0 ? (
    <div className="flex items-center justify-center py-10 text-white/40">
      {query ? "No user found" : "No conversations yet"}
    </div>
  ) : (
    visibleConversations.map((conv) => {
      const otherParticipant = getOtherParticipant(conv);
      const unreadCount = unreadCounts[conv._id] || 0;

      return (
        <div
          key={conv._id}
          onClick={() => {
            dispatch(setSelectedConversation(conv));
            setSearchTerm("");
          }}
          className={`px-4 py-4 sm:px-5 cursor-pointer border-b border-white/5 hover:bg-white/5 flex justify-between items-center transition-colors ${
            selectedConversation?._id === conv._id ? "bg-white/10" : ""
          }`}
        >
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-white/90">{getDisplayName(otherParticipant)}</p>
            <p className="text-sm text-white/40 truncate">{conv.lastMessage}</p>
          </div>

          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs rounded-full min-w-5 h-5 flex items-center justify-center px-1.5 ml-2 shrink-0">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </div>
      );
    })

  )}
              {newUsers.map((u) => (
  <div
    key={u._id}
    onClick={() => {
      dispatch(createConversation(u._id));
      setSearchTerm("");
    }}
    className="px-5 py-3 cursor-pointer border-b border-white/5 hover:bg-white/5"
  >
    <p className="font-semibold text-white/90">{u.name}</p>
    <p className="text-xs text-white/40">{u.role}</p>
  </div>
))}
</div>

      {/* RIGHT SIDE */}
      <div className={`chat-panel min-w-0 flex-1 flex-col ${selectedConversation ? "flex" : "hidden md:flex"}`}>

        {!selectedConversation ? (
          // ✅ Empty state — covers both new user and no selection
          <div className="flex-1 flex flex-col items-center justify-center text-white/40 bg-[#0a0a0a]">
            <p className="text-4xl mb-3">💬</p>
            {conversations.length === 0 ? (
              // New user — no conversations at all
              <>
                <p className="text-lg font-medium text-white/70">No conversations yet</p>
                <p className="text-sm mt-1 mb-4">Find a freelancer and start chatting</p>
                <button
                  onClick={() => navigate("/freelancers")}
                  className="btn-accent px-4 py-2 rounded-lg"
                >
                  Browse Freelancers
                </button>
              </>
            ) : (
              // Has conversations but none selected
              <>
                <p className="text-lg font-medium text-white/70">No conversation selected</p>
                <p className="text-sm mt-1">Select a conversation from the left</p>
              </>
            )}
          </div>
        ) : (
          // ✅ Conversation selected — show header, messages, input
          <>
              {/* Header */}
              <div className="chat-header flex min-h-[68px] border-b border-white/10 justify-between items-center px-1 sm:px-3">
              <button
                onClick={() => dispatch(setSelectedConversation(null))}
                className="p-4 text-white/60 hover:text-white md:hidden transition-colors"
              >
                <IoArrowBack size={20} />
              </button>
            <div className="min-w-0 flex-1 px-2 py-3 font-bold text-white/90">
                {getDisplayName(getOtherParticipant(selectedConversation))}
                </div> 
                <div
                  onClick={() => {
                    handelOndelete(selectedConversation._id);
                }}
                  className="p-1 cursor-pointer m-2 text-sm text-white/50 hover:text-red-400 transition-colors">Delete</div>
            </div>

            {/* Messages */}
            <div ref={messagesContainerRef} className="chat-messages min-h-0 flex-1 overflow-y-auto px-3 py-5 sm:px-6 sm:py-6 relative bg-[#0a0a0a]">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-white/30">
                  Start the conversation 💬
                </div>
              ) : (
                messages.map((msg) => {
                  const userId = getUserId(user);
                  const isOther = msg.sender?._id?.toString() !== userId?.toString();
                  const time = new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                   {msg._id === lastMyMessage?._id && (
  <span className="text-xs text-white/40 mt-1 mr-1">
    {isSeen ? "Seen ✓✓" : "Sent ✓"}
  </span>
)}

                  return (
                    <div key={msg._id} className={`mb-4 flex flex-col ${isOther ? "items-start" : "items-end"}`}
                      onContextMenu={(e) => {
                        if (msg.isDeleted) return; 
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, msg });
  }}
                    
                    >
                      {isOther && (
                        <span className="text-xs text-white/40 mb-1 ml-1">
                          {msg.sender?.name || "User"}
                        </span>
                      )}
                      <div className={`px-4 py-3 rounded-2xl max-w-[88%] sm:max-w-[min(75%,28rem)] shadow-sm break-words ${
                        isOther
                          ? "glass-card text-white rounded-tl-none"
                          : "bg-white text-black rounded-tr-none"
                        }`}>
                       
                        
   {/*  Reply preview inside the bubble */}
  {msg.replyTo && !msg.isDeleted && (
    <div className={`text-xs px-2 py-1 rounded mb-1 border-l-2 ${
      isOther
        ? "bg-white/10 border-white/30 text-white/60"
        : "bg-black/10 border-black/30 text-black/60"
    }`}>
      <p className="font-semibold">
        {msg.replyTo.sender?.name || "User"}
      </p>
      <p className="truncate">
        {msg.replyTo.text || "Original message deleted"}
      </p>
    </div>
  )}

                        <p className="text-sm">
                          {msg.isDeleted ? (
                            <span className=
                              {`
                                ${
                               isOther?"italic text-white/50": "italic text-black/50"
                                }
                                `}
                             >This message was deleted</span>
                          ) : (
                            msg.text
                          )}
                        </p>
                        <p className={`text-xs mt-1 text-right ${isOther ? "text-white/40" : "text-black/50"}`}>
                          {time}
                        </p>
                        {msg._id === lastMyMessage?._id && (
  <span className="text-xs text-black/40 mt-1 mr-1">
    {isSeen ? "Seen ✓✓" : "Sent ✓"}
  </span>
)}
                      </div>
                    </div>
                  );
                })
              )}

              {showScrollButton && (
                <button
                  onClick={scrollToBottom}
                  className="fixed bottom-24 right-6 sm:right-10 bg-white text-black w-12 h-12 rounded-full shadow-lg"
                >
                  ↓
                </button>
              )}
              <div ref={messagesEndRef} />
              </div>
              
 {replyTo && (
    <div className="flex items-center justify-between bg-white/5 px-3 py-2 mb-2 text-sm">
      <span className="text-white/50">
        Replying to: <span className="font-medium text-white/80">{replyTo.text}</span>
      </span>
      <button onClick={() => setReplyTo(null)} className="text-white/40 hover:text-white">✕</button>
    </div>
  )}

  {/* Edit preview */}
  {Editmessage && (
    <div className="flex items-center justify-between bg-yellow-500/10 px-3 py-2 mb-2 text-sm">
      <span className="text-white/50">
        Editing: <span className="font-medium text-white/80">{Editmessage.text}</span>
      </span>
      <button onClick={() => { setEditmessage(null); setText(""); }} className="text-white/40 hover:text-white">✕</button>
    </div>
  )}

{/* Input */}
            <div className="chat-composer p-3 sm:px-5 sm:py-4 border-t border-white/10 flex items-end gap-2 sm:gap-3">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className="flex-1 min-h-11 rounded-xl px-4 py-3 glass-input"
                  placeholder={Editmessage ? "Edit message..." : "Type a message..."}
              />
              <button
                onClick={handleSend}
                  className="btn-primary min-h-11 px-5 py-2.5 rounded-xl shrink-0"
                  
              >
                   {Editmessage ? "Update" : "Send"}
              </button>
            </div>
          </>
        )}
      </div>
 {contextMenu && (
  <>
    {/* Backdrop — click outside to close */}
    <div
      className="fixed inset-0 z-10"
      onClick={() => setContextMenu(null)}
    />

    {/* Menu */}
    <div
      className="fixed z-20 glass-panel rounded-xl shadow-2xl shadow-black/50 py-1 w-48"
      style={{ top: contextMenu.y, left: contextMenu.x }}
    >
      {/* Reply */}
      <button
        onClick={() => {
          setReplyTo(contextMenu.msg);
          setContextMenu(null);
        }}
        className="w-full px-4 py-2 text-left text-sm hover:bg-white/10 text-white/80 flex items-center gap-2"
      >
        ↩️ Reply
      </button>

      {/* Copy */}
      <button
        onClick={() => {
          navigator.clipboard.writeText(contextMenu.msg.text);
          setContextMenu(null);
        }}
        className="w-full px-4 py-2 text-left text-sm hover:bg-white/10 text-white/80 flex items-center gap-2"
      >
        📋 Copy
      </button>

      {/* Edit — only for your own messages */}
      {contextMenu.msg.sender?._id?.toString() === getUserId(user)?.toString() && (
        <button
          onClick={() => {
            setEditmessage(contextMenu.msg);
            setText(contextMenu.msg.text);
            setContextMenu(null);
          }}
          className="w-full px-4 py-2 text-left text-sm hover:bg-white/10 text-white/80 flex items-center gap-2"
        >
          ✏️ Edit
        </button>
      )}

      {/* Delete — only for your own messages */}
      {contextMenu.msg.sender?._id?.toString() === getUserId(user)?.toString() && (
        <button
          onClick={async() => {
                   const deletedMessage= await dispatch(deleteMessage(contextMenu.msg._id, selectedConversation._id));
                    
                     if (deletedMessage) {
      socket.emit("delete-message", deletedMessage);
    }

            setContextMenu(null);
          }}
          className="w-full px-4 py-2 text-left text-sm hover:bg-red-500/10 flex items-center gap-2 text-red-400"
        >
          🗑️ Delete
        </button>
      )}
    </div>
  </>
      )}


      
    </div>
  );
};

export default ChatPage;
