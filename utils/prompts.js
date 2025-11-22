// backend/utils/prompts.js
export const buildStoryPrompt = (form) => {
  const {
    age_range,
    target_audience,
    book_type,
    story_type,
    num_characters,
    character_details,
    tone,
    pages,
    panels_per_page,
    art_style,
    language,
    special_instructions,
  } = form;

  return `
You are an expert ${language || "English"} children's comic writer.

Create a full comic story as a JSON array of panels.

Each panel must have exactly these fields:
[
  {
    "panel": 1,
    "scene_description": "Detailed visual description for the image generation",
    "textBlocks": [
      {
        "role": "narrator or character name",
        "content": "What they say or what the narration box shows",
        "bubbleType": "speech | thought | narration"
      }
    ]
  }
]

Requirements:
- Age range: ${age_range}
- Target audience: ${target_audience}
- Book type: ${book_type}
- Story type: ${story_type}
- Number of main characters: ${num_characters}
- Character details: ${character_details}
- Tone: ${tone}
- Total pages: ${pages}
- Panels per page: ${panels_per_page}
- Art style: ${art_style}
${special_instructions ? `- Special instructions: ${special_instructions}` : ""}

Rules:
- Output ONLY valid JSON.
- Do NOT wrap JSON in markdown.
- Do NOT add any explanations.
- Every element of the array MUST be a panel object as described above.
`;
};

export const buildImagePrompt = (body) => {
  const {
    panelNumber,
    scene_description,
    character_details,
    art_style,
    textBlocks,
  } = body;

  // Build text instructions for the AI to render in the image
  const textInstructions =
    textBlocks && textBlocks.length > 0
      ? textBlocks
          .map((block, idx) => {
            if (block.bubbleType === "narration") {
              return `- Yellow narration box at top with clear, bold text: "${block.content}"`;
            } else if (block.bubbleType === "thought") {
              return `- Cloud-shaped thought bubble near ${
                block.role || "character"
              } with text: "${block.content}"`;
            } else {
              return `- White speech bubble near ${
                block.role || "character"
              } with text: "${block.content}"`;
            }
          })
          .join("\n")
      : "- No text elements needed";

  return `
Create a vibrant ${art_style} children's comic book illustration for panel ${panelNumber}.

SCENE: ${scene_description}

CHARACTERS: ${character_details}

TEXT ELEMENTS TO DRAW IN THE IMAGE:
${textInstructions}

STYLE REQUIREMENTS:
- Professional ${art_style} comic book art style
- Bright, vibrant colors suitable for children
- Clear character expressions and body language
- Include speech bubbles, thought bubbles, or narration boxes as specified above
- Speech bubbles: White rounded rectangles with black borders and a small tail pointing to speaker
- Thought bubbles: Cloud-shaped white bubbles with small circles connecting to thinker
- Narration boxes: Yellow/amber rectangular boxes, typically at top of panel
- ALL TEXT must be CRYSTAL CLEAR, READABLE, and use a clean comic sans or comic book font
- Text should be bold, black, and large enough to read easily
- Make sure text is spelled EXACTLY as provided above
- Position text bubbles logically near the speaking/thinking characters
- Full illustration filling the entire frame
- No white empty spaces or placeholder boxes

CRITICAL TEXT RENDERING RULES:
1. Render ALL text EXACTLY as written above - do not change spelling or wording
2. Use clear, bold, BLACK text on white/yellow backgrounds
3. Make bubbles large enough to contain all text comfortably
4. Position bubbles so they don't cover character faces
5. Add proper comic-style bubble tails pointing to speakers
6. Ensure perfect spelling and legibility
`;
};
