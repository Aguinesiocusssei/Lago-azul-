interface SectionDividerTitleProps {
  title: string;
  subtitle?: string;
}

export function SectionDividerTitle({ title, subtitle }: SectionDividerTitleProps) {
  return (
    <div className="text-center mb-10">
      <div className="flex items-center justify-center gap-4 sm:gap-6 max-w-3xl mx-auto px-4">
        <span
          aria-hidden="true"
          className="hidden sm:block h-[2px] flex-1 bg-gradient-to-r from-transparent to-[#FF5500]"
        />
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight text-balance">
          {title}
        </h2>
        <span
          aria-hidden="true"
          className="hidden sm:block h-[2px] flex-1 bg-gradient-to-l from-transparent to-[#FF5500]"
        />
      </div>
      {subtitle && (
        <p className="mt-2.5 text-base sm:text-lg text-[#4A4A4A] max-w-xl mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
}
