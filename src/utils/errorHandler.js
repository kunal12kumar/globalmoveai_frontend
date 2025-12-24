/**
 * Utility function to extract error messages from API error responses
 * Handles Pydantic validation errors, FastAPI errors, and general errors
 */
export function extractErrorMessage(err, defaultMessage = 'An error occurred') {
  if (!err) return defaultMessage;

  // Handle axios error responses
  if (err.response?.data) {
    const errorData = err.response.data;

    // Handle Pydantic validation errors (array of error objects)
    if (errorData.detail) {
      if (Array.isArray(errorData.detail)) {
        return errorData.detail
          .map(e => {
            if (typeof e === 'object' && e !== null) {
              // Format: "field_name: error message"
              const field = Array.isArray(e.loc) && e.loc.length > 1 
                ? e.loc.slice(1).join('.') 
                : (Array.isArray(e.loc) ? e.loc.join('.') : '');
              return field ? `${field}: ${e.msg || 'Invalid value'}` : (e.msg || JSON.stringify(e));
            }
            return String(e);
          })
          .join(', ');
      } else if (typeof errorData.detail === 'object') {
        // Single error object
        if (errorData.detail.msg) {
          const field = Array.isArray(errorData.detail.loc) && errorData.detail.loc.length > 1
            ? errorData.detail.loc.slice(1).join('.')
            : '';
          return field ? `${field}: ${errorData.detail.msg}` : errorData.detail.msg;
        }
        return JSON.stringify(errorData.detail);
      } else {
        // String detail
        return String(errorData.detail);
      }
    }

    // Handle other error formats
    if (errorData.message) {
      return String(errorData.message);
    }

    if (errorData.error) {
      return String(errorData.error);
    }

    // Last resort: stringify the whole error data
    return JSON.stringify(errorData);
  }

  // Handle error objects with message property
  if (err.message) {
    return String(err.message);
  }

  // Handle string errors
  if (typeof err === 'string') {
    return err;
  }

  // Default fallback
  return defaultMessage;
}

