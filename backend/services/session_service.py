import oracledb
from core.config import Config

cfg = Config.from_env()

def fetch_long_active_sessions():
    """
    Gom nhóm số lượng session ACTIVE theo khoảng thời gian chạy (LAST_CALL_ET).
    """
    conn = oracledb.connect(
        user=cfg.oracle_user,
        password=cfg.oracle_password,
        dsn=cfg.oracle_dns,
        mode=cfg.get_oracle_mode()
    )
    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT machine,
                   SUM(CASE WHEN last_call_et < 3 THEN 1 ELSE 0 END) AS lt3,
                   SUM(CASE WHEN last_call_et BETWEEN 3 AND 9 THEN 1 ELSE 0 END) AS lt10,
                   SUM(CASE WHEN last_call_et BETWEEN 10 AND 14 THEN 1 ELSE 0 END) AS lt15,
                   SUM(CASE WHEN last_call_et >= 15 THEN 1 ELSE 0 END) AS gte15
            FROM v$session
            WHERE status = 'ACTIVE' AND username IS NOT NULL
            GROUP BY machine
            ORDER BY machine
        """)
        cols = [c[0].lower() for c in cur.description]
        return [dict(zip(cols, r)) for r in cur.fetchall()]
    finally:
        conn.close()

