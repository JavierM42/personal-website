/** @type {import('next').NextConfig} */
const nextConfig = {
  // The resume is the PDF itself (made by npm run resume, see app/resume-source)
  redirects() {
    return [
      {
        source: "/resume",
        destination: "/javier-morales-resume.pdf",
        permanent: false,
      },
    ];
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
