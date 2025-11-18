import oracledb

conn = oracledb.connect(user="sys", mode=oracledb.AUTH_MODE_SYSDBA, password="oracle", dsn="192.168.56.131:1521/orcl")
cur = conn.cursor()

cur.execute("select instance_name, status from v$instance")
for row in cur:
    print(row)

conn.close()