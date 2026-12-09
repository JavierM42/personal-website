/** @type {import('next').NextConfig} */
const nextConfig = {
  i18n: {
    locales: ["en"],
    defaultLocale: "en",
  },
  turbopack: {
    rules: {
      // Import .svg files as React components
      "*.svg": {
        loaders: [
          {
            loader: "@svgr/webpack",
            options: {
              // SVGO's default preset, which matches the output of the
              // babel-plugin-inline-react-svg setup this replaced (including
              // removing viewBox when width and height make it redundant)
              svgoConfig: { plugins: ["preset-default"] },
            },
          },
        ],
        as: "*.js",
      },
    },
  },
};

module.exports = nextConfig;
