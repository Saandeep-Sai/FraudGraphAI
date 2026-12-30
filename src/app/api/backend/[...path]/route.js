import { NextResponse } from "next/server";

const BACKEND_BASE_URL = (
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const PROXY_TIMEOUT_MS = 30000;

async function proxyRequest(request, paramsPromise, method) {
  const params = await paramsPromise;
  const pathSegments = params?.path || [];
  const subPath = pathSegments.map(encodeURIComponent).join("/");
  const url = new URL(request.url);
  const targetUrl = `${BACKEND_BASE_URL}/${subPath}${url.search}`;

  const forwardHeaders = new Headers();
  const allowedHeaders = [
    "content-type",
    "accept",
    "authorization",
    "x-requested-with",
  ];

  request.headers.forEach((value, key) => {
    if (allowedHeaders.includes(key.toLowerCase())) {
      forwardHeaders.set(key, value);
    }
  });

  const fetchOptions = {
    method,
    headers: forwardHeaders,
    cache: "no-store",
    redirect: "follow",
  };

  if (method !== "GET" && method !== "HEAD") {
    try {
      const body = await request.arrayBuffer();
      if (body.byteLength > 0) {
        fetchOptions.body = Buffer.from(body);
      }
    } catch (readErr) {
      console.error("[Proxy] Error reading request body:", readErr);
    }
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), PROXY_TIMEOUT_MS);
    fetchOptions.signal = controller.signal;

    const backendRes = await fetch(targetUrl, fetchOptions);
    clearTimeout(timeout);

    const responseHeaders = new Headers();
    const passthroughResponseHeaders = [
      "content-type",
      "content-disposition",
      "cache-control",
    ];

    backendRes.headers.forEach((value, key) => {
      if (passthroughResponseHeaders.includes(key.toLowerCase())) {
        responseHeaders.set(key, value);
      }
    });

    const responseBody = await backendRes.arrayBuffer();

    return new NextResponse(responseBody, {
      status: backendRes.status,
      statusText: backendRes.statusText,
      headers: responseHeaders,
    });
  } catch (err) {
    const isTimeout = err.name === "AbortError";
    const errorMessage = isTimeout
      ? "Backend connection timed out"
      : `Cannot connect to FraudGraph AI backend at ${BACKEND_BASE_URL}`;

    return NextResponse.json(
      {
        error: {
          code: isTimeout ? "timeout" : "backend_unreachable",
          message: errorMessage,
          details: [
            {
              field: "network",
              message: err.message || "Failed to establish TCP connection",
            },
          ],
        },
      },
      { status: 503 }
    );
  }
}

export async function GET(request, { params }) {
  return proxyRequest(request, params, "GET");
}

export async function POST(request, { params }) {
  return proxyRequest(request, params, "POST");
}

export async function PUT(request, { params }) {
  return proxyRequest(request, params, "PUT");
}

export async function DELETE(request, { params }) {
  return proxyRequest(request, params, "DELETE");
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
