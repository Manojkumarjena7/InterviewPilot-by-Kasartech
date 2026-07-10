"use client";

export function AppLogo() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary">
        <span className="text-sm font-bold text-white">IP</span>
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-bold text-neutral-900">InterviewPilot</span>
        <span className="text-2xs text-neutral-500">by Shivam Tech</span>
      </div>
    </div>
  );
}
