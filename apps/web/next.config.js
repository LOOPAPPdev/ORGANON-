/** @type {import('next').NextConfig} */
const nextConfig = {
  // @polis/ui é publicado como TypeScript fonte; o Next precisa transpilá-lo.
  transpilePackages: ["@polis/ui", "@polis/tokens"],
};

export default nextConfig;
