import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser, unauthorizedResponse } from "@/shared/lib/jwt";

export function GET(){};


export async function POST(request: NextRequest){
    if (!getAuthenticatedUser(request)) return unauthorizedResponse();
    
    try{
        const body = await request.json();
        return NextResponse.json({success: true, message: "Patient Added", body});
    } catch (error){
        return NextResponse.json({success: false, message: error});
    }
}