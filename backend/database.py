# Database connection setup (PostgreSQL ONLY - No SQLite fallback)

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
import logging

logger = logging.getLogger(__name__)

# Base class for models - MUST BE DEFINED FIRST
Base = declarative_base()

def create_database_engine():
    """Create database engine - PostgreSQL only"""
    try:
        from config import settings
        pg_url = settings.database_url
        logger.info(f"🔌 Connecting to PostgreSQL database...")
        
        # Create engine for PostgreSQL
        engine = create_engine(
            pg_url, 
            echo=False, 
            pool_pre_ping=True,
            pool_size=5,
            max_overflow=10
        )
        
        # Test the connection
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            logger.info("✅ PostgreSQL connection successful!")
            
        return engine, "postgresql"
            
    except Exception as e:
        logger.error(f"❌ PostgreSQL connection failed: {str(e)}")
        raise Exception(f"Failed to connect to PostgreSQL: {str(e)}")

# Initialize database
engine, db_type = create_database_engine()
logger.info(f"📊 Database initialized: {db_type}")

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Dependency to get database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Verify tables exist (don't create them)
def create_tables():
    """Verify that PostgreSQL tables exist"""
    try:
        logger.info("🔍 Verifying PostgreSQL tables...")
        
        with engine.connect() as conn:
            result = conn.execute(text(
                "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
            ))
            tables = [row[0] for row in result]
            logger.info(f"📋 Found tables: {tables}")
            
            required_tables = ['meetings', 'transcripts', 'summaries']
            missing_tables = [t for t in required_tables if t not in tables]
            
            if missing_tables:
                logger.error(f"❌ Missing required tables: {missing_tables}")
                logger.error("Please create the tables in PostgreSQL first!")
                raise Exception(f"Missing database tables: {missing_tables}")
            else:
                logger.info("✅ All required PostgreSQL tables found!")
                
            # Verify the status enum values
            result = conn.execute(text("""
                SELECT constraint_name, check_clause 
                FROM information_schema.check_constraints 
                WHERE constraint_name LIKE '%status%'
            """))
            constraints = list(result)
            if constraints:
                logger.info(f"📋 Status constraints found: {[c[0] for c in constraints]}")
            
    except Exception as e:
        logger.error(f"❌ Failed to verify tables: {str(e)}")
        import traceback
        logger.error(traceback.format_exc())
        raise