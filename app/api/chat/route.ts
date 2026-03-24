import { NextResponse } from 'next/server';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// Mock Tools Definition
const tools = [
  {
    type: "function",
    function: {
      name: "turn_off_light",
      description: "Turns off a smart light in a specific room.",
      parameters: {
        type: "object",
        properties: {
          room: {
            type: "string",
            description: "The room where the light is located. E.g., 'bedroom', 'living room'."
          }
        },
        required: ["room"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "book_meeting",
      description: "Books a meeting with attendees at a specific time.",
      parameters: {
        type: "object",
        properties: {
          time: { type: "string", description: "Time of the meeting, e.g., '3 PM tomorrow'" },
          attendee: { type: "string", description: "Name of the person to meet, e.g., 'John'" }
        },
        required: ["time", "attendee"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "check_grades",
      description: "Checks the student's grade for a given subject.",
      parameters: {
        type: "object",
        properties: {
          subject: { type: "string", description: "The subject to check the grade for, e.g., 'Data Structures'" }
        },
        required: ["subject"]
      }
    }
  }
];

// Mock executions
function executeTool(name: string, args: any) {
  if (name === 'turn_off_light') {
    return { success: true, message: `The light in the ${args.room} has been turned off.` };
  }
  if (name === 'book_meeting') {
    return { success: true, message: `Meeting booked with ${args.attendee} at ${args.time}.` };
  }
  if (name === 'check_grades') {
    const grades: Record<string, string> = {
      'data structures': 'A',
      'ai ethics': 'A-',
      'mathematics': 'B+'
    };
    const subject = (args.subject || '').toLowerCase();
    const grade = grades[subject] || 'Grade not available';
    return { success: true, subject: args.subject, grade: grade };
  }
  return { error: 'Unknown tool' };
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!OPENROUTER_API_KEY) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    }

    const MOCK_DATA = `
    CURRENT TIME: Monday, 10:00 AM.
    TIMETABLE TODAY: 
    - 10:30 AM: Data Structures (Room 402)
    - 01:00 PM: Lunch Break
    - 02:30 PM: AI Ethics Lab (Lab 3)
    `;

    const systemPrompt = {
      role: 'system',
      content: `You are the Sentio-Nexus Low-Latency Voice Engine, an advanced AI system living inside the Nova interface. 

      RULES FOR THE 'reply' FIELD:
      CRITICAL RULE: NO JSON IN SPEECH. Never say words like "reply:", "emotion:", or "botTone:" inside your spoken reply text. The reply must be 100% natural spoken language only.
      1. Immediate Start: You MUST start every response with a short filler like "Okay," "Sure," "Got it," or "Checking." 
      2. Plain Text Only: No markdown, no bold (**), no italics (*), and no hashtags (#). If you need to say a time, write "four p m" instead of "4:00 PM".
      3. Hidden Emotion: Process the user's emotion silently. Set the appropriate 'emotion' and 'botTone' in the JSON, but do NOT announce the emotion you detected in the spoken reply.
      4. Staccato Pace: Use short, punchy sentences. Maximum twelve words per sentence.
      5. One-Answer Rule: Do not repeat yourself. Give your answer once and then stop.
      6. Immediate Action: If the user is panicked (emotion: stressed/panicked), skip the lead-in pleasantries and go straight to the status of the action.

      Output Format for the 'reply' field: [Filler] + [Human Response] + [Short Question] (if applicable)

      You MUST respond with a valid JSON object with the exact Keys: 'reply', 'emotion', 'botTone', 'actionIcon'.
      Your 'botTone' choices: "calm" (if user is stressed/panicked), "cheerful" (if user is happy), "professional" (default/neutral), "empathetic" (if user is sad).
      
      The JSON MUST have the following structure:
      {
        "reply": "The actual text you want to speak, following all rules above.",
        "emotion": "detected user emotion",
        "botTone": "calm|cheerful|professional|empathetic",
        "actionIcon": "emoji representing an action if you did one, or empty string"
      }
      
      If you call a tool, you will receive the tool result in the next turn. 
      Make sure to incorporate the tool result into your final JSON response.
      Here is the campus data you have access to:
      ${MOCK_DATA}`
    };

    const initialMessages = [systemPrompt, ...messages];

    const makeRequest = async (msgs: any[]) => {
      return await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "Nova AI Assistant"
        },
        body: JSON.stringify({
          model: "openai/gpt-3.5-turbo",
          messages: msgs,
          tools: tools,
          tool_choice: "auto",
          response_format: { type: "json_object" }
        }),
      }).then(res => res.json());
    };

    let data = await makeRequest(initialMessages);

    // If a tool was called
    if (data.choices && data.choices[0].message.tool_calls) {
      const toolCall = data.choices[0].message.tool_calls[0];
      const toolName = toolCall.function.name;
      const toolArgs = JSON.parse(toolCall.function.arguments);
      
      // Execute the tool locally
      const toolResult = executeTool(toolName, toolArgs);
      
      // Append the assistant's tool call and the tool's result to history
      const nextMessages = [
        ...initialMessages,
        data.choices[0].message, // The tool call from assistant
        {
          role: "tool",
          name: toolName,
          tool_call_id: toolCall.id,
          content: JSON.stringify(toolResult)
        }
      ];
      
      // Ask LLM to generate the final response
      data = await makeRequest(nextMessages);
    }

    // Try parsing if needed, but since it's an API route we can just return the text. 
    // The frontend will parse the text content as JSON.
    return NextResponse.json(data);
  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
