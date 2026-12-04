
const feedbackHandler = {
  async fetch(request, env) {
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405, headers }
      );
    }

    try {
      const { message } = await request.json();

      if (!message || typeof message !== "string") {
        return Response.json(
          { error: "Feedback message is required" },
          { status: 400, headers }
        );
      }

      const aiResponse = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct",
        {
          messages: [
            {
              role: "system",
              content: `You are a product feedback analyst.
              Convert user feedback into ONE clear, actionable
              website improvement suggestion.
              Keep it concise, meaningful and specific.
              Return only one sentence.
              Do not explain or add any extra text.`,
            },
            {
              role: "user",
              content: `Generate an improvement suggestion based on this feedback: ${message}`,
            },
          ],
          max_tokens: 80,
          temperature: 0.2,
        }
      );

      return Response.json(
        {
          response: aiResponse.response.trim(),
        },
        { headers }
      );

    } catch (error) {
      console.error("AI ERROR:", error);

      return Response.json(
        { error: "Failed to generate insight" },
        { status: 500, headers }
      );
    }
  },
};

export default feedbackHandler;
