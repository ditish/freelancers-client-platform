import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import conversationService from "./conversationService";

const initialState = {
  conversations: [],
  searchResults: [],
searchRequestId: null,
  selectedConversation: null,
  lastOpenedConversation: null,
  isLoading: true,
  isError: false,
  message: "",
  unreadCounts: {}, // { conversationId: count }
   deletedAtMap: {},// { conversationId: deletedAt }
};

const conversationSlice = createSlice({
  name: "conversations",
  initialState,reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },

    
setConversations: (state, action) => {
      state.conversations = action.payload.conversations || [];
      state.isLoading = false;
      state.isError = false;
      state.message = "";
    }, 
  addConversation: (state, action) => {
  const exists = state.conversations.find(
    (c) => c._id === action.payload._id
  );
  if (!exists) {
    // ✅ new conversation — add to top
    console.log("new conversation is added");
    state.conversations.unshift(action.payload);
  } else {
    // ✅ already exists — update it with fresh populated data
    console.log("converstaion is already exist");
    state.conversations = state.conversations.map((c) =>
      c._id === action.payload._id ? action.payload : c
    );
  }

  state.isLoading = false;
  state.isError = false;
  state.message = "";
},
 setSelectedConversation: (state, action) => {
      state.selectedConversation = action.payload;
      state.isLoading = false;
      state.isError = false;
      state.message = "";
    },

     incrementUnread: (state, action) => {
  const { conversationId } = action.payload;
  if (conversationId !== state.selectedConversation?._id) {
    state.unreadCounts[conversationId] =
      (state.unreadCounts[conversationId] || 0) + 1;
  }
},
       clearUnreadCount: (state, action) => {
    state.unreadCounts[action.payload] = 0;
    },
         setUnreadCounts: (state, action) => {
    state.unreadCounts = action.payload; // hydrate on initial load
  },

    deleteConversation: (state, action) => {
      state.conversations = state.conversations.filter(
        (conversation) =>
          conversation._id !== action.payload
      );

      if (
        state.selectedConversation?._id ===
        action.payload
      ) {
        state.selectedConversation = null;
      }

      state.isLoading = false;
    },
    setLastConversation: (state, action) => {
  const { conversationId } = action.payload;
  state.lastOpenedConversation = conversationId;
    },
    updateLastmessage: (state, action) => {
  const { conversationId, text, moveToTop } = action.payload;
  const index = state.conversations.findIndex((c) => c._id === conversationId);
  if (index === -1) return;

  state.conversations[index].lastMessage = text;

  if (moveToTop) {
    const [convo] = state.conversations.splice(index, 1); // take it out
    state.conversations.unshift(convo);                   // put it first
  }
},
    updateLastRead: (state, action) => {
  const { conversationId, readBy, timestamp } = action.payload;
  const convo = state.conversations.find((c) => c._id === conversationId);
  if (!convo) return;

  convo.lastRead = convo.lastRead || [];
  const entry = convo.lastRead.find((r) => (r.user?._id || r.user) === readBy);

  if (entry) entry.timestamp = timestamp;
  else convo.lastRead.push({ user: readBy, timestamp });
    },
    clearSearchResults: (state) => {
  state.searchResults = [];
  state.searchRequestId = null;
    },
    setError: (state, action) => {
      state.isError = true;
      state.isLoading = false;
      state.message = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchUsers.pending, (state, action) => {
        state.searchRequestId = action.meta.requestId;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
       

        if (state.searchRequestId === action.meta.requestId) {
          state.searchResults = action.payload;
        }
      })
      .addCase(searchUsers.rejected, (state, action) => {
        if (!action.meta.aborted) {
          console.log("search error", action.error.message);
        }
      });
  },
});


export const {
  setLoading,
  setConversations,
  addConversation,
  setUnreadCounts,
  incrementUnread,
  clearUnreadCount,
  setSelectedConversation,
  deleteConversation,
  setLastConversation,
  updateLastmessage,
  updateLastRead,
  clearSearchResults,
  setError,
} = conversationSlice.actions;

export const fetchConversations =
  () => async (dispatch) => {
    try {
      dispatch(setLoading(true));

      const response =
       await conversationService.getConversation();
      console.log("API response from fetch conversations:", response);
      dispatch(setConversations(response));
        // build { conversationId: count } map from the response
    const counts = {};
    response.conversations.forEach((conv) => {
      counts[conv._id] = conv.unreadCount || 0;
    });
      dispatch(setUnreadCounts(counts));
      console.log("unreadcounts on fetchconversations", counts);
       } catch (err) {
      console.log("API error:", err)
       
 dispatch(
        setError(
          err.response?.data?.message ||
          "Failed to fetch conversations"
        )
      );
    }
  };

  export const createConversation =
  (receiverId) => async (dispatch) => {
    try {
      console.log("this is recievr id on conevrsationslice", receiverId);
      dispatch(setLoading(true));

      const response =
        await conversationService.createConversation(
          receiverId
        );
      const { conversation, deletedAt } = response;
      console.log("thus is deletedAt createconversations", deletedAt);
      console.log("this is conversation from the create ", conversation);
      dispatch(addConversation(conversation));
       dispatch(setSelectedConversation(conversation));
      return conversation
    } catch (err) {
      dispatch(
        setError(
          err.response?.data?.message ||
            "Failed to create conversation"
        )
      );
    }
  };
export const updateLastConversation =
  (conversationId) => async (dispatch) => {
    try {
      await conversationService.updateLastConversation(conversationId);
      dispatch(setLastConversation({ conversationId }));
    } catch (err) {
      dispatch(
        setError(
          err.response?.data?.message ||
            "Failed to update last conversation"
        )
      );
    }
  };

  export const markConversationRead = (conversationId) => async (dispatch) => {
  dispatch(clearUnreadCount(conversationId)); // hide the badge immediately
  try {
    await conversationService.markAsRead(conversationId); // save in the database
  } catch (err) {
    console.log("mark read error", err);
  }
};
export const searchUsers = createAsyncThunk(
  "conversations/searchUsers",
  async (q, { signal }) => {
    const users = await conversationService.searchUsers(q, signal);
    console.log("thunk received:", users);
    return users;
  },
);
export const deleteConversationById =
  (conversationId) => async (dispatch) => {
    try {
      dispatch(setLoading(true));
   
      const response=
      await conversationService.deleteConversation(
        conversationId
        );
      const { conversation, message } = response
      console.log("this is response",response);
      console.log("this is delted conversations from slice ", conversation);
     dispatch(
        deleteConversation(conversationId)
      );
    } catch (err) {
      dispatch(
        setError(
          err.response?.data?.message ||
            "Failed to delete conversation"
        )
      );
    }
  };
  export default  conversationSlice.reducer;