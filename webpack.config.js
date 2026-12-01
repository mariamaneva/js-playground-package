const HTMLWebpackPlugin = require("html-webpack-plugin");
const path = require("path");

const packageDependencies = path.join(__dirname, "node_modules") + path.sep;
const consumerDependencies = path.join(__dirname, "../../../node_modules") + path.sep;
const packagePath = __dirname + path.sep;

module.exports = {
  mode: 'development',
  entry: "./index.ts",
  module: {
    rules: [
      {
        test: /\.(js|ts)$/,
        use: {
          loader: "ts-loader",
          options: { transpileOnly: true },
        },
        include: [
          __dirname,
          path.join(__dirname, "../../../"),
        ],
        exclude: (filePath) =>
          filePath.startsWith(packageDependencies) ||
          (filePath.startsWith(consumerDependencies) &&
            !filePath.startsWith(packagePath) &&
            filePath.endsWith(".js")),
      },
      {
        test: /\.html$/,
        use: [
          {
            loader: "html-loader",
            options: { minimize: true },
          },
        ],
      },
    ],
  },
  resolve: {
    extensions: [".ts", ".js"],
  },
  plugins: [
    new HTMLWebpackPlugin({
      template: path.join(__dirname, "index.html"),
      filename: path.join(__dirname, "build/index.html"),
    }),
  ],
  devServer: {
    static: path.join(__dirname),
    devMiddleware: {
      publicPath: "/",
    },
    compress: true,
    host: "localhost",
    port: 3000,
    open: true,
    hot: true,
    historyApiFallback: true,
    client: {
      overlay: false,
      logging: 'error',
    }
  },
  output: {
    path: path.join(__dirname, "build"),
    publicPath: ".",
    filename: "bundle.js",
    hashFunction: "sha256",
  },
};
