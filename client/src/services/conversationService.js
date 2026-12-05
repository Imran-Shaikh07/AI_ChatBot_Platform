
import API from "./api";

export const getConversations = async () => {
  const response = await API.get("/conversations");
  return response.data;
};

export const createConversation = async (specialist) => {
  const response = await API.post("/conversations", { specialist });
  return response.data;
};

export const getConversation = async (conversationId) => {
  const response = await API.get(`/conversations/${conversationId}`);
  return response.data;
};

export const deleteConversation = async (conversationId) => {
  const response = await API.delete(`/conversations/${conversationId}`);
  return response.data;
};
