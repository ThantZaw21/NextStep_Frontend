const companies = [
  {
    name: "Google",
    logo: "https://www.google.com/s2/favicons?domain=google.com&sz=128",
  },
  {
    name: "Microsoft",
    logo: "https://www.google.com/s2/favicons?domain=microsoft.com&sz=128",
  },
  {
    name: "Amazon",
    logo: "https://www.google.com/s2/favicons?domain=amazon.com&sz=128",
  },
  {
    name: "LinkedIn",
    logo: "https://www.google.com/s2/favicons?domain=linkedin.com&sz=128",
  },
  {
    name: "Spotify",
    logo: "https://www.google.com/s2/favicons?domain=spotify.com&sz=128",
  },
  {
    name: "Canva",
    logo: "https://www.google.com/s2/favicons?domain=canva.com&sz=128",
  },
];

export default function CompanySection() {
  return (
    <section className="relative overflow-hidden border-y border-zinc-200/80 bg-white py-12 sm:py-14">
      <div className="mx-auto max-w-7xl px-5 sm:px-7 lg:px-8">
        {/* Heading */}
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          {/* <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#1936B8]/15 bg-[#1936B8]/[0.05] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1936B8]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1936B8]">
              Our company network
            </span>
          </div> */}

          <h2 className="text-2xl font-semibold tracking-tight text-[#18181B] sm:text-3xl">
            Connect with companies
            <span className="text-[#1936B8]"> that move you forward.</span>
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-zinc-500 sm:text-base">
            Discover exciting career opportunities and connect with
            organizations looking for talented people like you.
          </p>
        </div>

        {/* Company Logos */}
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-8 sm:gap-x-16 lg:gap-x-20">
          {companies.map((company) => (
            <div
              key={company.name}
              title={company.name}
              className="group flex h-14 items-center justify-center"
            >
              <img
                src={company.logo}
                alt={`${company.name} logo`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  e.currentTarget.nextElementSibling.style.display = "block";
                }}
                className="h-9 w-auto max-w-[120px] object-contain opacity-55 grayscale transition-all duration-300 group-hover:scale-110 group-hover:opacity-100 group-hover:grayscale-0"
              />

              <span className="hidden text-lg font-bold tracking-tight text-[#18181B]">
                {company.name}
              </span>
            </div>
          ))}
        </div>

        {/* Bottom Note */}
        <div className="mt-10 flex items-center justify-center gap-2 sm:mt-12">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1936B8]" />

          <p className="text-xs font-medium tracking-wide text-zinc-400">
            Your next opportunity starts here.
          </p>
        </div>
      </div>
    </section>
  );
}
