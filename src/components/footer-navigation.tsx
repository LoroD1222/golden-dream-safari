import Link from "next/link";

export function FooterNavigation({quoteHref}: {quoteHref: string}) {
  const menus = [
    {title: "Trips", links: [["Wildlife safaris", "/trips"], ["Kilimanjaro trekking", "/kilimanjaro"], ["Mount Meru trekking", "/trips?category=mount-meru"], ["Zanzibar", "/trips?category=zanzibar"], ["Day trips", "/trips?category=day-trips"], ["Custom trips", "/contact#quote"]]},
    {title: "Plan", links: [["What to expect", "/#included"], ["The parks", "/trips"], ["Weather & seasons", "/contact#faq"], ["FAQ", "/contact#faq"], ["Gallery", "/reviews"]]},
    {title: "Company", links: [["About us", "/about"], ["Reviews", "/reviews"], ["Contact", "/contact"], ["Get a free quote", quoteHref]]},
  ];
  return <nav className="footer-columns" aria-label="Footer navigation">
    {menus.map(({title, links}) => <div className="footer-column" key={title}>
      <h2>{title}</h2>
      <ul>{links.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}</ul>
    </div>)}
  </nav>;
}
