import { Helmet } from "react-helmet-async";
import { SITE_URL, PROFILE, buildHomeSchema } from "../data/site";

const url = `${SITE_URL}/`;
const homeSchema = buildHomeSchema();

export default function HomeMeta() {
  return (
    <Helmet>
      <title>{PROFILE.title}</title>
      <meta name="description" content={PROFILE.description} />
      <meta name="keywords" content={PROFILE.keywords.join(", ")} />
      <meta name="author" content={PROFILE.name} />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={url} />
      <link rel="alternate" type="text/markdown" href={`${SITE_URL}/index.md`} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content={PROFILE.siteName} />
      <meta property="og:title" content={PROFILE.title} />
      <meta property="og:description" content={PROFILE.ogDescription} />
      <meta property="og:image" content={PROFILE.image} />
      <meta property="og:image:width" content={String(PROFILE.imageWidth)} />
      <meta property="og:image:height" content={String(PROFILE.imageHeight)} />
      <meta property="og:locale" content="en_US" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={PROFILE.title} />
      <meta name="twitter:description" content={PROFILE.twitterDescription} />
      <meta name="twitter:image" content={PROFILE.image} />
      <script type="application/ld+json">{JSON.stringify(homeSchema)}</script>
    </Helmet>
  );
}
