# Summary route
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Meeting, Summary
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.get("/api/summary/{meeting_id}")
async def get_summary(meeting_id: str, db: Session = Depends(get_db)):
    """
    Get AI summary for a meeting
    Returns: {meeting_id, summary_text, key_points, action_items, created_at}
    """
    try:
        # Get meeting from database
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        
        if not meeting:
            raise HTTPException(status_code=404, detail="Meeting not found")
        
        # FIXED: Compare with string value instead of enum
        if meeting.status != "completed":
            raise HTTPException(
                status_code=400, 
                detail=f"Summary not available. Current status: {meeting.status}"
            )
        
        # Get summary from database
        summary = db.query(Summary).filter(Summary.meeting_id == meeting_id).first()
        
        if not summary:
            raise HTTPException(status_code=404, detail="Summary not found")
        
        return {
            "meeting_id": meeting_id,
            "summary_text": summary.summary_text,
            "key_points": summary.key_points,
            "action_items": summary.action_items,
            "created_at": summary.created_at.isoformat(),
            "filename": meeting.filename
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting summary for meeting {meeting_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")