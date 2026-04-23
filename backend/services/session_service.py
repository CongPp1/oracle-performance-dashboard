import oracledb
from core.config import Config

cfg = Config.from_env()


# =========================================================
# Long Active Sessions
# =========================================================
def fetch_long_active_sessions():
    """
    Gom nhóm số lượng session ACTIVE theo thời gian chạy (LAST_CALL_ET).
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
            SELECT 
                NVL(machine, 'UNKNOWN') AS machine,

                SUM(CASE WHEN last_call_et < 3 THEN 1 ELSE 0 END) AS lt3,
                SUM(CASE WHEN last_call_et BETWEEN 3 AND 9 THEN 1 ELSE 0 END) AS lt10,
                SUM(CASE WHEN last_call_et BETWEEN 10 AND 14 THEN 1 ELSE 0 END) AS lt15,
                SUM(CASE WHEN last_call_et >= 15 THEN 1 ELSE 0 END) AS gte15,

                COUNT(*) AS total

            FROM v$session
            WHERE status = 'ACTIVE'
              AND username IS NOT NULL
            GROUP BY NVL(machine, 'UNKNOWN')
            ORDER BY machine
        """)

        rows = cur.fetchall()

        result = []
        for r in rows:
            result.append({
                "machine": r[0],
                "lt3": int(r[1] or 0),
                "lt10": int(r[2] or 0),
                "lt15": int(r[3] or 0),
                "gte15": int(r[4] or 0),
                "total": int(r[5] or 0),
            })

        return result

    except Exception as e:
        print(f"⚠️ fetch_long_active_sessions error: {e}")
        return []

    finally:
        conn.close()


# =========================================================
# Blocking Session Tree
# =========================================================
def get_blocking_sessions():
    conn = oracledb.connect(
        user=cfg.oracle_user,
        password=cfg.oracle_password,
        dsn=cfg.oracle_dns,
        mode=cfg.get_oracle_mode()
    )

    try:
        cur = conn.cursor()

        cur.execute("""
            SELECT 
                sid,
                serial#,
                username,
                blocking_session,
                sql_id,
                event,
                wait_class,
                last_call_et
            FROM v$session
            WHERE username IS NOT NULL
        """)

        rows = cur.fetchall()

        sessions = []
        for r in rows:
            sessions.append({
                "sid": r[0],
                "serial": r[1],
                "username": r[2],
                "blocking_session": r[3],
                "sql_id": r[4],
                "event": r[5],
                "wait_class": r[6],
                "seconds": int(r[7] or 0),
                "children": [],
                "is_blocker": False   
            })

        session_map = {s["sid"]: s for s in sessions}
        roots = []

        for s in sessions:
            parent = s["blocking_session"]
            if parent and parent in session_map:
                session_map[parent]["children"].append(s)
                session_map[parent]["is_blocker"] = True   #  mark blocker
            else:
                roots.append(s)

        return roots

    finally:
        conn.close()

def kill_session(sid, serial):
    conn = oracledb.connect(
        user=cfg.oracle_user,
        password=cfg.oracle_password,
        dsn=cfg.oracle_dns,
        mode=cfg.get_oracle_mode()
    )

    try:
        cur = conn.cursor()
        cur.execute(f"ALTER SYSTEM KILL SESSION '{sid},{serial}' IMMEDIATE")
        return {"status": "killed"}
    except Exception as e:
        return {"error": str(e)}
    finally:
        conn.close()