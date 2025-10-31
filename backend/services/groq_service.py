import json
import time
from typing import Dict, Any, List
from groq import Groq
from config import settings
import logging

logger = logging.getLogger(__name__)

class GroqService:
    def __init__(self):
        self.client = Groq(api_key=settings.groq_api_key)
        self.model = "llama-3.1-8b-instant"
        self.temperature = 0.3
        self.max_retries = 3
    
    def generate_summary(self, transcript_text: str) -> Dict[str, Any]:
        """
        Generate AI summary from transcript using Groq
        Returns: {summary: str, key_points: List[str], action_items: List[Dict]}
        """
        prompt = f"""
Analyze this meeting transcript and return a JSON response with the following structure:
{{
    "summary": "A concise 2-3 paragraph summary of the meeting",
    "key_points": ["Key point 1", "Key point 2", "Key point 3"],
    "action_items": [
        {{"task": "Task description", "assignee": "Person name or 'Unassigned'", "priority": "High/Medium/Low"}}
    ]
}}

Meeting Transcript:
{transcript_text}

Important: Return ONLY valid JSON, no additional text or formatting.
"""
        
        for attempt in range(self.max_retries):
            try:
                logger.info(f"Generating summary (attempt {attempt + 1}/{self.max_retries})")
                
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=[
                        {
                            "role": "system",
                            "content": "You are an AI assistant that analyzes meeting transcripts and provides structured summaries. Always respond with valid JSON only."
                        },
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    temperature=self.temperature,
                    max_tokens=2000
                )
                
                # Extract response content
                content = response.choices[0].message.content.strip()
                
                # Try to parse JSON
                try:
                    result = json.loads(content)
                    
                    # Validate required fields
                    if not all(key in result for key in ["summary", "key_points", "action_items"]):
                        raise ValueError("Missing required fields in response")
                    
                    # Ensure key_points is a list
                    if not isinstance(result["key_points"], list):
                        result["key_points"] = []
                    
                    # Ensure action_items is a list and has proper structure
                    if not isinstance(result["action_items"], list):
                        result["action_items"] = []
                    
                    # Validate action items structure
                    for item in result["action_items"]:
                        if not isinstance(item, dict):
                            continue
                        if "task" not in item:
                            item["task"] = "Unknown task"
                        if "assignee" not in item:
                            item["assignee"] = "Unassigned"
                        if "priority" not in item:
                            item["priority"] = "Medium"
                    
                    logger.info("Summary generated successfully")
                    return result
                    
                except json.JSONDecodeError as e:
                    logger.warning(f"Failed to parse JSON response: {e}")
                    if attempt == self.max_retries - 1:
                        # Return a fallback response
                        return self._create_fallback_summary(transcript_text)
                    continue
                    
            except Exception as e:
                logger.error(f"Error calling Groq API (attempt {attempt + 1}): {str(e)}")
                if attempt == self.max_retries - 1:
                    raise Exception(f"Failed to generate summary after {self.max_retries} attempts: {str(e)}")
                
                # Wait before retry
                time.sleep(2 ** attempt)  # Exponential backoff
        
        # This should never be reached, but just in case
        return self._create_fallback_summary(transcript_text)
    
    def _create_fallback_summary(self, transcript_text: str) -> Dict[str, Any]:
        """Create a basic fallback summary when AI generation fails"""
        word_count = len(transcript_text.split())
        
        return {
            "summary": f"Meeting transcript processed with {word_count} words. AI summary generation encountered an error, but the full transcript is available for review.",
            "key_points": [
                "Full transcript available for detailed review",
                "AI processing encountered technical difficulties",
                "Manual review recommended for important details"
            ],
            "action_items": [
                {
                    "task": "Review full transcript for action items",
                    "assignee": "Unassigned",
                    "priority": "Medium"
                }
            ]
        }

# Service instance
groq_service = GroqService()
