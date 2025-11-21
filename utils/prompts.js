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
  const { panelNumber, scene_description, character_details, art_style, textBlocks } = body;

  const tb =
    textBlocks?.map(
      (t) => `${t.bubbleType?.toUpperCase() || "SPEECH"} from ${t.role || "character"}: "${t.content || ""}"`
    )?.join(" | ") || "";

  return `
Children's comic illustration.

Panel: ${panelNumber}
Art Style: ${art_style}
Characters:
${character_details}

Scene to draw:
${scene_description}

Bubble text (DO NOT draw text, only leave visual space):
${tb}

Rules:
- No text in the image itself
- Leave empty space for speech / narration bubbles
- Use bright, friendly colors
`;
};
