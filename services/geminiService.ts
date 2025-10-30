
import { GoogleGenAI, Type } from "@google/genai";
import { Roadmap, StepType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const roadmapSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "The overall title for the learning roadmap." },
    description: { type: Type.STRING, description: "A brief, encouraging overview of the learning journey." },
    modules: {
      type: Type.ARRAY,
      description: "A list of learning modules.",
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "The title of the module." },
          description: { type: Type.STRING, description: "A short summary of what this module covers." },
          steps: {
            type: Type.ARRAY,
            description: "A list of steps within the module (lessons, quizzes, or projects).",
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, enum: [StepType.LESSON, StepType.QUIZ, StepType.PROJECT], description: "The type of learning step." },
                title: { type: Type.STRING, description: "The title of the step." },
                description: { type: Type.STRING, description: "A brief description of the step's content or objective." },
              },
               required: ["type", "title", "description"],
            },
          },
        },
        required: ["title", "description", "steps"],
      },
    },
  },
  required: ["title", "description", "modules"],
};

const quizSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "The title of the quiz." },
        questions: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctAnswerIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING, description: "A brief explanation of why the correct answer is right."}
                },
                required: ["question", "options", "correctAnswerIndex", "explanation"]
            }
        }
    },
    required: ["title", "questions"]
};

export async function generateRoadmap(topic: string, goals: string, learningStyle: string): Promise<Roadmap> {
  const prompt = `
    Create a personalized learning roadmap for a user with the following details:
    - Topic: ${topic}
    - Learning Goals: ${goals}
    - Preferred Learning Style: ${learningStyle}

    The roadmap should be structured into logical modules, each containing a mix of lessons, quizzes, and hands-on projects.
    - Lessons should introduce new concepts.
    - Quizzes should test understanding of the lessons.
    - Projects should provide practical application of the learned skills.

    Generate a comprehensive yet approachable plan suitable for a beginner, but adaptable for someone with some knowledge.
    Ensure the roadmap flows logically from fundamental concepts to more advanced topics.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: roadmapSchema,
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as Roadmap;
  } catch (error) {
    console.error("Error generating roadmap:", error);
    throw new Error("Failed to generate learning roadmap. The model may have returned an invalid format.");
  }
}

export async function generateLessonContent(title: string, topic: string, learningStyle: string) {
    const prompt = `
    Generate the content for a lesson titled "${title}" on the broader topic of "${topic}".
    The user's preferred learning style is "${learningStyle}".
    
    Please provide:
    1. A detailed, clear, and easy-to-understand explanation of the topic. Use analogies if it helps. Structure the content with markdown for readability (headings, lists, bold text).
    2. A creative prompt for an AI image generator that visually represents the core concept of the lesson. The image should be helpful for a ${learningStyle} learner.
    
    Example response format:
    {
      "title": "${title}",
      "content": "# Core Concept\\n\\nThis is the detailed explanation...",
      "imagePrompt": "A futuristic cityscape representing the structure of a component-based framework."
    }
    `;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });

    try {
        // A simple regex approach to find the JSON block
        const jsonMatch = response.text.match(/```json\n([\s\S]*?)\n```|({[\s\S]*})/);
        if (jsonMatch && (jsonMatch[1] || jsonMatch[2])) {
          return JSON.parse(jsonMatch[1] || jsonMatch[2]);
        }
        // Fallback for when the model doesn't use markdown code blocks
        return JSON.parse(response.text);
    } catch(e) {
        // Fallback if JSON parsing fails
        return { title, content: response.text, imagePrompt: `A symbolic representation of ${title}` };
    }
}

export async function generateQuizContent(title: string, topic: string) {
    const prompt = `Create a 5-question multiple-choice quiz on the topic of "${title}", which is part of a larger course on "${topic}". Each question should have 4 options.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: quizSchema,
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
}

export async function generateImage(prompt: string): Promise<string> {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '16:9',
        },
    });

    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
}
