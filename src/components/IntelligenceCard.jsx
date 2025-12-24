'use client';

export default function IntelligenceCard({ title, data }) {
  const renderValue = (value, depth = 0) => {
    if (value === null || value === undefined) {
      return <span className="text-gray-400 italic">Not specified</span>;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) {
        return <span className="text-gray-400 italic">None</span>;
      }
      return (
        <ul className={`list-disc list-inside space-y-1 ${depth > 0 ? 'ml-4' : ''}`}>
          {value.map((item, idx) => (
            <li key={idx} className="text-gray-700">
              {typeof item === 'object' && item !== null ? (
                <div className="ml-2 mt-1">
                  {Object.entries(item).map(([k, v]) => (
                    <div key={k} className="mb-1">
                      <span className="font-medium text-gray-600 capitalize">{k.replace(/_/g, ' ')}: </span>
                      {renderValue(v, depth + 1)}
                    </div>
                  ))}
                </div>
              ) : (
                <span>{String(item)}</span>
              )}
            </li>
          ))}
        </ul>
      );
    }

    if (typeof value === 'object') {
      return (
        <div className={`space-y-2 ${depth > 0 ? 'ml-4 border-l-2 border-gray-200 pl-3' : 'bg-gray-50 p-3 rounded-md'}`}>
          {Object.entries(value).map(([k, v]) => (
            <div key={k} className="mb-2">
              <dt className="text-sm font-semibold text-gray-700 capitalize mb-1">
                {k.replace(/_/g, ' ')}
              </dt>
              <dd className="text-gray-600">
                {renderValue(v, depth + 1)}
              </dd>
            </div>
          ))}
        </div>
      );
    }

    if (typeof value === 'boolean') {
      return (
        <span className={`px-2 py-1 rounded text-xs font-medium ${value ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {value ? 'Yes' : 'No'}
        </span>
      );
    }

    if (typeof value === 'number') {
      return <span className="text-gray-700 font-medium">{value.toLocaleString()}</span>;
    }

    return <span className="text-gray-700">{String(value)}</span>;
  };

  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <p className="text-gray-500">No data available</p>
      </div>
    );
  }

  // Check if data is an error object (has type, loc, msg, etc.)
  if (typeof data === 'object' && data !== null && 'type' in data && 'msg' in data) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          <p className="font-semibold">Validation Error:</p>
          <p>{data.msg || JSON.stringify(data)}</p>
          {data.loc && (
            <p className="text-sm mt-1">Location: {Array.isArray(data.loc) ? data.loc.join(' → ') : String(data.loc)}</p>
          )}
        </div>
      </div>
    );
  }

  // Ensure data is an object before trying to iterate
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 animate-fadeIn">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">
          {title}
        </h3>
        <div className="text-gray-600">
          {renderValue(data)}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 animate-fadeIn">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">
        {title}
      </h3>
      <div className="space-y-4">
        {Object.entries(data).map(([key, value]) => (
          <div key={key} className="border-b border-gray-100 pb-3 last:border-b-0">
            <dt className="text-sm font-semibold text-gray-700 mb-2 capitalize">
              {key.replace(/_/g, ' ')}
            </dt>
            <dd className="text-gray-600">
              {renderValue(value)}
            </dd>
          </div>
        ))}
      </div>
    </div>
  );
}

