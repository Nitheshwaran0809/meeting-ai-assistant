import os
from sqlalchemy.orm import Session
from models import Meeting, Transcript, Summary
from services.whisper_service import whisper_service
from services.groq_service import groq_service
from database import SessionLocal
from config import settings
import logging
import traceback

logger = logging.getLogger(__name__)

class ProcessingService:
    def __init__(self):
        pass
    
    def process_meeting(self, meeting_id: str):
        """
        Background processing pipeline for a meeting
        NOTE: This is NOT async - it's a synchronous background task
        """
        db = SessionLocal()
        try:
            logger.info(f"🚀 Starting background processing for meeting: {meeting_id}")
            
            # Get meeting from database
            meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
            if not meeting:
                logger.error(f"❌ Meeting not found: {meeting_id}")
                return
            
            logger.info(f"📁 Meeting found: {meeting.filename}")
            
            # Step 1: Update status to transcribing - FIXED: Use string directly
            meeting.status = "transcribing"
            db.commit()
            logger.info(f"✅ Status updated to: {meeting.status}")
            
            # Step 2: Transcribe audio using Whisper
            try:
                logger.info(f"🎤 Starting transcription...")
                transcription_result = whisper_service.transcribe_file(meeting.file_path)
                transcript_text = transcription_result["text"]
                word_count = transcription_result["word_count"]
                
                if not transcript_text.strip():
                    raise Exception("Transcription resulted in empty text")
                
                logger.info(f"✅ Transcription completed: {word_count} words")
                
            except Exception as e:
                logger.error(f"❌ Transcription failed: {str(e)}")
                logger.error(traceback.format_exc())
                meeting.status = "failed"
                meeting.error_message = f"Transcription failed: {str(e)}"
                db.commit()
                return
            
            # Step 3: Save transcript to database and file
            try:
                logger.info(f"💾 Saving transcript to database...")
                
                transcript = Transcript(
                    meeting_id=meeting_id,
                    full_text=transcript_text,
                    word_count=word_count
                )
                db.add(transcript)
                db.commit()
                
                # Save to text file
                transcript_dir = os.path.join(os.path.dirname(settings.upload_dir), "transcripts")
                os.makedirs(transcript_dir, exist_ok=True)
                transcript_file_path = os.path.join(transcript_dir, f"{meeting_id}.txt")
                
                with open(transcript_file_path, 'w', encoding='utf-8') as f:
                    f.write(transcript_text)
                
                logger.info(f"✅ Transcript saved successfully")
                
            except Exception as e:
                logger.error(f"❌ Failed to save transcript: {str(e)}")
                logger.error(traceback.format_exc())
                meeting.status = "failed"
                meeting.error_message = f"Failed to save transcript: {str(e)}"
                db.commit()
                return
            
            # Step 4: Update status to summarizing
            meeting.status = "summarizing"
            db.commit()
            logger.info(f"✅ Status updated to: {meeting.status}")
            
            # Step 5: Generate summary using Groq
            try:
                logger.info(f"🤖 Generating AI summary...")
                summary_result = groq_service.generate_summary(transcript_text)
                logger.info(f"✅ Summary generated successfully")
                
            except Exception as e:
                logger.error(f"❌ Summary generation failed: {str(e)}")
                logger.error(traceback.format_exc())
                meeting.status = "failed"
                meeting.error_message = f"Summary generation failed: {str(e)}"
                db.commit()
                return
            
            # Step 6: Save summary to database
            try:
                logger.info(f"💾 Saving summary to database...")
                
                summary = Summary(
                    meeting_id=meeting_id,
                    summary_text=summary_result["summary"],
                    key_points=summary_result["key_points"],
                    action_items=summary_result["action_items"]
                )
                db.add(summary)
                db.commit()
                
                logger.info(f"✅ Summary saved successfully")
                
            except Exception as e:
                logger.error(f"❌ Failed to save summary: {str(e)}")
                logger.error(traceback.format_exc())
                meeting.status = "failed"
                meeting.error_message = f"Failed to save summary: {str(e)}"
                db.commit()
                return
            
            # Step 7: Update status to completed
            meeting.status = "completed"
            meeting.error_message = None
            db.commit()
            
            logger.info(f"🎉 Processing completed successfully for meeting: {meeting_id}")
            
        except Exception as e:
            logger.error(f"❌ Unexpected error processing meeting {meeting_id}: {str(e)}")
            logger.error(traceback.format_exc())
            try:
                meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
                if meeting:
                    meeting.status = "failed"
                    meeting.error_message = f"Unexpected error: {str(e)}"
                    db.commit()
            except Exception as db_error:
                logger.error(f"❌ Failed to update meeting status after error: {str(db_error)}")
        finally:
            db.close()
            logger.info(f"🔒 Database session closed for meeting: {meeting_id}")

# Service instance
processing_service = ProcessingService()