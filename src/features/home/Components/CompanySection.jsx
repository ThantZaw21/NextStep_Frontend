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
    <section className="relative overflow-hidden border-y border-[#CBE9FD]/50 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Heading */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#1951FC]">
            Our company network
          </p>

          <h2 className="text-2xl font-semibold tracking-tight text-[#03195B] sm:text-3xl">
            Connect with companies
            <span className="text-[#1951FC]"> that move you forward.</span>
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#71717A] sm:text-base">
            Discover exciting career opportunities and connect with
            organizations looking for talented people like you.
          </p>
        </div>

        {/* Company Logos */}
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-10 sm:gap-x-16 lg:gap-x-20">
          {companies.map((company) => (
            <div
              key={company.name}
              title={company.name}
              className="group flex h-12 items-center justify-center"
            >
              <img
                src={company.logo}
                alt={`${company.name} logo`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  e.currentTarget.nextElementSibling.style.display = "block";
                }}
                className="h-8 w-auto max-w-[120px] object-contain opacity-60 grayscale transition-all duration-300 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0"
              />

              <span className="hidden text-lg font-bold tracking-tight text-[#03195B]">
                {company.name}
              </span>
            </div>
          ))}
        </div>

        {/* Bottom Note */}
        <div className="mt-12 flex items-center justify-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1951FC]" />

          <p className="text-xs font-medium tracking-wide text-[#A1A1AA]">
            Your next opportunity starts here.
          </p>
        </div>
      </div>
    </section>
  );
}
