from collectors.base_collector import BaseCollector
import oracledb
import time
from datetime import datetime, timezone

# Simple in-memory cache
_sql_cache = {}
CACHE_TTL = 300  # 5 phút


class OracleCollector(BaseCollector):
    """
    Collector thu thập dữ liệu hiệu năng từ Oracle Database.
    Kế thừa từ BaseCollector.
    """

    def __init__(self, dsn, user, password, mode, interval=5):
        super().__init__(interval)
        self.dsn = dsn
        self.user = user
        self.password = password
        self.mode = mode

    def collect_once(self):
        """
        Kết nối Oracle → lấy metrics → đóng kết nối → trả dict
        """
        conn = None
        try:
            conn = oracledb.connect(
                user=self.user,
                mode=self.mode,
                password=self.password,
                dsn=self.dsn
            )
            cur = conn.cursor()
            ts = datetime.now(timezone.utc).isoformat()

            # ============================
            # CPU Usage (DB vs Host)
            # ============================
            try:
                cur.execute("""
                    SELECT metric_name, ROUND(value, 2)
                    FROM v$sysmetric
                    WHERE metric_name IN (
                        'Database CPU Time Ratio',
                        'Host CPU Utilization (%)'
                    )
                """)
                rows = cur.fetchall() or []
            except Exception as e:
                print(f"⚠️ Query error in CPU metric: {e}")
                rows = []

            cpu_db = 0.0
            cpu_host = 0.0

            # Chắc chắn mỗi row có ít nhất 2 cột
            for row in rows:
                if len(row) < 2:
                    continue
                name, val = row
                if name == 'Database CPU Time Ratio':
                    cpu_db = float(val)
                elif name == 'Host CPU Utilization (%)':
                    cpu_host = float(val)

            # ============================
            # Active Sessions
            # ============================
            cur.execute("""
                SELECT COUNT(*)
                FROM v$session
                WHERE status = 'ACTIVE' AND username IS NOT NULL
            """)
            active_sessions = cur.fetchone()[0]

            # ============================
            # Wait Events (Top 3)
            # ============================
            cur.execute("""
                SELECT event, time_waited
                FROM (
                    SELECT event, time_waited
                    FROM v$system_event
                    WHERE wait_class NOT IN ('Idle')
                    ORDER BY time_waited DESC
                )
                WHERE ROWNUM <= 3
            """)
            wait_events = [
                {"event": ev, "time_waited": float(tw or 0)}
                for ev, tw in cur.fetchall()
            ]

            # ============================
            # Top SQL by Elapsed Time (Top 5)
            # ============================
            cur.execute("""
                SELECT sql_id, ROUND(elapsed_time/1000000, 2) elapsed_s, executions
                FROM (
                    SELECT sql_id, elapsed_time, executions
                    FROM v$sql
                    WHERE elapsed_time > 0
                    ORDER BY elapsed_time DESC
                )
                WHERE ROWNUM <= 5
            """)
            top_sql = [
                {
                    "sql_id": sql_id,
                    "elapsed_s": float(elapsed or 0),
                    "executions": int(execs or 0)
                }
                for sql_id, elapsed, execs in cur.fetchall()
            ]

            # ============================
            # Memory usage (SGA, PGA)
            # ============================
            cur.execute("SELECT ROUND(SUM(bytes)/POWER(1024,2), 2) FROM v$sgastat")
            sga_mb = float(cur.fetchone()[0] or 0)

            cur.execute("""
                SELECT ROUND(value/POWER(1024,2), 2)
                FROM v$pgastat
                WHERE name = 'total PGA allocated'
            """)
            pga_mb = float(cur.fetchone()[0] or 0)
            # ============================
            # Logical Reads & Physical Reads
            # ============================
            cur.execute("""
                        SELECT
                            (SELECT value FROM v$sysstat WHERE name = 'session logical reads') AS logical_reads,
                            (SELECT value FROM v$sysstat WHERE name = 'physical reads') AS physical_reads
                        FROM dual
                        """)
            row = cur.fetchone()
            logical_reads = float(row[0] or 0)
            physical_reads = float(row[1] or 0)

            # ============================
            # Build metric payload
            # ============================
            return {
                "timestamp": ts,
                "cpu_db": cpu_db,
                "cpu_host": cpu_host,
                "active_sessions": active_sessions,
                "wait_events": wait_events,
                "top_sql": top_sql,
                "sga_mb": sga_mb,
                "pga_mb": pga_mb,
                "logical_reads": logical_reads,
                "physical_reads": physical_reads
            }

        except Exception as e:
            print(f"⚠️ OracleCollector error: {e}")
            return {"error": str(e)}

        finally:
            if conn:
                conn.close()
    # ============================
    # SQL Details
    # ============================
    def get_sql_detail(self, sql_id: str):
                """
                Lấy chi tiết SQL text + Execution Plan cho SQL_ID
                Có cache 5 phút để tránh query nặng liên tục.
                """
                now = time.time()
                # Kiem tra cache
                if sql_id in _sql_cache:
                    entry = _sql_cache[sql_id]
                    if now - entry["time"] < CACHE_TTL:
                        print(f"✅ Cache hit for SQL_ID {sql_id}")
                        return entry["data"]
                conn = None
                try:
                    conn = oracledb.connect(
                        user = self.user,
                        mode = self.mode,
                        password = self.password,
                        dsn = self.dsn
                    )
                    cur = conn.cursor()
                    # Lay SQL text
                    cur.execute("""select DBMS_LOB.SUBSTR(sql_fulltext, 32000, 1) from v$sql where sql_id = :1""", [sql_id])
                    row = cur.fetchone()
                    sql_text = row[0] if row and row[0] else None
                    print(f"🟢 SQL text preview for {sql_id}: {sql_text[:100] if sql_text else 'None'}")

                    # Lay Execution Plan
                    cur.execute("""select id, parent_id, operation, options, object_name, cardinality, cost
                                 from v$sql_plan where sql_id = :1 
                                order by id""", [sql_id])
                    rows = cur.fetchall()

                    # Xay cay Execution plan
                    nodes = {r[0]: {
                            "id": r[0],
                            "parent_id": r[1],
                            "operation": r[2],
                            "options": r[3],
                            "object_name": r[4],
                            "cardinality": r[5],
                            "cost": r[6],
                            "children": []
                    } for r in rows}
                    root = None
                    for node in nodes.values():
                        pid = node["parent_id"]
                        if pid is not None and pid in nodes:
                            nodes[pid]["children"].append(node)
                        else:
                            root = node # node goc khong co parent
                    plan_tree = root if root else {"info: ": "No Execution Plan"}
                    data = {
                        "sql_id": sql_id,
                        "sql_text": sql_text,
                        "plan_tree": plan_tree
                    }
                    # Luu vao cache
                    _sql_cache[sql_id] = {
                        "time": now,
                        "data": data
                    }
                    return data
                except Exception as e:
                    print(f"⚠️ OracleCollector.get_sql_detail error: {e}")
                    return {"error": str(e)}
                finally:
                    if conn:
                        conn.close()