"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="container mx-auto max-w-3xl px-6 text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Organize Your Work.
            <span className="block text-primary">
              Stay Focused. Get More Done.
            </span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            A simple and powerful task management app to help you track,
            prioritize, and complete your daily work efficiently.
          </p>
        </div>
        <div className="flex items-center justify-center gap-4">
          <Button size="lg" nativeButton={false} render={<Link href="/login" />}>
            Sign In to Start
          </Button>
        </div>
      </div>
    </div>
  );
}
