import os
import uuid
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from database import get_db
from models import Meeting, MeetingStatus
from config import settings
import logging
import traceback

logger = logging.getLogger(__name__)

router = APIRouter()

# Allowed file extensions and max file size
ALLOWED_EXTENSIONS = {'.mp3', '.mp4', '.wav', '.m4a'}
MAX_FILE_SIZE = 500 * 1024 * 1024  # 500MB

@router.post("/api/upload")
async def upload_file(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload audio/video file and start background processing
    Returns meeting_id for tracking progress
    """
    file_path = None
    meeting_id = None
    
    try:
        logger.info(f"📤 Upload request received: {file.filename}")
        
        # Validate file extension
        file_ext = os.path.splitext(file.filename)[1].lower()
        if file_ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file format. Allowed formats: {', '.join(ALLOWED_EXTENSIONS)}"
            )
        
        # Check file size
        file.file.seek(0, 2)
        file_size = file.file.tell()
        file.file.seek(0)
        
        logger.info(f"📊 File size: {file_size / (1024*1024):.2f} MB")
        
        if file_size > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail=f"File too large. Maximum size: {MAX_FILE_SIZE // (1024*1024)}MB"
            )
        
        # Generate unique meeting ID and file path
        meeting_id = str(uuid.uuid4())
        safe_filename = f"{meeting_id}_{file.filename}"
        file_path = os.path.join(settings.upload_dir, safe_filename)
        
        logger.info(f"🆔 Generated meeting ID: {meeting_id}")
        logger.info(f"📁 File will be saved to: {file_path}")
        
        # Ensure upload directory exists
        os.makedirs(settings.upload_dir, exist_ok=True)
        logger.info(f"✅ Upload directory verified: {settings.upload_dir}")
        
        # Save uploaded file
        try:
            logger.info(f"💾 Saving file to disk...")
            with open(file_path, "wb") as buffer:
                content = await file.read()
                buffer.write(content)
            logger.info(f"✅ File saved successfully: {len(content)} bytes")
        except Exception as e:
            logger.error(f"❌ Failed to save uploaded file: {str(e)}")
            logger.error(traceback.format_exc())
            raise HTTPException(status_code=500, detail=f"Failed to save uploaded file: {str(e)}")
        
        # Create meeting record in database
        try:
            logger.info(f"💾 Creating database record for meeting {meeting_id}...")
            
            # CRITICAL FIX: Use .value to get lowercase string "pending" instead of enum
            meeting = Meeting(
                id=meeting_id,
                filename=file.filename,
                file_path=file_path,
                status=MeetingStatus.PENDING.value  # Use .value to get "pending" string
            )
            
            logger.info(f"📊 Meeting status will be set to: '{meeting.status}'")
            
            db.add(meeting)
            db.commit()
            db.refresh(meeting)
            
            logger.info(f"✅ Meeting record created successfully: {meeting_id}")
            logger.info(f"📊 Meeting status in DB: {meeting.status}")
            
        except Exception as e:
            # Clean up uploaded file if database operation fails
            if file_path and os.path.exists(file_path):
                try:
                    os.remove(file_path)
                    logger.info(f"🗑️ Cleaned up file after DB error: {file_path}")
                except:
                    pass
            
            logger.error(f"❌ Failed to create meeting record: {str(e)}")
            logger.error(f"❌ Error type: {type(e).__name__}")
            logger.error(traceback.format_exc())
            
            if hasattr(e, 'orig'):
                logger.error(f"❌ Database original error: {e.orig}")
            
            raise HTTPException(status_code=500, detail=f"Failed to create meeting record: {str(e)}")
        
        # Start background processing
        try:
            logger.info(f"🚀 Queuing background processing task for meeting {meeting_id}")
            from services.processing_service import processing_service
            
            background_tasks.add_task(processing_service.process_meeting, meeting_id)
            
            logger.info(f"✅ Background task queued successfully")
        except Exception as e:
            logger.warning(f"⚠️ Failed to start background processing: {str(e)}")
            logger.warning(traceback.format_exc())
            logger.warning("Note: Processing service may not be available, but file is uploaded")
        
        logger.info(f"🎉 File uploaded successfully. Meeting ID: {meeting_id}")
        
        return {
            "meeting_id": meeting_id,
            "filename": file.filename,
            "status": "uploaded",
            "message": "File uploaded successfully. Processing started."
        }
        
    except HTTPException:
        raise
    except Exception as e:
        # Final cleanup
        if file_path and os.path.exists(file_path):
            try:
                os.remove(file_path)
                logger.info(f"🗑️ Cleaned up file after error: {file_path}")
            except:
                pass
        
        if meeting_id:
            try:
                meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
                if meeting:
                    db.delete(meeting)
                    db.commit()
                    logger.info(f"🗑️ Cleaned up meeting record after error: {meeting_id}")
            except:
                pass
        
        logger.error(f"❌ Unexpected error during upload: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")