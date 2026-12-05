import { Helmet } from "react-helmet-async";
import { useSite } from "../../context/SiteContext";

export default function Seo({ title, description }) {
  const site = useSite();
  const full = title ? `${title} | ${site.brandName}` : `${site.brandName} | ${site.seoTagline}`;
  return (
    <Helmet>
      <title>{full}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" content={full} />
      {description && <meta property="og:description" content={description} />}
    </Helmet>
  );
}
