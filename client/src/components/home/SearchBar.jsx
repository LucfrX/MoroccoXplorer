import { Search } from "lucide-react";

export default function SearchBar({
  inputRef,
  value,
  onChange,
  onSubmit,
  placeholder = "Places, riads, food, tours...",
  submitLabel = "Search",
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl bg-white/95 p-1.5 shadow-[0_8px_32px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/80 backdrop-blur-xl dark:bg-slate-900/80 dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)] dark:ring-white/10"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3 sm:pr-2">
        <div className="flex min-h-[52px] flex-1 items-center gap-3 px-4 sm:px-5">
          <Search
            className="h-5 w-5 shrink-0 text-[#006233] opacity-80 dark:text-[#34d399]"
            strokeWidth={2}
          />
          <input
            ref={inputRef}
            value={value}
            onChange={onChange}
            name="q"
            placeholder={placeholder}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>
        <button
          type="submit"
          className="mx-1 mb-1 shrink-0 rounded-xl bg-[#006233] px-8 py-3 text-[15px] font-semibold text-white shadow-sm transition duration-300 hover:brightness-110 active:scale-[0.98] dark:bg-[#2dd36f] dark:text-slate-950 dark:hover:brightness-105 sm:mx-0 sm:mb-0 sm:rounded-full sm:py-3.5"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
