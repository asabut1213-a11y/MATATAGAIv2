
import { GoogleGenAI, Type, Chat } from "@google/genai";
import { LessonPlan, LessonDuration, InstructionalModel, AssessmentConfig, LessonPlanType } from "../types";

// Initialize the Google GenAI client
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error("VITE_GEMINI_API_KEY is not defined");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });


// Chat instance for the assistant
let activeChat: Chat | null = null;

export const sendChatMessage = async (message: string) => {
  if (!activeChat) {
    activeChat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `You are an expert pedagogical consultant specializing in the Philippine DepEd MATATAG Curriculum. 
        Your goal is to help teachers refine their lesson plans, understand learning competencies, and suggest creative teaching strategies.
        Keep responses professional, encouraging, and concise. Refer to DepEd standards where applicable.`,
        temperature: 0.8,
      },
    });
  }

  const response = await activeChat.sendMessage({ message });
  return response.text;
};

export const generateLessonPlan = async (inputs: {
  lessonPlanType: LessonPlanType;
  gradeLevel: string;
  subject: string;
  topic: string;
  quarter: string;
  week: string;
  duration: LessonDuration;
  instructionalModel: InstructionalModel;
  assessmentConfig: AssessmentConfig;
  additionalContext?: string;
}): Promise<LessonPlan> => {
  // Use gemini-3-flash-preview for high-speed structured content generation
  const model = 'gemini-3-flash-preview';
  
  let procedureInstruction = '';
  
  if (inputs.instructionalModel === '5E Model') {
    procedureInstruction = `For III. TEACHING AND LEARNING PROCEDURE, follow the 5E Instructional Model. 
    CRITICAL: YOU MUST PROVIDE DETAILED, SUBSTANTIAL CONTENT FOR EVERY SINGLE STAGE. DO NOT LEAVE ANY PART BLANK OR GENERIC.
       a. Engage: Activating prior knowledge and capturing interest.
       b. Explore: Hands-on inquiry and investigation.
       c. Explain: Conceptualization and explicitation of the new skill/topic.
       d. Elaborate: Deepening and applying understanding to new contexts.
       e. Evaluate: Assessment of learning within the procedure.`;
  } else if (inputs.instructionalModel === '4As Model') {
    procedureInstruction = `For III. TEACHING AND LEARNING PROCEDURE, follow the 4As Instructional Model. 
    CRITICAL: YOU MUST PROVIDE DETAILED, SUBSTANTIAL CONTENT FOR EVERY SINGLE STAGE. DO NOT LEAVE ANY PART BLANK OR GENERIC.
       a. Activity: Interactive/hands-on activity to start the lesson.
       b. Analysis: Processing and analyzing the activity to draw out observations.
       c. Abstraction: Formulating generalizations, teaching the main concepts.
       d. Application: Providing exercises or real-life situations where learners apply the knowledge.`;
  } else {
    procedureInstruction = `For III. TEACHING AND LEARNING PROCEDURE, strictly follow these MATATAG components. 
    CRITICAL: YOU MUST PROVIDE DETAILED, SUBSTANTIAL CONTENT FOR EVERY SINGLE SUB-SECTION BELOW. DO NOT LEAVE ANY PART BLANK.
       A. Activating Prior Knowledge: Describe what learners do and what learners know. This activity must be a Short Review or a Feedback activity.
       B. Establishing Lesson Purpose: Prepare learners for the lesson and provide necessary language. 
          MANDATORY: Include detailed content for: a. Lesson Purpose, and b. Unlocking Content Vocabulary.
       C. Developing and Deepening Understanding: THIS IS THE CORE OF THE LESSON. YOU MUST PROVIDE EXTENSIVE AND PRACTICAL CONTENT FOR:
          a. Explicitation: Clear, direct instruction of the concept.
          b. Worked Example: A step-by-step demonstration or pedagogical model.
          c. Lesson Activity: A structured, collaborative task for students.
       D. Making Generalization: Synthesize learning.
          MANDATORY: Include content for: a. Learners’ Takeaways, and b. Reflection on Learning.`;
  }

  // Define Writing Style Instructions
  let styleInstruction = '';
  switch (inputs.lessonPlanType) {
    case 'Detailed Lesson Plan':
      styleInstruction = `WRITING STYLE: DETAILED LESSON PLAN (DLP).
      - Write in FULL NARRATIVE FORM with complete sentences.
      - In the Procedures section, you MUST explicitly script Teacher vs. Learner interactions (e.g., "Teacher asks...", "Learners answer...").
      - Provide granular, step-by-step instructions including transition statements.
      - Tone: Formal, instructional, and descriptive.`;
      break;
    case 'Semi-Detailed Lesson Plan':
      styleInstruction = `WRITING STYLE: SEMI-DETAILED LESSON PLAN.
      - Use BULLET POINTS, outlines, and short paragraphs.
      - Do NOT use scripted dialogue.
      - Focus on key instructional actions, main questions, and general learner activities.
      - Tone: Direct and outline-based.`;
      break;
    case 'Daily Lesson Log':
      styleInstruction = `WRITING STYLE: DAILY LESSON LOG (DLL).
      - Use ONLY keywords, short phrases, or concise bulleted lists.
      - Do NOT use complete sentences or paragraphs.
      - Be extremely concise and schematic (e.g., "Review prev. lesson", "Show video clip", "Group activity: Charting").
      - Tone: Telegraphic and functional.`;
      break;
  }

  const assessmentInstruction = `For IV. EVALUATING LEARNING: FORMATIVE ASSESSMENT, generate exactly ${inputs.assessmentConfig.itemCount} items in a highly structured, professional QUIZ format. 
  The quiz must consist of: ${inputs.assessmentConfig.questionTypes.join(', ')}.

  VISUAL FORMATTING RULES:
  1. Start with a clear Title: "QUIZ: ${inputs.topic.toUpperCase()}".
  2. Spacing: Use a double newline between EVERY question block for clear separation.
  3. Multiple Choice: 
     - Question on one line.
     - Each option (a, b, c, d) MUST be on its own line, indented with three spaces.
  4. True or False:
     - Question on one line.
     - Followed by "Answer: ___________".
  5. Short Answer: 
     - Question on one line.
     - Followed by "Answer: ___________________________________".
  6. Essay: 
     - Clear prompt/question.
     - Followed by at least 4 lines of underscores (______________________) to signify writing space.
  7. Answer Key: Include a distinct section at the very end labeled "--- ANSWER KEY ---" with numbered answers corresponding to the questions.
  8. Language: Use academic language appropriate for ${inputs.gradeLevel} and ${inputs.subject}.`;

  const prompt = `
    Generate a professional lesson plan strictly aligned with the DepEd MATATAG Curriculum.
    
    Parameters:
    - Type: ${inputs.lessonPlanType}
    - Grade Level: ${inputs.gradeLevel}
    - Subject: ${inputs.subject}
    - Topic: ${inputs.topic}
    - Quarter: ${inputs.quarter}
    - Week: ${inputs.week}
    - Duration: ${inputs.duration}
    - Instructional Model: ${inputs.instructionalModel}
    ${inputs.additionalContext ? `- Context: ${inputs.additionalContext}` : ''}

    ${styleInstruction}

    Structure Requirement:
    I. CURRICULUM CONTENT, STANDARDS, AND LESSON COMPETENCIES
    A. Content Standard: key concepts and skills covered in the quarter.
    B. Performance Standards: evidence of performance expected by the end of the quarter.
    C. Learning Competencies and Objectives: unpacked target competencies for the quarter.
    D. Content: enumerate key ideas/skills, topics, and subtopics.
    E. Integration: connect the lesson within and across learning areas.

    II. LEARNING RESOURCES: list teaching and learning resources used.

    III. TEACHING AND LEARNING PROCEDURE
    ${procedureInstruction}

    IV. EVALUATING LEARNING: FORMATIVE ASSESSMENT AND TEACHER'S REFLECTION
    ${assessmentInstruction}
    B. Teacher's Reflection: Provide reflective placeholders for learner stats, strategies, difficulties, and innovation.

    EXTRA FEATURE:
    V. JADE'S CREATIVE SPARK: Provide a unique, high-engagement, and creative integration idea or localized activity designed specifically for this lesson by Jade N. Bucatcat. This should be a 'out-of-the-box' pedagogical strategy.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      temperature: 0.7,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          lessonPlanType: { type: Type.STRING },
          gradeLevel: { type: Type.STRING },
          subject: { type: Type.STRING },
          quarter: { type: Type.STRING },
          week: { type: Type.STRING },
          topic: { type: Type.STRING },
          duration: { type: Type.STRING },
          instructionalModel: { type: Type.STRING },
          assessmentConfig: {
            type: Type.OBJECT,
            properties: {
              itemCount: { type: Type.INTEGER },
              questionTypes: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["itemCount", "questionTypes"]
          },
          curriculumContent: {
            type: Type.OBJECT,
            properties: {
              contentStandards: { type: Type.STRING },
              performanceStandards: { type: Type.STRING },
              learningCompetencies: { type: Type.ARRAY, items: { type: Type.STRING } },
              learningObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },
              contentDetails: { type: Type.STRING },
              integration: { type: Type.STRING },
            },
            required: ["contentStandards", "performanceStandards", "learningCompetencies", "learningObjectives", "contentDetails", "integration"]
          },
          learningResources: {
            type: Type.OBJECT,
            properties: {
              references: { type: Type.ARRAY, items: { type: Type.STRING } },
              materials: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["references", "materials"]
          },
          procedures: {
            type: Type.OBJECT,
            properties: {
              activatingPriorKnowledge: { type: Type.STRING },
              establishingPurpose: {
                type: Type.OBJECT,
                properties: {
                  lessonPurpose: { type: Type.STRING },
                  vocabulary: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["lessonPurpose", "vocabulary"]
              },
              developingDeepening: {
                type: Type.OBJECT,
                properties: {
                  explicitation: { type: Type.STRING },
                  workedExample: { type: Type.STRING },
                  lessonActivity: { type: Type.STRING },
                },
                required: ["explicitation", "workedExample", "lessonActivity"]
              },
              makingGeneralization: {
                type: Type.OBJECT,
                properties: {
                  takeaways: { type: Type.STRING },
                  reflectionOnLearning: { type: Type.STRING },
                },
                required: ["takeaways", "reflectionOnLearning"]
              },
              fiveE: {
                type: Type.OBJECT,
                properties: {
                  engage: { type: Type.STRING },
                  explore: { type: Type.STRING },
                  explain: { type: Type.STRING },
                  elaborate: { type: Type.STRING },
                  evaluate: { type: Type.STRING },
                }
              },
              fourAs: {
                type: Type.OBJECT,
                properties: {
                  activity: { type: Type.STRING },
                  analysis: { type: Type.STRING },
                  abstraction: { type: Type.STRING },
                  application: { type: Type.STRING },
                }
              }
            },
            required: ["establishingPurpose", "developingDeepening", "makingGeneralization"]
          },
          evaluatingLearning: {
            type: Type.OBJECT,
            properties: {
              assessment: { type: Type.STRING },
              teacherReflection: {
                type: Type.OBJECT,
                properties: {
                  learnerStats: { type: Type.STRING },
                  strategies: { type: Type.STRING },
                  difficulties: { type: Type.STRING },
                  innovation: { type: Type.STRING },
                },
                required: ["learnerStats", "strategies", "difficulties", "innovation"]
              }
            },
            required: ["assessment", "teacherReflection"]
          },
          jadeCreativeIdea: { type: Type.STRING }
        },
        required: ["lessonPlanType", "gradeLevel", "subject", "topic", "duration", "instructionalModel", "assessmentConfig", "curriculumContent", "learningResources", "procedures", "evaluatingLearning", "jadeCreativeIdea"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text) as LessonPlan;
};
