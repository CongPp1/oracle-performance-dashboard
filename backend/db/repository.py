from db.database import conn

# =========================
# SAVE
# =========================
def save_metrics(data):
    conn.execute("""
        INSERT INTO metrics (timestamp, cpu_db, cpu_host, active_sessions)
        VALUES (?, ?, ?, ?)
    """, (
        data.get("timestamp"),
        data.get("cpu_db"),
        data.get("cpu_host"),
        data.get("active_sessions"),
    ))
    conn.commit()

# =========================
# GET HISTORY
# =========================
def get_metrics(limit=50):
    cur = conn.cursor()
    cur.execute("""
        SELECT timestamp, cpu_db, cpu_host, active_sessions
        FROM metrics
        ORDER BY id DESC
        LIMIT ?
    """, (limit,))
    rows = cur.fetchall()
    return [
        {
            "timestamp": r[0],
            "cpu_db": r[1],
            "cpu_host": r[2],
            "active_session": r[3]
        } 
        for r in reversed(rows)
    ]