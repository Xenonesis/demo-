export async function POST(request: Request) {
  try {
    const { timeframe, budget, distance, intensity, interests } = await request.json();
    
    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey) {
      console.error('OpenAI API key not configured');
      return Response.json({ 
        success: false, 
        error: 'OpenAI API key not configured. Please add your OpenAI API key to the .env file.' 
      }, { status: 500 });
    }

    // Create intensity-based modifiers for the prompt
    const intensityModifiers = {
      'Sane': 'safe, conventional, and well-established',
      'Adventurous': 'exciting but reasonable, with a bit of challenge',
      'Wild': 'unconventional, thrilling, and pushing boundaries',
      'Unhinged': 'completely wild, bizarre, and absolutely unforgettable - the kind of story people won\'t believe'
    };

    const intensityLevel = intensityModifiers[intensity] || intensityModifiers['Sane'];

    // Create a detailed prompt based on user preferences
    const prompt = `Generate a unique and exciting side quest based on these preferences:
    
Timeframe: ${timeframe}
Budget: ${budget}
Distance: ${distance}
Intensity Level: ${intensity} - Make this quest ${intensityLevel}
Interests: ${interests?.join(', ') || 'general adventure'}

Create a quest that is:
- Specific and actionable
- ${intensityLevel}
- Appropriate for the given timeframe and budget
- Suitable for the specified distance range
- Aligned with the user's interests
- Scaled to the ${intensity} intensity level

For intensity guidance:
- Sane: Normal activities anyone would do (visiting museums, local hikes, cooking classes)
- Adventurous: Fun challenges with mild risk (escape rooms, rock climbing, food challenges)
- Wild: Unusual experiences that push comfort zones (urban exploration, extreme sports, unusual competitions)
- Unhinged: Completely bizarre and memorable experiences (flash mobs, guerrilla art, absurd challenges, weird festivals)

You MUST respond with ONLY a valid JSON object with these exact fields:
{
  "title": "A compelling quest title that reflects the ${intensity} intensity level (max 60 characters)",
  "description": "A detailed description that explains what the quest involves, why it's interesting, and what the person will experience or learn. Make sure this matches the ${intensity} intensity level (150-300 words)",
  "location": "A specific type of location or area where this quest would take place",
  "type": "Safe, Spicy, or WTF based on the ${intensity} intensity level (Sane/Adventurous = Safe, Wild = Spicy, Unhinged = WTF)",
  "image_prompt": "A detailed description for generating an image that represents this quest (for use with image generation APIs)"
}

IMPORTANT: Respond with ONLY the JSON object. Do not include any other text, explanations, or formatting. The response must be valid JSON that can be parsed directly.`;

    console.log('Generating quest with params:', {
      timeframe,
      budget,
      distance,
      intensity,
      interests: interests || []
    });

    console.log('Sending request to OpenAI...');

    // Log the request for debugging
    console.log('OpenAI API Request:', {
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You are a creative quest designer...' },
        { role: 'user', content: prompt.substring(0, 100) + '...' } // Truncated for log readability
      ],
      temperature: intensity === 'Unhinged' ? 1.0 : intensity === 'Wild' ? 0.9 : 0.8,
      max_tokens: 800,
    });

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a creative quest designer who creates unique, engaging side quests for adventurous people. You excel at matching quest intensity to user preferences, from completely normal activities to absolutely wild experiences. You MUST respond with ONLY valid JSON - no additional text, explanations, or formatting.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: intensity === 'Unhinged' ? 1.0 : intensity === 'Wild' ? 0.9 : 0.8,
        max_tokens: 800,
      }),
    });

    console.log('API response status:', response.status);
    
    if (!response.ok) {
      console.error('OpenAI API error:', response.status, response.statusText);
      const errorText = await response.text();
      console.error('Error details:', errorText);
      
      // Check if we received HTML instead of JSON (common when API key is invalid)
      if (errorText.includes('<!DOCTYPE') || errorText.includes('<html>')) {
        console.error('Received HTML instead of JSON - likely an invalid API key');
        return Response.json({
          success: false,
          error: 'Invalid OpenAI API key. Please check your API key in the .env file.'
        }, { status: 401 });
      }
      
      return Response.json({
        success: false,
        error: `OpenAI API error: ${response.status} ${response.statusText}`
      }, { status: 500 });
    }

    // Log the raw response for debugging
    const rawResponseData = await response.text();
    console.log('Raw OpenAI response:', rawResponseData);
    
    // Parse the response
    let data;
    try {
      data = JSON.parse(rawResponseData);
      console.log('OpenAI response parsed successfully');
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return Response.json({
        success: false,
        error: 'Failed to parse OpenAI response',
        rawResponse: rawResponseData.substring(0, 500) // First 500 chars for debugging
      }, { status: 500 });
    }

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error('Invalid OpenAI response structure:', data);
      return Response.json({
        success: false,
        error: 'Invalid response from OpenAI API'
      }, { status: 500 });
    }

    const content = data.choices[0].message.content;
    console.log('Raw content from OpenAI:', content);

    if (!content) {
      return Response.json({
        success: false,
        error: 'Empty response from OpenAI'
      }, { status: 500 });
    }

    // Clean the content - remove any markdown formatting or extra text
    let cleanContent = content.trim();
    
    // Remove markdown code blocks if present
    if (cleanContent.startsWith('```json')) {
      cleanContent = cleanContent.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleanContent.startsWith('```')) {
      cleanContent = cleanContent.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    
    // Find JSON object boundaries
    const jsonStart = cleanContent.indexOf('{');
    const jsonEnd = cleanContent.lastIndexOf('}');
    
    if (jsonStart === -1 || jsonEnd === -1) {
      console.error('No JSON object found in response:', cleanContent);
      return Response.json({
        success: false,
        error: 'No valid JSON found in OpenAI response'
      }, { status: 500 });
    }
    
    const jsonString = cleanContent.substring(jsonStart, jsonEnd + 1);
    console.log('Extracted JSON string:', jsonString);

    let questData;
    try {
      questData = JSON.parse(jsonString);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Failed to parse:', jsonString);
      
      // Try to fix common JSON issues
      let fixedJson = jsonString
        .replace(/,\s*}/g, '}')  // Remove trailing commas
        .replace(/,\s*]/g, ']')  // Remove trailing commas in arrays
        .replace(/\n/g, ' ')     // Replace newlines with spaces
        .replace(/\r/g, '')      // Remove carriage returns
        .replace(/\t/g, ' ')     // Replace tabs with spaces
        .replace(/\\/g, '\\\\')  // Escape backslashes
        .replace(/"/g, '"')      // Replace smart quotes
        .replace(/"/g, '"')      // Replace smart quotes
        .replace(/'/g, "'");     // Replace smart quotes
      
      try {
        questData = JSON.parse(fixedJson);
        console.log('Successfully parsed fixed JSON');
      } catch (secondParseError) {
        console.error('Second JSON parse attempt failed:', secondParseError);
        return Response.json({
          success: false,
          error: 'Failed to parse quest data from OpenAI response',
          details: parseError.message,
          rawContent: content.substring(0, 500) // First 500 chars for debugging
        }, { status: 500 });
      }
    }

    // Validate required fields
    const requiredFields = ['title', 'description', 'location', 'type'];
    const missingFields = requiredFields.filter(field => !questData[field]);
    
    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      console.error('Quest data:', questData);
      return Response.json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      }, { status: 500 });
    }

    // Add the user preferences to the quest data
    const finalQuestData = {
      ...questData,
      timeframe,
      budget,
      distance,
      intensity,
    };

    console.log('Successfully generated quest:', finalQuestData);

    return Response.json({
      success: true,
      quest: finalQuestData
    });

  } catch (error) {
    console.error('Quest generation error:', error);
    return Response.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to generate quest',
        stack: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}