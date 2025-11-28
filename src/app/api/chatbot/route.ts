import { routeErrorHandler } from "@/lib/api-error-handler";
import { formatErrorResponse, formatResponse } from "@/lib/api-response";
import { auth } from "@/lib/auth";
import { createAgent } from "langchain";

import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import {
  checkProductAvailability,
  getProductDetails,
  getUserLastMonthCost,
  getUserOrderCountByRange,
  getUserOrderDetailsByRange,
  getUserOrderItemsByRange,
  getUserOrdersByRangeAndStatus,
  getUserSpentAmountByRange,
  getUserTotalMoneyByRange,
  searchProducts,
} from "@/app/api/chatbot/agent-functions";

export async function POST(request: Request) {
  try {
    const loginUser = await auth();
    // If only authenticated users can chat
    if (!loginUser) {
      return formatErrorResponse(
        "You must be logged in to use the chatbot",
        401,
      );
    }

    const body = await request.json();
    const userMessage = body?.message;

    if (!userMessage || typeof userMessage !== "string") {
      return formatErrorResponse("Invalid message input", 400);
    }
    const llm = new ChatGoogleGenerativeAI({
      model: "gemini-2.5-pro",
      temperature: 0,
      maxRetries: 2,
    });
    // const getWeather = tool(
    //   ({ location }) => `Weather in ${location}: Sunny, 72°F`,
    //   {
    //     name: "get_weather",
    //     description: "Get weather information for a location",
    //     schema: z.object({
    //       location: z.string().describe("The location to get weather for"),
    //     }),
    //   },
    // );
    const agent = createAgent({
      model: llm,
      tools: [
        getUserOrdersByRangeAndStatus,
        getUserOrderCountByRange,
        getUserTotalMoneyByRange,
        checkProductAvailability,
        getProductDetails,
        getUserLastMonthCost,
        getUserSpentAmountByRange,
        getUserOrderItemsByRange,
        searchProducts,
        getUserOrderDetailsByRange,
      ],
    });
    const aiMsg = await agent.invoke({
      messages: [{ role: "user", content: userMessage }],
    });
    const finalReply = aiMsg.messages.at(-1)?.content;
    console.log(
      `Ai Message`,
      JSON.stringify(
        { finalReply, last: aiMsg.messages.at(-1), full: aiMsg.messages },
        null,
        2,
      ),
    );
    return formatResponse(
      { reply: finalReply },
      "Chatbot replied successfully",
    );
  } catch (error) {
    console.log("Chatbot API Error:", error);
    return routeErrorHandler(error);
  }
}
