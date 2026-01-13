
import pptxgen from "pptxgenjs";
import { LessonPlan } from "../types";

// Enhanced Color Palette matching the Web App
const COLORS = {
  SLATE_900: "0F172A",
  SLATE_800: "1E293B",
  SLATE_500: "64748B",
  SLATE_200: "E2E8F0",
  SLATE_50: "F8FAFC",
  
  BLUE_600: "2563EB",
  BLUE_100: "DBEAFE",
  
  INDIGO_600: "4F46E5",
  INDIGO_900: "312E81",
  
  ROSE_500: "F43F5E",
  ROSE_50: "FFF1F2",
  
  AMBER_400: "FBBF24",
  AMBER_50: "FFFBEB",
  
  TEAL_600: "0D9488",
  TEAL_50: "F0FDFA",
  
  WHITE: "FFFFFF",
};

export const exportToPPT = async (plan: LessonPlan) => {
  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_16x9";

  // --- 1. MASTER: TITLE SLIDE ---
  // A modern, split-screen or geometric design
  pptx.defineSlideMaster({
    title: "MASTER_TITLE",
    background: { color: COLORS.SLATE_50 },
    objects: [
      // Background Accent Shape (Diagonal)
      { rect: { x: 0, y: 0, w: "100%", h: "100%", fill: { color: COLORS.SLATE_50 } } },
      { rect: { x: 0, y: 0, w: "35%", h: "100%", fill: { color: COLORS.SLATE_900 } } },
      { rect: { x: "35%", y: 0, w: 0.15, h: "100%", fill: { color: COLORS.BLUE_600 } } },
      
      // Footer / Branding
      { text: { text: "DEPED MATATAG CURRICULUM", options: { x: 0.2, y: "90%", w: "30%", fontSize: 10, color: COLORS.SLATE_500, bold: true, charSpacing: 1.5 } } },
    ]
  });

  // --- 2. MASTER: CONTENT SLIDE ---
  // Clean, professional header with maximizing space
  pptx.defineSlideMaster({
    title: "MASTER_CONTENT",
    background: { color: COLORS.SLATE_50 },
    slideNumber: { x: "95%", y: "95%", fontSize: 9, color: COLORS.SLATE_500 },
    objects: [
      // Header Bar
      { rect: { x: 0.3, y: 0.3, w: "94%", h: 0.05, fill: { color: COLORS.BLUE_600 } } },
      // Breadcrumbs / Meta
      { text: { text: `${plan.subject} • Quarter ${plan.quarter.replace(/\D/g,'')} • Week ${plan.week}`.toUpperCase(), options: { x: 0.3, y: 0.1, w: "80%", fontSize: 9, color: COLORS.SLATE_500, bold: true } } },
      // Footer
      { text: { 
          text: "AI-generated draft. Review per DepEd Order guidelines.", 
          options: { x: 0, y: "96%", w: "100%", fontSize: 8, color: COLORS.SLATE_500, align: "center", italic: true } 
        } 
      },
    ],
  });

  // --- 3. MASTER: JADE'S SPARK ---
  // Dark, immersive, premium feel
  pptx.defineSlideMaster({
    title: "MASTER_SPARK",
    background: { color: COLORS.INDIGO_900 },
    objects: [
      // Abstract decorations
       { rect: { x: 0, y: 0, w: "100%", h: "100%", fill: { color: COLORS.INDIGO_900 } } },
       { rect: { x: "85%", y: "-10%", w: 4, h: 4, fill: { color: COLORS.INDIGO_600 }, line: { color: COLORS.BLUE_600, width: 0 } } },
       { rect: { x: "-10%", y: "85%", w: 3, h: 3, fill: { color: COLORS.ROSE_500, transparency: 50 }, line: { color: COLORS.ROSE_500, width: 0 } } },
    ]
  });

  // ===========================================
  // SLIDE 1: TITLE
  // ===========================================
  const slide1 = pptx.addSlide({ masterName: "MASTER_TITLE" });
  
  // Left Side (Dark): Metadata
  slide1.addText("LESSON\nPLAN", { x: 0.4, y: 2.5, fontSize: 40, color: COLORS.WHITE, bold: true, fontFace: "Arial Black", align: 'left', lineSpacing: 40 });
  slide1.addText(plan.gradeLevel.toUpperCase(), { x: 0.4, y: 4.0, fontSize: 18, color: COLORS.BLUE_600, bold: true, charSpacing: 2 });
  
  // Right Side (Light): Topic
  slide1.addText(plan.topic, { x: 3.8, y: 2.2, w: "60%", fontSize: 36, color: COLORS.SLATE_900, bold: true, valign: 'top' });
  slide1.addShape(pptx.ShapeType.line, { x: 3.8, y: 3.8, w: 2.0, h: 0, line: { color: COLORS.ROSE_500, width: 3 } });
  
  // Chips for Duration & Model
  slide1.addShape(pptx.ShapeType.roundRect, { x: 3.8, y: 4.2, w: 1.8, h: 0.4, fill: { color: COLORS.SLATE_200 } });
  slide1.addText(plan.duration, { x: 3.8, y: 4.2, w: 1.8, h: 0.4, fontSize: 10, color: COLORS.SLATE_800, align: 'center' });
  
  slide1.addShape(pptx.ShapeType.roundRect, { x: 5.8, y: 4.2, w: 2.5, h: 0.4, fill: { color: COLORS.SLATE_200 } });
  slide1.addText(plan.instructionalModel, { x: 5.8, y: 4.2, w: 2.5, h: 0.4, fontSize: 10, color: COLORS.SLATE_800, align: 'center' });


  // ===========================================
  // SLIDE 2: OBJECTIVES
  // ===========================================
  const slide2 = pptx.addSlide({ masterName: "MASTER_CONTENT" });
  slide2.addText("Learning Objectives", { x: 0.3, y: 0.5, fontSize: 24, bold: true, color: COLORS.SLATE_900 });

  // Use a 'Card' layout for objectives
  const startY = 1.2;
  plan.curriculumContent.learningObjectives.forEach((obj, index) => {
    const yPos = startY + (index * 1.1);
    if (yPos > 6.5) return; // Prevent overflow

    // Bullet Circle
    slide2.addShape(pptx.ShapeType.ellipse, { x: 0.5, y: yPos + 0.1, w: 0.4, h: 0.4, fill: { color: COLORS.BLUE_600 } });
    slide2.addText((index + 1).toString(), { x: 0.5, y: yPos + 0.1, w: 0.4, h: 0.4, fontSize: 12, color: COLORS.WHITE, align: 'center', bold: true });

    // Text Card
    slide2.addShape(pptx.ShapeType.roundRect, { x: 1.1, y: yPos, w: 8.5, h: 0.9, fill: { color: COLORS.WHITE }, line: { color: COLORS.SLATE_200 }, shadow: { type: 'outer', color: COLORS.SLATE_200 } });
    slide2.addText(obj, { x: 1.3, y: yPos, w: 8.1, h: 0.9, fontSize: 14, color: COLORS.SLATE_800, valign: 'middle' });
  });

  // ===========================================
  // SLIDE 3+: PROCEDURES
  // ===========================================

  if (plan.instructionalModel === 'MATATAG Standard') {
      
      // -- PURPOSE --
      const s3 = pptx.addSlide({ masterName: "MASTER_CONTENT" });
      s3.addText("Establishing Purpose", { x: 0.3, y: 0.5, fontSize: 24, bold: true, color: COLORS.SLATE_900 });

      // Left: Lesson Purpose
      s3.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.3, w: 4.5, h: 5.0, fill: { color: COLORS.WHITE }, line: { color: COLORS.BLUE_100, width: 2 } });
      s3.addText("LESSON GOAL", { x: 0.7, y: 1.5, fontSize: 12, bold: true, color: COLORS.BLUE_600, charSpacing: 1 });
      s3.addText(plan.procedures.establishingPurpose?.lessonPurpose || '', { x: 0.7, y: 1.8, w: 4.1, fontSize: 16, color: COLORS.SLATE_800 });

      // Right: Vocabulary (Bubbles)
      s3.addText("KEY VOCABULARY", { x: 5.3, y: 1.5, fontSize: 12, bold: true, color: COLORS.ROSE_500, charSpacing: 1 });
      (plan.procedures.establishingPurpose?.vocabulary || []).forEach((vocab, i) => {
         const vY = 1.8 + (i * 0.8);
         s3.addShape(pptx.ShapeType.roundRect, { x: 5.3, y: vY, w: 4.0, h: 0.6, fill: { color: COLORS.ROSE_50 }, line: { color: COLORS.ROSE_500 } });
         s3.addText(vocab, { x: 5.3, y: vY, w: 4.0, h: 0.6, fontSize: 14, color: COLORS.SLATE_800, align: 'center', bold: true });
      });

      // -- DEEPENING --
      const s4 = pptx.addSlide({ masterName: "MASTER_CONTENT" });
      s4.addText("Developing Understanding", { x: 0.3, y: 0.5, fontSize: 24, bold: true, color: COLORS.SLATE_900 });

      // Top: Explicitation
      s4.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.3, w: 9.0, h: 2.5, fill: { color: COLORS.TEAL_50 }, line: { color: COLORS.TEAL_600 } });
      s4.addText("EXPLICITATION", { x: 0.7, y: 1.5, fontSize: 12, bold: true, color: COLORS.TEAL_600 });
      s4.addText(plan.procedures.developingDeepening?.explicitation || '', { x: 0.7, y: 1.8, w: 8.6, h: 1.8, fontSize: 12, color: COLORS.SLATE_800 });

      // Bottom Left: Worked Example
      s4.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 4.0, w: 4.4, h: 2.5, fill: { color: COLORS.AMBER_50 }, line: { color: COLORS.AMBER_400 } });
      s4.addText("WORKED EXAMPLE", { x: 0.7, y: 4.2, fontSize: 12, bold: true, color: COLORS.AMBER_400 });
      s4.addText(plan.procedures.developingDeepening?.workedExample || '', { x: 0.7, y: 4.5, w: 4.0, h: 1.8, fontSize: 11, color: COLORS.SLATE_800 });

      // Bottom Right: Activity
      s4.addShape(pptx.ShapeType.roundRect, { x: 5.1, y: 4.0, w: 4.4, h: 2.5, fill: { color: COLORS.BLUE_100 }, line: { color: COLORS.BLUE_600 } });
      s4.addText("ACTIVITY", { x: 5.3, y: 4.2, fontSize: 12, bold: true, color: COLORS.BLUE_600 });
      s4.addText(plan.procedures.developingDeepening?.lessonActivity || '', { x: 5.3, y: 4.5, w: 4.0, h: 1.8, fontSize: 11, color: COLORS.SLATE_800 });

      // -- GENERALIZATION --
      const s5 = pptx.addSlide({ masterName: "MASTER_CONTENT" });
      s5.addText("Making Generalizations", { x: 0.3, y: 0.5, fontSize: 24, bold: true, color: COLORS.SLATE_900 });
      
      // Quote style for Takeaways
      s5.addShape(pptx.ShapeType.rect, { x: 1.0, y: 1.5, w: 8.0, h: 2.0, fill: { color: COLORS.SLATE_50 } });
      s5.addText("“", { x: 0.5, y: 1.5, fontSize: 60, color: COLORS.SLATE_200 });
      s5.addText(plan.procedures.makingGeneralization?.takeaways || '', { x: 1.5, y: 1.6, w: 7.0, fontSize: 16, color: COLORS.SLATE_800, italic: true });
      
      s5.addText("REFLECTION", { x: 1.0, y: 4.0, fontSize: 14, bold: true, color: COLORS.SLATE_500 });
      s5.addText(plan.procedures.makingGeneralization?.reflectionOnLearning || '', { x: 1.0, y: 4.3, w: 8.0, fontSize: 12, color: COLORS.SLATE_800 });
  } 
  else if (plan.instructionalModel === '5E Model' && plan.procedures.fiveE) {
     const phases = [
       { title: "ENGAGE", text: plan.procedures.fiveE.engage, color: COLORS.BLUE_600, bg: COLORS.BLUE_100 },
       { title: "EXPLORE", text: plan.procedures.fiveE.explore, color: COLORS.TEAL_600, bg: COLORS.TEAL_50 },
       { title: "EXPLAIN", text: plan.procedures.fiveE.explain, color: COLORS.AMBER_400, bg: COLORS.AMBER_50 },
       { title: "ELABORATE", text: plan.procedures.fiveE.elaborate, color: COLORS.INDIGO_600, bg: COLORS.SLATE_50 },
       { title: "EVALUATE", text: plan.procedures.fiveE.evaluate, color: COLORS.ROSE_500, bg: COLORS.ROSE_50 },
     ];

     phases.forEach((phase, i) => {
        if (i % 2 === 0) {
           const slide = pptx.addSlide({ masterName: "MASTER_CONTENT" });
           slide.addText(`5E: ${phase.title} & ${phases[i+1]?.title || '...'}`, { x: 0.3, y: 0.5, fontSize: 24, bold: true, color: COLORS.SLATE_900 });

           // Top Box
           slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.3, w: 9.0, h: 2.6, fill: { color: phase.bg }, line: { color: phase.color, width: 2 } });
           slide.addText(phase.title, { x: 0.7, y: 1.5, fontSize: 16, bold: true, color: phase.color });
           slide.addText(phase.text, { x: 0.7, y: 1.9, w: 8.6, h: 1.9, fontSize: 12, color: COLORS.SLATE_800 });

           // Bottom Box (if exists)
           if (phases[i+1]) {
             const next = phases[i+1];
             slide.addShape(pptx.ShapeType.rect, { x: 0.5, y: 4.1, w: 9.0, h: 2.6, fill: { color: next.bg }, line: { color: next.color, width: 2 } });
             slide.addText(next.title, { x: 0.7, y: 4.3, fontSize: 16, bold: true, color: next.color });
             slide.addText(next.text, { x: 0.7, y: 4.7, w: 8.6, h: 1.9, fontSize: 12, color: COLORS.SLATE_800 });
           }
        }
     });
  }
  else if (plan.instructionalModel === '4As Model' && plan.procedures.fourAs) {
     const phases = [
       { title: "ACTIVITY", text: plan.procedures.fourAs.activity, color: COLORS.BLUE_600, bg: COLORS.BLUE_100 },
       { title: "ANALYSIS", text: plan.procedures.fourAs.analysis, color: COLORS.AMBER_400, bg: COLORS.AMBER_50 },
       { title: "ABSTRACTION", text: plan.procedures.fourAs.abstraction, color: COLORS.TEAL_600, bg: COLORS.TEAL_50 },
       { title: "APPLICATION", text: plan.procedures.fourAs.application, color: COLORS.ROSE_500, bg: COLORS.ROSE_50 },
     ];

     // Slide 1: Activity & Analysis
     const s1 = pptx.addSlide({ masterName: "MASTER_CONTENT" });
     s1.addText("4As: Activity & Analysis", { x: 0.3, y: 0.5, fontSize: 24, bold: true, color: COLORS.SLATE_900 });
     
     s1.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.3, w: 4.4, h: 5.2, fill: { color: phases[0].bg }, line: { color: phases[0].color } });
     s1.addText(phases[0].title, { x: 0.7, y: 1.5, fontSize: 14, bold: true, color: phases[0].color });
     s1.addText(phases[0].text, { x: 0.7, y: 1.8, w: 4.0, fontSize: 12 });

     s1.addShape(pptx.ShapeType.rect, { x: 5.1, y: 1.3, w: 4.4, h: 5.2, fill: { color: phases[1].bg }, line: { color: phases[1].color } });
     s1.addText(phases[1].title, { x: 5.3, y: 1.5, fontSize: 14, bold: true, color: phases[1].color });
     s1.addText(phases[1].text, { x: 5.3, y: 1.8, w: 4.0, fontSize: 12 });

     // Slide 2: Abstraction & Application
     const s2 = pptx.addSlide({ masterName: "MASTER_CONTENT" });
     s2.addText("4As: Abstraction & Application", { x: 0.3, y: 0.5, fontSize: 24, bold: true, color: COLORS.SLATE_900 });
     
     s2.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.3, w: 4.4, h: 5.2, fill: { color: phases[2].bg }, line: { color: phases[2].color } });
     s2.addText(phases[2].title, { x: 0.7, y: 1.5, fontSize: 14, bold: true, color: phases[2].color });
     s2.addText(phases[2].text, { x: 0.7, y: 1.8, w: 4.0, fontSize: 12 });

     s2.addShape(pptx.ShapeType.rect, { x: 5.1, y: 1.3, w: 4.4, h: 5.2, fill: { color: phases[3].bg }, line: { color: phases[3].color } });
     s2.addText(phases[3].title, { x: 5.3, y: 1.5, fontSize: 14, bold: true, color: phases[3].color });
     s2.addText(phases[3].text, { x: 5.3, y: 1.8, w: 4.0, fontSize: 12 });
  }

  // ===========================================
  // SLIDE: ASSESSMENT
  // ===========================================
  const sAssess = pptx.addSlide({ masterName: "MASTER_CONTENT" });
  sAssess.addText("Formative Assessment", { x: 0.3, y: 0.5, fontSize: 24, bold: true, color: COLORS.SLATE_900 });

  // Paper/Worksheet visual
  sAssess.addShape(pptx.ShapeType.rect, { x: 1.5, y: 1.3, w: 7.0, h: 5.2, fill: { color: COLORS.WHITE }, line: { color: COLORS.SLATE_200 }, shadow: { type: 'outer', color: COLORS.SLATE_200, angle: 45, blur: 10 } });
  
  // Hole punches visual
  sAssess.addShape(pptx.ShapeType.ellipse, { x: 1.7, y: 1.8, w: 0.15, h: 0.15, fill: { color: COLORS.SLATE_200 } });
  sAssess.addShape(pptx.ShapeType.ellipse, { x: 1.7, y: 3.8, w: 0.15, h: 0.15, fill: { color: COLORS.SLATE_200 } });
  sAssess.addShape(pptx.ShapeType.ellipse, { x: 1.7, y: 5.8, w: 0.15, h: 0.15, fill: { color: COLORS.SLATE_200 } });

  sAssess.addText(`QUIZ: ${plan.topic.substring(0,40)}...`, { x: 2.2, y: 1.6, w: 6.0, fontSize: 14, bold: true, align: 'center', color: COLORS.SLATE_900 });
  
  const shortAssess = plan.evaluatingLearning.assessment.length > 500 
     ? plan.evaluatingLearning.assessment.substring(0, 500) + "\n\n[Full assessment available in printed worksheet]" 
     : plan.evaluatingLearning.assessment;

  sAssess.addText(shortAssess, { x: 2.2, y: 2.0, w: 6.0, h: 4.0, fontSize: 10, color: COLORS.SLATE_800, lineSpacing: 16 });


  // ===========================================
  // SLIDE: JADE'S CREATIVE SPARK
  // ===========================================
  const sSpark = pptx.addSlide({ masterName: "MASTER_SPARK" });

  // Glowing Text Effect (Simulated with multiple text layers or bold colors)
  sSpark.addText("JADE'S CREATIVE SPARK", { 
    x: 0.5, y: 1.5, w: "90%", fontSize: 40, bold: true, color: COLORS.AMBER_400, align: "center", fontFace: "Arial Black", shadow: { type: 'outer', color: COLORS.AMBER_400, blur: 20, offset: 0, opacity: 0.6 } 
  });
  
  sSpark.addText("EXCLUSIVE INTEGRATION STRATEGY", { x: 0.5, y: 2.2, w: "90%", fontSize: 14, color: COLORS.BLUE_100, align: "center", charSpacing: 3 });

  // Content Container
  sSpark.addShape(pptx.ShapeType.roundRect, { x: 1.5, y: 2.8, w: 7.0, h: 3.5, fill: { color: COLORS.INDIGO_900 }, line: { color: COLORS.AMBER_400, width: 2 } });
  
  // Star decoration on the box
  sSpark.addShape(pptx.ShapeType.star5, { x: 1.2, y: 2.5, w: 0.6, h: 0.6, fill: { color: COLORS.AMBER_400 } });
  sSpark.addShape(pptx.ShapeType.star5, { x: 8.2, y: 6.0, w: 0.4, h: 0.4, fill: { color: COLORS.AMBER_400 } });

  sSpark.addText(plan.jadeCreativeIdea, { x: 1.8, y: 3.0, w: 6.4, h: 3.1, fontSize: 18, color: COLORS.WHITE, align: "center", valign: "middle", italic: true, lineSpacing: 28 });

  pptx.writeFile({ fileName: `${plan.topic.replace(/[^a-zA-Z0-9]/g, '_')}_MATATAG_Presentation.pptx` });
};
