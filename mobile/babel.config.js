const path = require("path");

module.exports = function (api) {
  api.cache(true);
  const expoRoot = path.dirname(require.resolve("expo/package.json"));
  const expoPreset = require.resolve("babel-preset-expo", {
    paths: [__dirname, expoRoot],
  });

  return {
    presets: [expoPreset],
    plugins: [
      [
        "module-resolver",
        {
          root: ["./src"],
          alias: {
            "@": "./src",
          },
        },
      ],
    ],
  };
};
