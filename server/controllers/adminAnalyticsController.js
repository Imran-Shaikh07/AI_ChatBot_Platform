import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";

const getRecentDateRange = (now) => {
  const endDate = new Date(now);
  endDate.setUTCHours(0, 0, 0, 0);

  const startDate = new Date(endDate);
  startDate.setUTCDate(startDate.getUTCDate() - 6);

  const dateKeys = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startDate);
    date.setUTCDate(startDate.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });

  return { startDate, dateKeys };
};

const dateGroup = {
  $dateToString: {
    format: "%Y-%m-%d",
    date: "$createdAt",
    timezone: "UTC",
  },
};

export const getAdminAnalytics = async (req, res, next) => {
  try {
    const generatedAt = new Date();
    const { startDate, dateKeys } = getRecentDateRange(generatedAt);

    const [
      totalUsers,
      enabledAccounts,
      totalConversations,
      totalMessages,
      feedbackCounts,
      performanceResult,
      recentMessageActivity,
      recentConversationActivity,
      recentSignups,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      Conversation.countDocuments(),
      Message.countDocuments(),
      Message.aggregate([
        {
          $match: {
            "feedback.rating": {
              $in: ["positive", "negative"],
            },
          },
        },
        {
          $group: {
            _id: "$feedback.rating",
            count: { $sum: 1 },
          },
        },
      ]),
      Message.aggregate([
        {
          $match: {
            role: "assistant",
            generationDurationMs: { $type: "number", $gte: 0 },
          },
        },
        {
          $group: {
            _id: null,
            measuredResponses: { $sum: 1 },
            averageResponseTimeMs: { $avg: "$generationDurationMs" },
            averageFirstChunkLatencyMs: { $avg: "$firstChunkLatencyMs" },
            fastestResponseTimeMs: { $min: "$generationDurationMs" },
            slowestResponseTimeMs: { $max: "$generationDurationMs" },
          },
        },
      ]),
      Message.aggregate([
        {
          $match: {
            role: "user",
            createdAt: { $gte: startDate, $lte: generatedAt },
          },
        },
        {
          $facet: {
            daily: [
              {
                $group: {
                  _id: dateGroup,
                  count: { $sum: 1 },
                },
              },
            ],
            summary: [
              {
                $group: {
                  _id: null,
                  messages: { $sum: 1 },
                  users: { $addToSet: "$user" },
                },
              },
              {
                $project: {
                  _id: 0,
                  messages: 1,
                  activeUsers: { $size: "$users" },
                },
              },
            ],
          },
        },
      ]),
      Conversation.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: generatedAt },
          },
        },
        {
          $group: {
            _id: {
              date: dateGroup,
              specialist: "$specialist",
            },
            count: { $sum: 1 },
          },
        },
      ]),
      User.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: generatedAt },
          },
        },
        {
          $group: {
            _id: dateGroup,
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const feedback = feedbackCounts.reduce(
      (counts, item) => {
        counts[item._id] = item.count;
        return counts;
      },
      { positive: 0, negative: 0 }
    );

    const dailyActivityByDate = new Map(
      dateKeys.map((date) => [
        date,
        { date, userMessages: 0, conversations: 0, newUsers: 0 },
      ])
    );

    const messageActivity = recentMessageActivity[0] || {
      daily: [],
      summary: [],
    };

    for (const item of messageActivity.daily) {
      const day = dailyActivityByDate.get(item._id);
      if (day) day.userMessages = item.count;
    }

    const specialistCounts = new Map();
    for (const item of recentConversationActivity) {
      const { date, specialist } = item._id;
      const day = dailyActivityByDate.get(date);
      if (day) day.conversations += item.count;

      specialistCounts.set(
        specialist,
        (specialistCounts.get(specialist) || 0) + item.count
      );
    }

    for (const item of recentSignups) {
      const day = dailyActivityByDate.get(item._id);
      if (day) day.newUsers = item.count;
    }

    const dailyActivity = [...dailyActivityByDate.values()];
    const activeSummary = messageActivity.summary[0] || {
      messages: 0,
      activeUsers: 0,
    };
    const performance = performanceResult[0] || {};

    return res.status(200).json({
      success: true,
      analytics: {
        generatedAt: generatedAt.toISOString(),
        periodDays: dateKeys.length,
        users: {
          total: totalUsers,
          enabled: enabledAccounts,
          activeLast7Days: activeSummary.activeUsers,
          newLast7Days: recentSignups.reduce(
            (total, item) => total + item.count,
            0
          ),
        },
        conversations: totalConversations,
        messages: totalMessages,
        engagement: {
          userMessagesLast7Days: activeSummary.messages,
          conversationsLast7Days: dailyActivity.reduce(
            (total, day) => total + day.conversations,
            0
          ),
          dailyActivity,
          specialistUsage: [...specialistCounts]
            .map(([specialist, count]) => ({ specialist, count }))
            .sort((left, right) => right.count - left.count),
        },
        performance: {
          measuredResponses: performance.measuredResponses || 0,
          averageResponseTimeMs: performance.averageResponseTimeMs ?? null,
          averageFirstChunkLatencyMs:
            performance.averageFirstChunkLatencyMs ?? null,
          fastestResponseTimeMs: performance.fastestResponseTimeMs ?? null,
          slowestResponseTimeMs: performance.slowestResponseTimeMs ?? null,
        },
        feedback,
      },
    });
  } catch (error) {
    return next(error);
  }
};
