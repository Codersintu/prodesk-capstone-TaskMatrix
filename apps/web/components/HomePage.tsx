"use client";

import { useState } from "react";
import Hero from "./Hero/Hero";
import BackgroundEffects from "./BackgroundEffects";
import About from "./Hero/About";
import Feature from "./Hero/Feature";
import Navbar from "./Navbar";
import type { LandingSection } from "./Navbar";

export default function HomePage() {
  const [activeSection, setActiveSection] = useState<LandingSection>("home");

  return (
    <main
      className="relative min-h-screen overflow-hidden text-white"
      style={{ backgroundColor: "#080610" }}
    >
      <BackgroundEffects />
      <div className="relative z-10">
        <div className="mx-auto w-full max-w-6xl px-6">
          <Navbar
            activeSection={activeSection}
            onSectionChange={setActiveSection}
          />
        </div>
        {activeSection === "home" ? (
          <Hero />
        ) : activeSection === "features" ? (
          <Feature />
        ) : (
          <About onSectionChange={setActiveSection} />
        )}
      </div>
    </main>
  );
}