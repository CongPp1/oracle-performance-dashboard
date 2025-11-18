export default function SessionTable({ rows = [], onSqlClick = ()=>{}, loading=false }) {
  return (
    <div className="bg-white rounded shadow p-3">
      <table className="w-full text-sm table-auto">
        <thead>
          <tr className="text-left text-xs text-gray-500 border-b">
            <th className="p-2">SID</th>
            <th className="p-2">USER</th>
            <th className="p-2">STATUS</th>
            <th className="p-2">SQL_ID</th>
            <th className="p-2">EVENT</th>
            <th className="p-2">WAIT_CLASS</th>
            <th className="p-2">MACHINE</th>
            <th className="p-2">PROGRAM</th>
            <th className="p-2">LOGON_TIME</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={9} className="p-4 text-center">Loading...</td></tr>
          ) : rows.length === 0 ? (
            <tr><td colSpan={9} className="p-4 text-center text-gray-400">No active sessions</td></tr>
          ) : rows.map((r, idx)=>(
            <tr key={idx} className="border-b hover:bg-gray-50">
              <td className="p-2 font-mono">{r.sid}</td>
              <td className="p-2">{r.username}</td>
              <td className="p-2">{r.status}</td>
              <td className="p-2 text-blue-600 cursor-pointer" onClick={()=> r.sql_id && onSqlClick(r.sql_id)}>{r.sql_id || "-"}</td>
              <td className="p-2">{r.event}</td>
              <td className="p-2">{r.wait_class}</td>
              <td className="p-2">{r.machine}</td>
              <td className="p-2">{r.program}</td>
              <td className="p-2">{r.logon_time ? new Date(r.logon_time).toLocaleString() : "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
