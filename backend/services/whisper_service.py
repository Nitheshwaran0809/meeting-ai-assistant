import whisper
import ffmpeg
import os
import tempfile
from typing import Dict, Any
from config import settings
import logging

logger = logging.getLogger(__name__)

class WhisperService:
    _instance = None
    _model = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(WhisperService, cls).__new__(cls)
        return cls._instance
    
    def __init__(self):
        if self._model is None:
            # Ensure FFmpeg is available in PATH for Whisper
            self._setup_ffmpeg_path()
            logger.info(f"Loading Whisper model: {settings.whisper_model}")
            self._model = whisper.load_model(settings.whisper_model)
            logger.info("Whisper model loaded successfully")
    
    def _setup_ffmpeg_path(self):
        """Ensure FFmpeg is available in PATH for Whisper's internal use"""
        import shutil
        
        # Check if ffmpeg is already in PATH
        if shutil.which('ffmpeg'):
            return
        
        # Find FFmpeg and add its directory to PATH
        possible_paths = [
            r"C:\Users\Win11\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.0-full_build\bin",
            r"C:\ffmpeg\bin",
            r"C:\Program Files\ffmpeg\bin"
        ]
        
        for path in possible_paths:
            ffmpeg_exe = os.path.join(path, "ffmpeg.exe")
            if os.path.exists(ffmpeg_exe):
                # Add to PATH environment variable
                current_path = os.environ.get('PATH', '')
                if path not in current_path:
                    os.environ['PATH'] = path + os.pathsep + current_path
                    logger.info(f"Added FFmpeg to PATH: {path}")
                break
    
    def extract_audio_from_video(self, video_path: str) -> str:
        """Extract audio from video file using ffmpeg"""
        try:
            # Check if ffmpeg is available - try multiple paths
            import shutil
            ffmpeg_path = None
            
            # Try system PATH first
            if shutil.which('ffmpeg'):
                ffmpeg_path = 'ffmpeg'
            else:
                # Try common installation paths
                possible_paths = [
                    r"C:\Users\Win11\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.0-full_build\bin\ffmpeg.exe",
                    r"C:\ffmpeg\bin\ffmpeg.exe",
                    r"C:\Program Files\ffmpeg\bin\ffmpeg.exe"
                ]
                
                for path in possible_paths:
                    if os.path.exists(path):
                        ffmpeg_path = path
                        break
            
            if not ffmpeg_path:
                raise Exception("FFmpeg is not installed or not found. Please install FFmpeg to process video files.")
            
            # Create temporary audio file
            temp_audio = tempfile.NamedTemporaryFile(delete=False, suffix='.wav')
            temp_audio.close()
            
            # Extract audio using ffmpeg with the found path
            import subprocess
            cmd = [
                ffmpeg_path,
                '-i', video_path,
                '-acodec', 'pcm_s16le',
                '-ac', '1',
                '-ar', '16000',
                '-y',  # overwrite output
                temp_audio.name
            ]
            
            result = subprocess.run(cmd, capture_output=True, text=True)
            if result.returncode != 0:
                raise Exception(f"FFmpeg failed: {result.stderr}")
            
            return temp_audio.name
        except Exception as e:
            logger.error(f"Error extracting audio from video: {str(e)}")
            raise Exception(f"Failed to extract audio: {str(e)}")
    
    def transcribe_file(self, file_path: str) -> Dict[str, Any]:
        """
        Transcribe audio/video file using Whisper
        Returns: {text: str, duration: float, word_count: int}
        """
        try:
            # Check if file exists
            if not os.path.exists(file_path):
                raise FileNotFoundError(f"File not found: {file_path}")
            
            # Get file extension
            file_ext = os.path.splitext(file_path)[1].lower()
            
            # If it's a video file, extract audio first
            audio_path = file_path
            temp_audio_path = None
            
            if file_ext in ['.mp4', '.avi', '.mov', '.mkv', '.webm']:
                logger.info("Video file detected, extracting audio...")
                temp_audio_path = self.extract_audio_from_video(file_path)
                audio_path = temp_audio_path
            
            # Transcribe using Whisper
            logger.info("Starting transcription...")
            result = self._model.transcribe(audio_path)
            
            # Clean up temporary audio file if created
            if temp_audio_path and os.path.exists(temp_audio_path):
                os.unlink(temp_audio_path)
            
            # Extract results
            text = result["text"].strip()
            duration = result.get("duration", 0)
            word_count = len(text.split()) if text else 0
            
            logger.info(f"Transcription completed. Word count: {word_count}, Duration: {duration:.2f}s")
            
            return {
                "text": text,
                "duration": duration,
                "word_count": word_count
            }
            
        except Exception as e:
            logger.error(f"Error during transcription: {str(e)}")
            raise Exception(f"Transcription failed: {str(e)}")

# Singleton instance
whisper_service = WhisperService()