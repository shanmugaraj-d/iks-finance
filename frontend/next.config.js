module.exports = { output: "export", trailingSlash: true, images: { unoptimized: true }, experimental: { cpus: 2, workerThreads: process.env.NEXT_THREAD_BUILD === "1", webpackBuildWorker: false } };
