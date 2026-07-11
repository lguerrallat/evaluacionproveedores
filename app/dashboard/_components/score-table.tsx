type Props = {
  title: string
  columns: string[]
  rows: string[][]
  emptyMessage: string
}

export function ScoreTable({ title, columns, rows, emptyMessage }: Props) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</h2>
      </div>

      {rows.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-gray-400">{emptyMessage}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {columns.map((col, i) => (
                  <th
                    key={i}
                    className={`px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide ${
                      i === 0 ? 'text-left' : 'text-right'
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map((row, ri) => (
                <tr key={ri} className="hover:bg-gray-50 transition-colors">
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`px-6 py-3 text-gray-700 ${
                        ci === 0 ? 'text-left' : 'text-right font-medium tabular-nums'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
