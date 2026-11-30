/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    // La página de Venus retrógrado se retiró el 30-11-2026: sus enlaces (con y sin tilde) llevan a la campaña vigente.
    // Temporal (307), para poder cambiar el destino cuando termine la campaña.
    return [
      { source: "/venus-retrogrado", destination: "/luna-nueva-sagitario", permanent: false },
      { source: "/venus-retr%C3%B3grado", destination: "/luna-nueva-sagitario", permanent: false },
    ];
  },
  // La base de lugares se lee del disco en el servidor: hay que incluirla en la función.
  outputFileTracingIncludes: {
    "/api/lugares": ["./lib/places/places.tsv.gz"],
  },
};

export default nextConfig;
