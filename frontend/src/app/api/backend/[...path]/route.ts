import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = "http://127.0.0.1:8000";

async function proxy(request: NextRequest, { params }: { params: { path: string[] } }) {
    const path = (await params).path.join("/");
    const url = `${BACKEND_URL}/${path}${request.nextUrl.search}`;
    
    console.log(`[Proxy] Forwarding ${request.method} to ${url}`);
    
    // Get cookies from the incoming request
    const cookieHeader = request.headers.get("cookie");
    console.log(`[Proxy] Cookies: ${cookieHeader ? "Present" : "Missing"}`);
    if (cookieHeader) {
        console.log(`[Proxy] Cookie Content: ${cookieHeader.substring(0, 50)}...`); // Log first 50 chars
    }

    try {
        const body = request.body ? await request.blob() : null;
        
        const res = await fetch(url, {
            method: request.method,
            headers: {
                "Content-Type": request.headers.get("Content-Type") || "application/json",
                "Cookie": cookieHeader || "", // Forward cookies
            },
            body: body,
        });

        const data = await res.json();
        
        return NextResponse.json(data, {
            status: res.status,
            headers: {
                "Set-Cookie": res.headers.get("Set-Cookie") || "",
            }
        });
    } catch (e: any) {
        console.error("[Proxy] Error:", e);
        return NextResponse.json({ error: "Proxy failed", details: e.message }, { status: 500 });
    }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;
export const PATCH = proxy;
