import sqlite3

#connection global
conn = sqlite3.connect("metrics.db", check_same_thread=False)

def init_db():
    conn.execute("""
    CREATE TABLE IF NOT EXISTS metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT,
        cpu_db REAL,
        cpu_host REAL,
        active_sessions INTEGER
    )
    """)
    conn.commit()