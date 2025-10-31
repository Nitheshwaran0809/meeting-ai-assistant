#!/usr/bin/env python3
"""
PostgreSQL Connection Test Script
"""
import psycopg2
from sqlalchemy import create_engine, text
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def test_direct_psycopg2():
    """Test direct psycopg2 connection"""
    try:
        logger.info("🔍 Testing direct psycopg2 connection...")
        conn = psycopg2.connect(
            host="localhost",
            port=5433,
            database="audiofile", 
            user="postgres",
            password="1234"
        )
        cursor = conn.cursor()
        cursor.execute("SELECT version();")
        version = cursor.fetchone()
        logger.info(f"✅ Direct connection successful! PostgreSQL version: {version[0]}")
        
        # Test tables
        cursor.execute("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';")
        tables = cursor.fetchall()
        logger.info(f"📋 Tables found: {[t[0] for t in tables]}")
        
        cursor.close()
        conn.close()
        return True
        
    except Exception as e:
        logger.error(f"❌ Direct connection failed: {e}")
        return False

def test_sqlalchemy_connection():
    """Test SQLAlchemy connection"""
    try:
        logger.info("🔍 Testing SQLAlchemy connection...")
        database_url = "postgresql://postgres:1234@localhost:5433/audiofile"
        engine = create_engine(database_url, echo=False)
        
        with engine.connect() as conn:
            result = conn.execute(text("SELECT version()"))
            version = result.fetchone()
            logger.info(f"✅ SQLAlchemy connection successful! Version: {version[0]}")
            
            # Test tables
            result = conn.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"))
            tables = [row[0] for row in result]
            logger.info(f"📋 Tables found: {tables}")
            
        return True
        
    except Exception as e:
        logger.error(f"❌ SQLAlchemy connection failed: {e}")
        return False

def main():
    logger.info("🚀 Starting PostgreSQL connection tests...")
    
    # Test 1: Direct psycopg2
    direct_success = test_direct_psycopg2()
    
    # Test 2: SQLAlchemy
    sqlalchemy_success = test_sqlalchemy_connection()
    
    # Summary
    logger.info("=" * 50)
    logger.info("📊 CONNECTION TEST SUMMARY:")
    logger.info(f"   Direct psycopg2: {'✅ SUCCESS' if direct_success else '❌ FAILED'}")
    logger.info(f"   SQLAlchemy:      {'✅ SUCCESS' if sqlalchemy_success else '❌ FAILED'}")
    
    if direct_success and sqlalchemy_success:
        logger.info("🎉 All tests passed! PostgreSQL is ready to use.")
    else:
        logger.info("⚠️  Some tests failed. Check PostgreSQL service and configuration.")
        logger.info("💡 Suggestions:")
        logger.info("   1. Ensure PostgreSQL service is running")
        logger.info("   2. Check if port 5432 is accessible")
        logger.info("   3. Verify database 'audiofile' exists")
        logger.info("   4. Confirm user 'postgres' password is '1234'")

if __name__ == "__main__":
    main()
