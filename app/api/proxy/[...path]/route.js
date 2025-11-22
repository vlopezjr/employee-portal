/**
 * Optional API Proxy Route
 * Use this if CORS is blocked when calling the existing API directly from the browser
 * This keeps the API key server-side only for better security
 * 
 * Usage: Update lib/api.js to use /api/proxy/ instead of direct API calls
 */

export async function GET(request, { params }) {
  return handleProxy(request, params, 'GET');
}

export async function POST(request, { params }) {
  return handleProxy(request, params, 'POST');
}

export async function PUT(request, { params }) {
  return handleProxy(request, params, 'PUT');
}

export async function DELETE(request, { params }) {
  return handleProxy(request, params, 'DELETE');
}

async function handleProxy(request, params, method) {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://mydev.caseparts.com/core/api/';
  const API_KEY = process.env.API_KEY || process.env.NEXT_PUBLIC_API_KEY || '';
  
  const path = params.path.join('/');
  const url = `${API_BASE_URL}${path}`;
  
  // Get query string from original request
  const { searchParams } = new URL(request.url);
  const queryString = searchParams.toString();
  const fullUrl = queryString ? `${url}?${queryString}` : url;
  
  // Get headers from original request
  const headers = {
    'Content-Type': 'application/json',
  };
  
  // Add API Key for login endpoint
  if (path.includes('authenticate/login') && API_KEY) {
    headers['X-API-Key'] = API_KEY;
  }
  
  // Forward Authorization header if present
  const authHeader = request.headers.get('authorization');
  if (authHeader) {
    headers['Authorization'] = authHeader;
  }
  
  // Get request body for POST/PUT requests
  let body = null;
  if (method === 'POST' || method === 'PUT') {
    try {
      body = await request.text();
    } catch (error) {
      // No body
    }
  }
  
  try {
    const response = await fetch(fullUrl, {
      method,
      headers,
      body,
    });
    
    const data = await response.text();
    
    // Try to parse as JSON, fallback to text
    let jsonData;
    try {
      jsonData = JSON.parse(data);
    } catch {
      jsonData = data;
    }
    
    return new Response(JSON.stringify(jsonData), {
      status: response.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}
