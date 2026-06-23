export interface FeedbackPayload {
  category: string;
  subject: string;
  message: string;
}

export interface FeedbackResponse {
  success: boolean;
  message: string;
}

export const feedbackService = {
  submitFeedback: async (payload: FeedbackPayload): Promise<FeedbackResponse> => {
    // Mock response simulating a POST /api/feedback request
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { success: true, message: 'Feedback submitted successfully.' };
  },
};
