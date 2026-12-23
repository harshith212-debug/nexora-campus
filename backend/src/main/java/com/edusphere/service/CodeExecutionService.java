package com.edusphere.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class CodeExecutionService {

    @Value("${edusphere.compiler.allow-unsafe-local:false}")
    private boolean allowUnsafeLocal;

    private final int timeoutSeconds;
    private final int maxOutputBytes;
    private final Path workDir;

    public record ExecutionResult(
            String status,
            String stdout,
            String stderr,
            String compileOutput,
            long executionTimeMs
    ) {}

    public record CodeFile(String name, String content) {}

    public CodeExecutionService(
            @Value("${edusphere.compiler.timeout-seconds:5}") int timeoutSeconds,
            @Value("${edusphere.compiler.max-output-bytes:32768}") int maxOutputBytes,
            @Value("${edusphere.compiler.work-dir:./data/sandbox}") String workDir) {
        this.timeoutSeconds = timeoutSeconds;
        this.maxOutputBytes = maxOutputBytes;
        this.workDir = Paths.get(workDir).toAbsolutePath().normalize();
    }

    public ExecutionResult execute(String language, List<CodeFile> files, String stdin) {
        if (!allowUnsafeLocal) {
            return new ExecutionResult("ERROR", "", "Server-side execution is disabled until an isolated compiler service is configured. Local execution is for trusted development only.", "", 0);
        }
        if (files == null || files.isEmpty()) {
            return new ExecutionResult("ERROR", "", "No source files provided.", "", 0);
        }

        Path sandboxDir = null;
        long start = System.currentTimeMillis();
        try {
            Files.createDirectories(workDir);
            sandboxDir = Files.createTempDirectory(workDir, "run-");

            for (CodeFile f : files) {
                String safeName = Paths.get(f.name()).getFileName().toString();
                if (safeName.isBlank()) continue;
                Files.writeString(sandboxDir.resolve(safeName), f.content() == null ? "" : f.content(), StandardCharsets.UTF_8);
            }

            String lang = language == null ? "python" : language.toLowerCase(Locale.ROOT).trim();
            return switch (lang) {
                case "python", "py" -> runPython(sandboxDir, files.get(0).name(), stdin, start);
                case "java" -> runJava(sandboxDir, files, stdin, start);
                case "c" -> runNative(sandboxDir, files, stdin, start, false);
                case "cpp", "c++" -> runNative(sandboxDir, files, stdin, start, true);
                default -> new ExecutionResult("ERROR", "", "Unsupported server-side language: " + language + ". Use live preview for HTML/CSS/JS.", "", 0);
            };
        } catch (Exception e) {
            return new ExecutionResult("ERROR", "", "Sandbox error: " + e.getMessage(), "", System.currentTimeMillis() - start);
        } finally {
            if (sandboxDir != null) {
                deleteRecursively(sandboxDir);
            }
        }
    }

    private ExecutionResult runPython(Path dir, String entryFile, String stdin, long start) throws Exception {
        String safeEntry = Paths.get(entryFile).getFileName().toString();
        List<String> cmd = List.of("python", "-I", safeEntry);
        ProcessOutput runOut = runProcess(cmd, dir, stdin);
        long elapsed = System.currentTimeMillis() - start;
        if (runOut.timedOut) {
            return new ExecutionResult("TIMEOUT", runOut.stdout, "Execution timed out after " + timeoutSeconds + "s.", "", elapsed);
        }
        String status = runOut.exitCode == 0 ? "SUCCESS" : "RUNTIME_ERROR";
        return new ExecutionResult(status, runOut.stdout, runOut.stderr, "", elapsed);
    }

    private ExecutionResult runJava(Path dir, List<CodeFile> files, String stdin, long start) throws Exception {
        String mainClass = "Main";
        List<String> javaFiles = new ArrayList<>();
        Pattern publicClass = Pattern.compile("public\\s+class\\s+(\\w+)");
        for (CodeFile f : files) {
            String safe = Paths.get(f.name()).getFileName().toString();
            if (safe.endsWith(".java")) {
                javaFiles.add(safe);
                if (f.content() != null && f.content().contains("main(")) {
                    Matcher m = publicClass.matcher(f.content());
                    if (m.find()) {
                        mainClass = m.group(1);
                    } else {
                        mainClass = safe.substring(0, safe.length() - 5);
                    }
                }
            }
        }
        if (javaFiles.isEmpty()) {
            return new ExecutionResult("ERROR", "", "No .java file found.", "", 0);
        }

        List<String> compileCmd = new ArrayList<>();
        compileCmd.add("javac");
        compileCmd.addAll(javaFiles);
        ProcessOutput compileOut = runProcess(compileCmd, dir, "");
        if (compileOut.timedOut || compileOut.exitCode != 0) {
            return new ExecutionResult("COMPILE_ERROR", "", compileOut.stderr, compileOut.stdout + compileOut.stderr, System.currentTimeMillis() - start);
        }

        List<String> runCmd = List.of("java", "-Xmx128m", "-cp", ".", mainClass);
        ProcessOutput runOut = runProcess(runCmd, dir, stdin);
        long elapsed = System.currentTimeMillis() - start;
        if (runOut.timedOut) {
            return new ExecutionResult("TIMEOUT", runOut.stdout, "Execution timed out after " + timeoutSeconds + "s.", compileOut.stdout, elapsed);
        }
        String status = runOut.exitCode == 0 ? "SUCCESS" : "RUNTIME_ERROR";
        return new ExecutionResult(status, runOut.stdout, runOut.stderr, compileOut.stdout, elapsed);
    }

    private ExecutionResult runNative(Path dir, List<CodeFile> files, String stdin, long start, boolean isCpp) throws Exception {
        String compiler = isCpp ? "g++" : "gcc";
        String ext = isCpp ? ".cpp" : ".c";
        List<String> srcFiles = new ArrayList<>();
        for (CodeFile f : files) {
            String safe = Paths.get(f.name()).getFileName().toString();
            if (safe.endsWith(ext) || (!isCpp && safe.endsWith(".c")) || (isCpp && (safe.endsWith(".cc") || safe.endsWith(".cxx")))) {
                srcFiles.add(safe);
            }
        }
        if (srcFiles.isEmpty()) {
            srcFiles.add(Paths.get(files.get(0).name()).getFileName().toString());
        }

        String outBinary = System.getProperty("os.name").toLowerCase(Locale.ROOT).contains("win") ? "program.exe" : "./program";
        List<String> compileCmd = new ArrayList<>();
        compileCmd.add(compiler);
        compileCmd.addAll(srcFiles);
        compileCmd.add("-o");
        compileCmd.add(dir.resolve(outBinary.replace("./", "")).toString());

        ProcessOutput compileOut;
        try {
            compileOut = runProcess(compileCmd, dir, "");
        } catch (IOException ioe) {
            return new ExecutionResult(
                    "COMPILER_UNAVAILABLE",
                    "",
                    "Native compiler '" + compiler + "' is unavailable on this server (" + ioe.getMessage() + "). Install GCC/MinGW or use Docker sandbox.",
                    "",
                    System.currentTimeMillis() - start
            );
        }

        if (compileOut.timedOut || compileOut.exitCode != 0) {
            return new ExecutionResult("COMPILE_ERROR", "", compileOut.stderr, compileOut.stdout + compileOut.stderr, System.currentTimeMillis() - start);
        }

        List<String> runCmd = List.of(dir.resolve(outBinary.replace("./", "")).toString());
        ProcessOutput runOut = runProcess(runCmd, dir, stdin);
        long elapsed = System.currentTimeMillis() - start;
        if (runOut.timedOut) {
            return new ExecutionResult("TIMEOUT", runOut.stdout, "Execution timed out after " + timeoutSeconds + "s.", "", elapsed);
        }
        String status = runOut.exitCode == 0 ? "SUCCESS" : "RUNTIME_ERROR";
        return new ExecutionResult(status, runOut.stdout, runOut.stderr, "", elapsed);
    }

    private record ProcessOutput(int exitCode, String stdout, String stderr, boolean timedOut) {}

    private ProcessOutput runProcess(List<String> command, Path dir, String stdin) throws IOException, InterruptedException {
        ProcessBuilder pb = new ProcessBuilder(command);
        pb.directory(dir.toFile());
        Process process = pb.start();

        if (stdin != null && !stdin.isEmpty()) {
            try (OutputStream os = process.getOutputStream()) {
                os.write(stdin.getBytes(StandardCharsets.UTF_8));
                os.flush();
            }
        } else {
            process.getOutputStream().close();
        }

        ByteArrayOutputStream stdoutBuf = new ByteArrayOutputStream();
        ByteArrayOutputStream stderrBuf = new ByteArrayOutputStream();

        Thread tOut = Thread.startVirtualThread(() -> readLimited(process.getInputStream(), stdoutBuf));
        Thread tErr = Thread.startVirtualThread(() -> readLimited(process.getErrorStream(), stderrBuf));

        boolean finished = process.waitFor(timeoutSeconds, TimeUnit.SECONDS);
        if (!finished) {
            process.destroyForcibly();
            tOut.join(500);
            tErr.join(500);
            return new ProcessOutput(-1, stdoutBuf.toString(StandardCharsets.UTF_8), stderrBuf.toString(StandardCharsets.UTF_8), true);
        }
        tOut.join(500);
        tErr.join(500);
        return new ProcessOutput(process.exitValue(), stdoutBuf.toString(StandardCharsets.UTF_8), stderrBuf.toString(StandardCharsets.UTF_8), false);
    }

    private void readLimited(InputStream is, ByteArrayOutputStream out) {
        byte[] buf = new byte[1024];
        int total = 0;
        try {
            int read;
            while ((read = is.read(buf)) != -1) {
                if (total < maxOutputBytes) {
                    int allowed = Math.min(read, maxOutputBytes - total);
                    out.write(buf, 0, allowed);
                    total += allowed;
                }
            }
        } catch (IOException ignored) {}
    }

    private void deleteRecursively(Path path) {
        try (var stream = Files.walk(path)) {
            stream.sorted(Comparator.reverseOrder()).forEach(p -> {
                try { Files.deleteIfExists(p); } catch (IOException ignored) {}
            });
        } catch (IOException ignored) {}
    }
}
