export interface ModelOption {
  id: string;
  name: string;
}

export const models: ModelOption[] = [
  {
    id: "google/gemini-2.5-flash-lite-preview-09-2025",
    name: "Gemini Flash Lite Preview 09-2025",
  },
  {
    id: "z-ai/glm-4.7",
    name: "GLM 4.7 (Dec '25)",
  },
  {
    id: "xiaomi/mimo-v2-flash:free",
    name: "Mimo v2 Flash Free",
  },
  {
    id: "xiaomi/mimo-v2-flash",
    name: "Mimo v2 Flash",
  },
  {
    id: "x-ai/grok-4.1-fast",
    name: "x-ai/grok-4.1-fast",
  },
  {
    id: "minimax/minimax-m2.1",
    name: "Minimax M2.1 (Dec '25)",
  },
  {
    id: "qwen/qwen3-next-80b-a3b-thinking",
    name: "Qwen 3 A3B Thinking",
  },
  {
    id: "qwen/qwen3-next-80b-a3b-instruct",
    name: "Qwen 3 A3B Instruct",
  },
  {
    id: "moonshotai/kimi-k2-0905",
    name: "Kimi K2 0905",
  },
];

export type OpenRouterModel =
  | "google/gemini-2.5-flash-lite-preview-09-2025"
  | "z-ai/glm-4.7"
  | "xiaomi/mimo-v2-flash:free"
  | "xiaomi/mimo-v2-flash"
  | "minimax/minimax-m2.1"
  | "qwen/qwen3-next-80b-a3b-thinking"
  | "qwen/qwen3-next-80b-a3b-instruct"
  | "moonshotai/kimi-k2-0905";

export async function openRouterChat(
  model: OpenRouterModel,
  messages: { role: string; content: string }[]
) {
  try {
    const response = await fetch("/api/openrouter", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages, model }),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch OpenRouter response");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("OpenRouter API error:", error);
    throw error;
  }
}

// Structured output for meal analysis
export interface MealAnalysisSchema {
  gut_friendliness_score: number; // 0-100
  potential_triggers: string[];
  benefits: string[];
  recommendations: string;
  fiber_content: "low" | "medium" | "high";
  inflammatory_risk: "low" | "medium" | "high";
}

export const mealAnalysisSchema = {
  type: "json_schema" as const,
  json_schema: {
    name: "meal_analysis",
    strict: true,
    schema: {
      type: "object",
      properties: {
        gut_friendliness_score: {
          type: "number",
          description: "Score from 0-100 indicating how gut-friendly this meal is",
        },
        potential_triggers: {
          type: "array",
          items: { type: "string" },
          description: "List of ingredients that might trigger digestive issues",
        },
        benefits: {
          type: "array",
          items: { type: "string" },
          description: "Health benefits of this meal for gut health",
        },
        recommendations: {
          type: "string",
          description: "Specific recommendations for improving this meal for gut health",
        },
        fiber_content: {
          type: "string",
          enum: ["low", "medium", "high"],
          description: "Estimated fiber content of the meal",
        },
        inflammatory_risk: {
          type: "string",
          enum: ["low", "medium", "high"],
          description: "Risk level of inflammation from this meal",
        },
      },
      required: [
        "gut_friendliness_score",
        "potential_triggers",
        "benefits",
        "recommendations",
        "fiber_content",
        "inflammatory_risk",
      ],
    },
  },
};

// Analyze a meal using structured outputs
export async function analyzeMeal(
  model: OpenRouterModel,
  mealDescription: string,
  userMotility?: string
): Promise<MealAnalysisSchema> {
  const messages = [
    {
      role: "system",
      content: `You are a gut health nutrition expert. Analyze meals and provide detailed assessments in JSON format. ${
        userMotility
          ? `The user has ${userMotility} motility. Adjust recommendations accordingly.`
          : ""
      }`,
    },
    {
      role: "user",
      content: `Analyze this meal: ${mealDescription}`,
    },
  ];

  try {
    const response = await fetch("/api/openrouter", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages,
        model,
        response_format: mealAnalysisSchema,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to analyze meal");
    }

    const data = await response.json();
    return JSON.parse(data.content) as MealAnalysisSchema;
  } catch (error) {
    console.error("Meal analysis error:", error);
    throw error;
  }
}

// Streaming chat for real-time responses
export async function* openRouterChatStream(
  model: OpenRouterModel,
  messages: { role: string; content: string }[]
) {
  const response = await fetch("/api/openrouter", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messages, model, stream: true }),
  });

  if (!response.ok) {
    throw new Error("Failed to start stream");
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("No reader available");

  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split("\n");

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6);
        if (data === "[DONE]") return;

        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) yield content;
        } catch (e) {
          // Ignore parse errors
        }
      }
    }
  }
}
