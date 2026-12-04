
export default {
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

    try {
      const { message } = await request.json();

      if (!message) {
        return Response.json(
          { error: "Message is required" },
          { status: 400, headers }
        );
      }

      console.log("INPUT:", message);

      const result = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct-fast",
        {
          messages: [
            {
              role: "system",
              content: "You are a product feedback analyst. Generate one short, actionable website improvement suggestion. Return only one sentence."
            },
            {
              role: "user",
              content: message
            }
          ],
          max_tokens: 80,
          temperature: 0.2
        }
      );

      console.log("AI RESULT:", JSON.stringify(result));

      const suggestion = result?.response?.trim();

      if (!suggestion) {
        throw new Error(
          "Empty AI response: " + JSON.stringify(result)
        );
      }

      return Response.json(
        { response: suggestion },
        { headers }
      );

    } catch (error) {
      console.error("WORKER FAILURE:", error);

      return Response.json(
        {
          error: error.message || String(error)
        },
        { status: 500, headers }
      );
    }
  }
};
