import { Helmet } from "react-helmet-async";

const url = "https://www.samratjha.com/";
const title = "Samrat Jha | AI Engineer & Infrastructure Architect";
const image = `${url}personalLogo.png`;

export default function HomeMeta() {
  return (
    <Helmet>
      <title>{title}</title>
      <meta
        name="description"
        content="AI engineer at NVIDIA, 7+ years architecting large-scale distributed systems at AWS. Portfolio, technical blog, and infrastructure projects."
      />
      <meta
        name="keywords"
        content="Samrat Jha, AI Engineer, AWS, Generative AI, Machine Learning, Infrastructure Architect, Distributed Systems, Cloud Architecture, Large-Scale Systems, Portfolio"
      />
      <meta name="author" content="Samrat Jha" />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content="Samrat Jha Portfolio" />
      <meta property="og:title" content={title} />
      <meta
        property="og:description"
        content="AI engineer at NVIDIA, backed by 7+ years architecting large-scale distributed systems at AWS. Explore my portfolio and technical blog."
      />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="512" />
      <meta property="og:image:height" content="512" />
      <meta property="og:locale" content="en_US" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={title} />
      <meta
        name="twitter:description"
        content="AI engineer at NVIDIA, backed by 7+ years architecting large-scale distributed systems at AWS. Portfolio & technical blog."
      />
      <meta name="twitter:image" content={image} />
    </Helmet>
  );
}
