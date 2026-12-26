"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import PersonIcon from "./workspace/Icon/PersonIcon";
import { HoverPrefetchLink } from "./hover-prefetch-link";

export type LandingSection = "home" | "features" | "about";

type NavbarProps = {
  activeSection: LandingSection;
  onSectionChange: (section: LandingSection) => void;
};

export default function Navbar({
  activeSection,
  onSectionChange,
}: NavbarProps) {
  const { data: session } = useSession();

  return (
    <div className="w-full mt-6">
      <div className="flex justify-between items-center">
        {/* logo */}
        <div className="">
          <h1 className="text-3xl font-bold ">TaskMatrix</h1>
        </div>

        {/* feature */}
        <div className=" backdrop-blur-md border border-white/30 shadow-lg shadow-black/20 rounded-full">
          <ul className="flex justify-around items-center gap-15 py-3 px-5">
            <li>
              <button
                type="button"
                aria-current={activeSection === "home" ? "page" : undefined}
                onClick={() => onSectionChange("home")}
                className={`cursor-pointer ${activeSection === "home" ? "text-violet-400" : ""}`}
              >
                Home
              </button>
            </li>
            <li className="cursor-pointer ">Pages</li>
            <li>
              <button
                type="button"
                aria-current={activeSection === "about" ? "page" : undefined}
                onClick={() => onSectionChange("about")}
                className={`cursor-pointer ${activeSection === "about" ? "text-violet-300" : ""}`}
              >
                About
              </button>
            </li>
            <li>
              <button
                type="button"
                aria-current={activeSection === "features" ? "page" : undefined}
                onClick={() => onSectionChange("features")}
                className={`cursor-pointer ${activeSection === "features" ? "text-violet-300" : ""}`}
              >
                Features
              </button>
            </li>
          </ul>
        </div>
        {/* CTA button */}
        {session ? (
          <div className="flex items-center gap-5">
            <div className="flex backdrop-blur-md border border-white/30 shadow-lg shadow-black/20 rounded-full ">
              {session.user?.image ? (
                <img
                  src={session.user?.image}
                  alt=""
                  className="h-10 w-10 rounded-full"
                />
              ) : (
                <PersonIcon />
              )}
            </div>
            <button
              onClick={() => signOut()}
              className="cursor-pointer hover:text-violet-300"
            >
              Log Out
            </button>
          </div>
        ) : (
          <HoverPrefetchLink href="/signin">
            <div className="backdrop-blur-md border border-white/30 shadow-lg shadow-black/20 rounded-full py-2 px-2 cursor-pointer">
              Get In Touch
            </div>
          </HoverPrefetchLink>
        )}
      </div>
    </div>
  );
}
