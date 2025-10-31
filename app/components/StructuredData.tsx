export default function StructuredData() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://smutstoryfinder.ai/#website",
        "url": "https://smutstoryfinder.ai/",
        "name": "Smut Story Finder",
        "description": "AI-powered smut story generator for creating personalized adult stories",
        "publisher": {
          "@id": "https://smutstoryfinder.ai/#organization"
        },
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://smutstoryfinder.ai/explore?q={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "Organization",
        "@id": "https://smutstoryfinder.ai/#organization",
        "name": "Smut Story Finder",
        "url": "https://smutstoryfinder.ai/",
        "logo": {
          "@type": "ImageObject",
          "url": "https://smutstoryfinder.ai/header-logo.webp"
        },
        "sameAs": []
      },
      {
        "@type": "WebApplication",
        "name": "Smut Story Generator",
        "url": "https://smutstoryfinder.ai/create",
        "applicationCategory": "Entertainment",
        "operatingSystem": "Any",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        },
        "description": "Free AI-powered smut story generator with customizable themes and characters"
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
