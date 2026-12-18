"use client";

import React from "react";

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-[#E5E9ED] bg-white p-3 sm:p-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-1 flex-col justify-between">
        <div className="relative aspect-square w-full rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] dark:border-gray-800 dark:bg-gray-800" />
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="h-3 w-12 rounded bg-[#F8FAF9] dark:bg-gray-800" />
            <div className="h-3 w-16 rounded bg-[#F8FAF9] dark:bg-gray-800" />
          </div>
          <div className="space-y-1.5">
            <div className="h-4 w-4/5 rounded bg-[#E5E9ED] dark:bg-gray-800" />
            <div className="h-3.5 w-3/5 rounded bg-[#F8FAF9] dark:bg-gray-800" />
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E5E9ED] pt-3 dark:border-gray-800">
        <div className="h-4 w-14 rounded bg-[#E5E9ED] dark:bg-gray-800" />
        <div className="h-8 w-16 rounded-lg bg-[#EAF8F1] dark:bg-gray-800" />
      </div>
    </div>
  );
};

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 10 }) => {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
};

export const CategoryBarSkeleton: React.FC = () => {
  return (
    <div className="w-full py-3">
      <div className="flex items-center justify-between pb-2.5">
        <div className="h-5 w-36 rounded bg-[#E5E9ED] dark:bg-gray-800" />
        <div className="h-4 w-20 rounded bg-[#EAF8F1] dark:bg-gray-800" />
      </div>

      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#E5E9ED] bg-white px-3.5 dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="h-3.5 w-3.5 rounded bg-[#EAF8F1] dark:bg-gray-800" />
            <div
              className="h-3.5 rounded bg-[#E5E9ED] dark:bg-gray-800"
              style={{ width: `${60 + (i % 4) * 15}px` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export const HeroBannerSkeleton: React.FC = () => {
  return (
    <div className="w-full border-b border-[#E5E9ED] bg-[#F5F6F6] py-12 dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto grid max-w-[1920px] grid-cols-1 gap-8 px-3 sm:px-6 lg:px-8 xl:px-10 md:grid-cols-12 md:items-center">
        <div className="space-y-4 md:col-span-6">
          <div className="h-3.5 w-32 rounded bg-[#E5E9ED] dark:bg-gray-800" />
          <div className="space-y-2">
            <div className="h-10 w-4/5 rounded bg-[#E5E9ED] dark:bg-gray-800" />
            <div className="h-10 w-3/5 rounded bg-[#E5E9ED] dark:bg-gray-800" />
          </div>
          <div className="h-4 w-full max-w-md rounded bg-[#E5E9ED] dark:bg-gray-800" />
          <div className="pt-2">
            <div className="h-11 w-36 rounded-full bg-[#EAF8F1] dark:bg-gray-800" />
          </div>
        </div>
        <div className="md:col-span-6 flex justify-end">
          <div className="h-72 w-72 rounded-xl bg-[#E5E9ED] dark:bg-gray-800" />
        </div>
      </div>
    </div>
  );
};

export const OrdersSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-5">
        <div className="h-4 w-32 rounded bg-[#E5E9ED] dark:bg-gray-800" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-[#E5E9ED] bg-white p-4 space-y-3 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-28 rounded bg-[#E5E9ED] dark:bg-gray-800" />
                <div className="h-5 w-20 rounded bg-[#EAF8F1] dark:bg-gray-800" />
              </div>
              <div className="h-3 w-40 rounded bg-[#F8FAF9] dark:bg-gray-800" />
            </div>
          ))}
        </div>
      </div>

      <div className="hidden lg:col-span-7 lg:block">
        <div className="min-h-[380px] rounded-xl border border-[#E5E9ED] bg-white p-6 space-y-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-[#E5E9ED] pb-4 dark:border-gray-800">
            <div className="space-y-1.5">
              <div className="h-5 w-36 rounded bg-[#E5E9ED] dark:bg-gray-800" />
              <div className="h-3 w-48 rounded bg-[#F8FAF9] dark:bg-gray-800" />
            </div>
            <div className="h-8 w-24 rounded-lg bg-[#EAF8F1] dark:bg-gray-800" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-[#F8FAF9] border border-[#E5E9ED] dark:bg-gray-800" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-40 rounded bg-[#E5E9ED] dark:bg-gray-800" />
                  <div className="h-3 w-20 rounded bg-[#F8FAF9] dark:bg-gray-800" />
                </div>
                <div className="h-4 w-12 rounded bg-[#E5E9ED] dark:bg-gray-800" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const StorefrontSkeleton: React.FC = () => {
  return (
    <div>
      <HeroBannerSkeleton />
      <div className="mx-auto w-full max-w-[1920px] px-3 py-6 sm:px-6 lg:px-8 xl:px-10 space-y-5">
        <CategoryBarSkeleton />
        <ProductGridSkeleton count={10} />
      </div>
    </div>
  );
};

export default StorefrontSkeleton;
