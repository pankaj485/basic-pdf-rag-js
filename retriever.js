import OpenAI from "openai";
import { vectorStore } from "./utils/indexing.js";

const queryUserInput = async (userQuery) => {
  const retriever = vectorStore.asRetriever({ k: 10 });
  const results = await retriever.invoke(userQuery);
  const systemContext = results
    .map((_) =>
      JSON.stringify({
        pageConent: _.pageContent,
        pageNum: _.metadata?.loc?.pageNumber,
      }),
    )
    .join("\n\n");

  const SYSTEM_PROMPT = `
    You are an expert in answering user query based on the provided conext. Do not answer anything beyond the available context. 
    If anyhting falls beyond the available context, respond with "I can't answer that" as fallback response. 
    Always respond in plain text format and remove any special characters included in your response 
    User Documents: ${systemContext}
  `;

  const openAI = new OpenAI();

  const { choices } = await openAI.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      {
        role: "user",
        content: userQuery,
      },
    ],
  });

  const aiResponse = choices[0].message.content;

  console.log("\n::: System Context: ", systemContext, "\n\n");
  console.log("\n::: User Query: ", userQuery, "\n\n");
  console.log("\n::: Response: ", aiResponse, "\n\n");
};

export { queryUserInput };
