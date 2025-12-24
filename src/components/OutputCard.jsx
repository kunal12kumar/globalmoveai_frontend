'use client';

export default function OutputCard({ title, data, type = 'default' }) {
  const renderValue = (value, depth = 0, key = '') => {
    if (value === null || value === undefined) {
      return <span className="text-gray-400 italic">Not specified</span>;
    }

    // Check if this is an error object (Pydantic validation error)
    if (typeof value === 'object' && value !== null && 'type' in value && 'msg' in value) {
      return (
        <div className="bg-red-50 border border-red-200 text-red-700 px-2 py-1 rounded text-xs">
          {value.msg || JSON.stringify(value)}
        </div>
      );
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
                // Check if it's an error object
                'type' in item && 'msg' in item ? (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-2 py-1 rounded text-xs">
                    {item.msg || JSON.stringify(item)}
                  </div>
                ) : (
                  <div className="ml-2 mt-1 space-y-1">
                    {Object.entries(item).map(([k, v]) => (
                      <div key={k} className="mb-1">
                        <span className="font-medium text-gray-600 capitalize text-sm">{k.replace(/_/g, ' ')}: </span>
                        {renderValue(v, depth + 1, k)}
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <span className="text-sm">{String(item)}</span>
              )}
            </li>
          ))}
        </ul>
      );
    }

    if (typeof value === 'object') {
      return (
        <div className={`space-y-2 ${depth > 0 ? 'ml-4 border-l-2 border-gray-200 pl-3 mt-1' : 'bg-gray-50 p-3 rounded-md mt-1'}`}>
          {Object.entries(value).map(([k, v]) => (
            <div key={k} className="mb-2">
              <dt className="text-sm font-semibold text-gray-700 capitalize mb-1">
                {k.replace(/_/g, ' ')}
              </dt>
              <dd className="text-gray-600">
                {renderValue(v, depth + 1, k)}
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

  const renderContent = () => {
    if (!data) {
      return <p className="text-gray-500">No data available</p>;
    }

    if (type === 'list' && Array.isArray(data)) {
      return (
        <ul className="space-y-2">
          {data.map((item, index) => (
            <li key={index} className="flex items-start gap-2">
              <span className="text-primary-600 mt-1">•</span>
              <span className="text-gray-700">{item}</span>
            </li>
          ))}
        </ul>
      );
    }

    if (type === 'key-value' && typeof data === 'object') {
      // Check if data has nested structure (like visa_requirements, guide, etc.)
      const hasNestedStructure = Object.values(data).some(v => typeof v === 'object' && v !== null && !Array.isArray(v));
      
      if (hasNestedStructure) {
        return (
          <div className="space-y-4">
            {Object.entries(data).map(([key, value]) => (
              <div key={key} className="border-b border-gray-200 pb-4 last:border-b-0">
                <dt className="text-base font-semibold text-gray-900 mb-2 capitalize">
                  {key.replace(/_/g, ' ')}
                </dt>
                <dd className="text-gray-700">
                  {renderValue(value, 0, key)}
                </dd>
              </div>
            ))}
          </div>
        );
      }

      return (
        <dl className="space-y-3">
          {Object.entries(data).map(([key, value]) => (
            <div key={key} className="border-b border-gray-100 pb-2">
              <dt className="text-sm font-medium text-gray-700 capitalize mb-1">
                {key.replace(/_/g, ' ')}
              </dt>
              <dd className="text-gray-600">
                {renderValue(value, 0, key)}
              </dd>
            </div>
          ))}
        </dl>
      );
    }

    if (typeof data === 'string') {
      return <p className="text-gray-700 whitespace-pre-wrap">{data}</p>;
    }

    // Fallback for complex nested structures
    if (typeof data === 'object') {
      return (
        <div className="space-y-4">
          {Object.entries(data).map(([key, value]) => (
            <div key={key} className="border-b border-gray-200 pb-3 last:border-b-0">
              <dt className="text-sm font-semibold text-gray-700 mb-2 capitalize">
                {key.replace(/_/g, ' ')}
              </dt>
              <dd className="text-gray-600">
                {renderValue(value, 0, key)}
              </dd>
            </div>
          ))}
        </div>
      );
    }

    return (
      <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-sm">
        {JSON.stringify(data, null, 2)}
      </pre>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 animate-fadeIn">
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b pb-2">
          {title}
        </h3>
      )}
      <div className="mt-2">{renderContent()}</div>
    </div>
  );
}

