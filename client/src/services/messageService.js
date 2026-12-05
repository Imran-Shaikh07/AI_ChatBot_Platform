import API from "./api";

export const submitMessageFeedback = async (messageId, rating) => {
  const response = await API.patch(`/messages/${messageId}/feedback`, {
    rating,
  });
  return response.data;
};
