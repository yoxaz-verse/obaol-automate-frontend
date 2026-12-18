"use client";

import React from "react";
import ParticleNetwork from "@/components/ui/particle-network";
import { motion } from "framer-motion";

export default function AboutSection() {
    return (
        <section className="relative py-16 sm:py-24 bg-background border-t border-white/5 overflow-hidden public-standard-section" id="about">
            {/* Ambient Deep Space Gradients */}
            <div className="absolute inset-0 pointer-events-none z-0">
                <div className="absolute top-1/2 left-0 w-[600px] h-[600px] bg-orange-500/5 blur-[120px] rounded-full -translate-y-1/2 -translate-x-1/4 public-decoration" />
                <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 blur-[120px] rounded-full translate-y-1/4 translate-x-1/4 public-decoration" />
            </div>

            <div className="relative z-10 public-layout-container max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
                {/* TEXT CONTENT */}
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="max-w-4xl"
                >
                    <span className="text-sm font-bold tracking-widest uppercase text-default-500 mb-4 block">
                        Our Mission
                    </span>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight leading-tight mb-8">
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-400 drop-shadow-sm">
                            One Operating Context for Physical Trade
                        </span>
                    </h2>

                    <div className="space-y-6">
                        <p className="text-default-500 text-lg md:text-xl leading-relaxed">
                            Physical commodity trade involves more than matching a buyer and seller. Requirements, company context, samples, documents, services, responsibilities, and milestones must remain connected from commercial interest through closure.
                        </p>
                        <p className="text-default-500 text-base md:text-lg leading-relaxed">
                            OBAOL&apos;s mission is to reduce fragmented communication, incomplete requirements, unclear ownership, disconnected records, and weak milestone visibility across that execution process.
                        </p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
