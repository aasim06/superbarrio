import React from "react";
import StorefrontSkeleton from "@/components/grocery/GrocerySkeleton";

export default function StorefrontLoading() {
  return (
    <div
      style={{ fontFamily: "var(--font-hanken-grotesk), system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#F8FAF9] dark:bg-[#0B1220]"
    >
      <div className="sticky top-0 z-40 w-full border-b border-[#E5E9ED] bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex h-16 w-full max-w-[1920px] items-center justify-between px-3 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-[#EAF8F1] dark:bg-gray-800" />
            <div className="h-5 w-28 rounded bg-[#E5E9ED] dark:bg-gray-800" />
          </div>
          <div className="hidden max-w-lg flex-1 lg:block mx-8">
            <div className="h-10 w-full rounded-full bg-[#F8FAF9] border border-[#E5E9ED] dark:bg-gray-800 dark:border-gray-700" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-24 rounded-full bg-[#EAF8F1] dark:bg-gray-800" />
            <div className="h-9 w-9 rounded-full bg-[#F8FAF9] border border-[#E5E9ED] dark:bg-gray-800 dark:border-gray-700" />
          </div>
        </div>
      </div>

      <main className="flex-1">
        <StorefrontSkeleton />
      </main>
    </div>
  );
}
