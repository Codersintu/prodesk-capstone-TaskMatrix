"use client";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LoadingIndicator from "../Loading-indicator";
import { HoverPrefetchLink } from "../hover-prefetch-link";

export default function Hero(){
    const {data: session} = useSession();

    return(

            <div className="h-full w-full flex items-center justify-center pt-30">
                <div className="flex flex-col gap-4">
                <h1 className="text-center text-5xl md:text-6xl font-semibold tracking-tight leading-[1.2]">
                  Manage projects, tasks
                  <br />
                  <span className="inline-block mt-2">
                    &amp; team workflows
                  </span>
                </h1>
                <p className="text-lg text-center mt-4">
                    TaskMatrix keeps workspaces, projects and tasks in one simple place, so your team <br /> always knows what's next.
                </p>

                <div className="flex items-center justify-center mt-6 gap-10">
                    {session ? (
                        <HoverPrefetchLink href="/workspace"><button className="bg-linear-to-t from-[#201f5e]/95 via-[#121075]/95 to-[#030254] backdrop-blur-md border border-white/30 shadow-lg shadow-black/20 rounded-full py-3 px-8 cursor-pointer"><span className="flex  items-center justify-center gap-2">Get Started <ArrowRight className="w-4 h-4"/> <LoadingIndicator/></span></button></HoverPrefetchLink>
                    ) : (
                        <HoverPrefetchLink href="/signin">
                            <div className="bg-linear-to-t from-[#201f5e]/95 via-[#121075]/95 to-[#030254] backdrop-blur-md border border-white/30 shadow-lg shadow-black/20 rounded-full py-3 px-8 cursor-pointer">
                                Sign Up <LoadingIndicator/>
                            </div>
                        </HoverPrefetchLink>
                    )}
                     
                    <button className="cursor-pointer border border-white/30 shadow-lg shadow-black/20 rounded-full py-3 px-8">See how it works</button>
                </div>
                </div>
            </div>
    )
}