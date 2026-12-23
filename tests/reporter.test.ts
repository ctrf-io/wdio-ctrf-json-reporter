import assert from "node:assert/strict";
import { validateStrict } from "ctrf";
import { beforeAll, beforeEach, describe, expect, test } from "vitest";
import { getRunnerForSuite, SUITES } from "./testdata";
import GenerateCtrfReport from "../src";
import * as fs from "fs";
import { type CtrfReporterConfigOptions } from "../src/reporter";

const mockOptions: CtrfReporterConfigOptions = {
	logFile: "ctrf-report.log", // only used in vitest
};
let tmpReporter: GenerateCtrfReport;

beforeAll(() => {
	fs.rmSync("ctrf", { recursive: true, force: true });
});

describe("Reporter output", () => {
	test("! Passed tests in suite", async () => {
		const suite = Object.values(SUITES)[0];
		tmpReporter = new GenerateCtrfReport(mockOptions);
		tmpReporter.onRunnerStart(getRunnerForSuite(suite));
		tmpReporter.onSuiteStart(suite as any);
		tmpReporter.onTestStart(suite.tests[0] as any);
		tmpReporter.onTestStart(suite.tests[1] as any);
		tmpReporter.onTestEnd(suite.tests[0] as any);
		tmpReporter.onTestEnd(suite.tests[1] as any);
		tmpReporter.onSuiteEnd(suite as any);
		tmpReporter.onRunnerEnd(getRunnerForSuite(suite));
		expect(tmpReporter.ctrfReport.results).toMatchObject({
			summary: {
				failed: 0,
				other: 0,
				passed: 2,
				pending: 0,
				skipped: 0,
				start: expect.any(Number),
				stop: expect.any(Number),
				tests: 2,
			},
			tests: [
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: undefined,
					name: suite.tests[0].title,
					rawStatus: "passed",
					retries: 0,
					start: expect.any(Number),
					status: "passed",
					suite: [suite.fullTitle],
					trace: undefined,
					type: "e2e",
				},
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: undefined,
					name: suite.tests[1].title,
					rawStatus: "passed",
					retries: 0,
					start: expect.any(Number),
					status: "passed",
					suite: [suite.fullTitle],
					trace: undefined,
					type: "e2e",
				},
			],
			tool: {
				name: "webdriverio",
			},
		});
	});

	test("! Skipped test in suite", () => {
		const suite = SUITES.suite_1passed_1skipped;
		tmpReporter = new GenerateCtrfReport(mockOptions);
		tmpReporter.onTestStart(suite as any);
		tmpReporter.onRunnerStart(getRunnerForSuite(suite));
		tmpReporter.onSuiteStart(suite as any);
		tmpReporter.onTestStart(suite.tests[0] as any);
		tmpReporter.onTestStart(suite.tests[1] as any);
		tmpReporter.onTestEnd(suite.tests[0] as any);
		tmpReporter.onTestEnd(suite.tests[1] as any);
		tmpReporter.onSuiteEnd(suite as any);
		tmpReporter.onRunnerEnd(getRunnerForSuite(suite));

		expect(tmpReporter.ctrfReport.results).toMatchObject({
			summary: {
				failed: 0,
				other: 0,
				passed: 1,
				pending: 0,
				skipped: 1,
				start: expect.any(Number),
				stop: expect.any(Number),
				tests: 2,
			},
			tests: [
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: undefined,
					name: suite.tests[0].title,
					rawStatus: "passed",
					retries: 0,
					start: 1753042662000,
					status: "passed",
					suite: [suite.fullTitle],
					trace: undefined,
					type: "e2e",
				},
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: undefined,
					name: suite.tests[1].title,
					rawStatus: "skipped",
					retries: 0,
					start: 1753042662000,
					status: "skipped",
					suite: [suite.fullTitle],
					trace: undefined,
					type: "e2e",
				},
			],
			tool: {
				name: "webdriverio",
			},
		});
	});

	test("! Failed test in suite", () => {
		const suite = SUITES.suite_1passed_1failed;
		tmpReporter = new GenerateCtrfReport(mockOptions);
		tmpReporter.onTestStart(suite as any);
		tmpReporter.onRunnerStart(getRunnerForSuite(suite));
		tmpReporter.onSuiteStart(suite as any);
		tmpReporter.onTestStart(suite.tests[0] as any);
		tmpReporter.onTestStart(suite.tests[1] as any);
		tmpReporter.onTestEnd(suite.tests[0] as any);
		tmpReporter.onTestEnd(suite.tests[1] as any);
		tmpReporter.onSuiteEnd(suite as any);
		tmpReporter.onRunnerEnd(getRunnerForSuite(suite));

		expect(tmpReporter.ctrfReport.results).toMatchObject({
			summary: {
				failed: 1,
				other: 0,
				passed: 1,
				pending: 0,
				skipped: 0,
				start: expect.any(Number),
				stop: expect.any(Number),
				tests: 2,
			},
			tests: [
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: undefined,
					name: suite.tests[0].title,
					rawStatus: "passed",
					retries: 0,
					start: 1753042662000,
					status: "passed",
					suite: [suite.fullTitle],
					trace: undefined,
					type: "e2e",
				},
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: suite.tests[1].error?.message,
					name: suite.tests[1].title,
					rawStatus: "failed",
					retries: 0,
					start: 1753042662000,
					status: "failed",
					suite: [suite.fullTitle],
					trace: suite.tests[1].error?.stack,
					type: "e2e",
				},
			],
			tool: {
				name: "webdriverio",
			},
		});
	});

	test("! Failed test with retries in suite", () => {
		const suite = SUITES.suite_1failed_withRetries;
		tmpReporter = new GenerateCtrfReport(mockOptions);
		tmpReporter.onTestStart(suite as any);
		tmpReporter.onRunnerStart(getRunnerForSuite(suite));
		tmpReporter.onSuiteStart(suite as any);
		tmpReporter.onTestStart(suite.tests[0] as any);
		tmpReporter.onTestEnd(suite.tests[0] as any);
		tmpReporter.onSuiteEnd(suite as any);
		tmpReporter.onRunnerEnd(getRunnerForSuite(suite));

		expect(tmpReporter.ctrfReport.results).toMatchObject({
			summary: {
				failed: 1,
				other: 0,
				passed: 0,
				pending: 0,
				skipped: 0,
				start: expect.any(Number),
				stop: expect.any(Number),
				tests: 1,
			},
			tests: [
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: suite.tests[0].error?.message,
					name: suite.tests[0].title,
					rawStatus: "failed",
					retries: suite.tests[0].retries,
					retryAttempts: [
						{ attempt: 1, status: "failed" },
						{ attempt: 2, status: "failed" },
					],
					start: 1753042662000,
					status: "failed",
					suite: [suite.fullTitle],
					trace: suite.tests[0].error?.stack,
					type: "e2e",
				},
			],
			tool: {
				name: "webdriverio",
			},
		});
	});

	test("! Passed test with retries in suite", () => {
		const suite = SUITES.suite_1passed_withRetries;
		tmpReporter = new GenerateCtrfReport(mockOptions);
		tmpReporter.onTestStart(suite as any);
		tmpReporter.onRunnerStart(getRunnerForSuite(suite));
		tmpReporter.onSuiteStart(suite as any);
		tmpReporter.onTestStart(suite.tests[0] as any);
		tmpReporter.onTestEnd(suite.tests[0] as any);
		tmpReporter.onSuiteEnd(suite as any);
		tmpReporter.onRunnerEnd(getRunnerForSuite(suite));

		expect(tmpReporter.ctrfReport.results).toMatchObject({
			summary: {
				failed: 0,
				other: 0,
				passed: 1,
				pending: 0,
				skipped: 0,
				start: expect.any(Number),
				stop: expect.any(Number),
				tests: 1,
			},
			tests: [
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: true,
					message: undefined,
					name: suite.tests[0].title,
					rawStatus: "passed",
					retries: suite.tests[0].retries,
					retryAttempts: [{ attempt: 1, status: "failed" }],
					start: 1753042662000,
					status: "passed",
					suite: [suite.fullTitle],
					trace: undefined,
					type: "e2e",
				},
			],
			tool: {
				name: "webdriverio",
			},
		});
	});

	describe("! Spec Retry for 1 Failed test", () => {
		const suite = { ...SUITES.suite_1passed_1failed };
		suite.file = `${suite.file}.retrySpec`;
		const test0 = suite.tests[0];
		const test1 = suite.tests[1];

		beforeEach(() => {
			tmpReporter = new GenerateCtrfReport({
				...mockOptions,
				runId: "spec-retry-run",
			});
		});

		test("first run - 1 passed, 1 failure, 0 flaky", () => {
			tmpReporter.onRunnerStart({
				...getRunnerForSuite(suite),
				retries: 1,
			} as any);
			tmpReporter.onSuiteStart(suite as any);
			tmpReporter.onTestStart(test0 as any);
			tmpReporter.onTestEnd(test0 as any);
			tmpReporter.onTestStart(test1 as any);
			tmpReporter.onTestEnd(test1 as any);
			tmpReporter.onSuiteEnd(suite as any);
			tmpReporter.onRunnerEnd(getRunnerForSuite(suite));

			expect(tmpReporter.ctrfReport.results.summary).toMatchObject({
				failed: 1,
				other: 0,
				passed: 1,
				pending: 0,
				skipped: 0,
				start: expect.any(Number),
				stop: expect.any(Number),
				tests: 2,
			});

			expect(tmpReporter.ctrfReport.results.tests).toMatchObject([
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: undefined,
					name: suite.tests[0].title,
					rawStatus: "passed",
					retries: 0,
					start: 1753042662000,
					status: "passed",
					suite: [suite.fullTitle],
					trace: undefined,
					type: "e2e",
				},
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: suite.tests[1].error?.message,
					name: suite.tests[1].title,
					rawStatus: "failed",
					retries: 0,
					start: 1753042662000,
					status: "failed",
					suite: [suite.fullTitle],
					trace: suite.tests[1].error?.stack,
					type: "e2e",
				},
			]);
		});

		test("second run - 1 passed, 1 failure, 0 flaky", () => {
			tmpReporter.onRunnerStart({
				...getRunnerForSuite(suite),
				retries: 1,
			} as any);
			tmpReporter.onSuiteStart(suite as any);
			tmpReporter.onTestStart(test0 as any);
			tmpReporter.onTestEnd(test0 as any);
			tmpReporter.onTestStart(test1 as any);
			tmpReporter.onTestEnd(test1 as any);
			tmpReporter.onSuiteEnd(suite as any);
			tmpReporter.onRunnerEnd(getRunnerForSuite(suite));

			expect(tmpReporter.ctrfReport.results.summary).toMatchObject({
				failed: 1,
				other: 0,
				passed: 1,
				pending: 0,
				skipped: 0,
				start: expect.any(Number),
				stop: expect.any(Number),
				tests: 2,
			});

			expect(tmpReporter.ctrfReport.results.tests).toMatchObject([
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: undefined,
					name: suite.tests[0].title,
					rawStatus: "passed",
					start: 1753042662000,
					status: "passed",
					suite: [suite.fullTitle],
					trace: undefined,
					type: "e2e",
				},
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: suite.tests[1].error?.message,
					name: suite.tests[1].title,
					rawStatus: "failed",
					retries: 1,
					start: 1753042662000,
					status: "failed",
					suite: [suite.fullTitle],
					trace: suite.tests[1].error?.stack,
					type: "e2e",
				},
			]);
		});

		test("third run - 2 passed, 0 failures, 1 flaky", () => {
			const test1fixed = { ...test1 };
			test1fixed.error = undefined;
			test1fixed.state = "passed";

			tmpReporter.onRunnerStart({
				...getRunnerForSuite(suite),
				retries: 1,
			} as any);
			tmpReporter.onSuiteStart(suite as any);
			tmpReporter.onTestStart(test0 as any);
			tmpReporter.onTestEnd(test0 as any);
			tmpReporter.onTestStart(test1fixed as any);
			tmpReporter.onTestEnd(test1fixed as any);
			tmpReporter.onSuiteEnd(suite as any);
			tmpReporter.onRunnerEnd(getRunnerForSuite(suite));

			expect(tmpReporter.ctrfReport.results.summary).toMatchObject({
				failed: 0,
				other: 0,
				passed: 2,
				pending: 0,
				skipped: 0,
				start: expect.any(Number),
				stop: expect.any(Number),
				tests: 2,
			});

			expect(tmpReporter.ctrfReport.results.tests).toMatchObject([
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: false,
					message: undefined,
					name: suite.tests[0].title,
					rawStatus: "passed",
					start: 1753042662000,
					status: "passed",
					suite: [suite.fullTitle],
					trace: undefined,
					type: "e2e",
				},
				{
					browser: "chrome",
					duration: 0,
					filePath: suite.file,
					flaky: true,
					message: undefined,
					name: suite.tests[1].title,
					rawStatus: "passed",
					retries: 2,
					retryAttempts: [
						{ attempt: 1, status: "failed" },
						{ attempt: 2, status: "failed" },
					],
					start: 1753042662000,
					status: "passed",
					suite: [suite.fullTitle],
					trace: undefined,
					type: "e2e",
				},
			]);
		});
	});
});

describe("threadId", () => {
	const run = (
		suite: any,
		options: CtrfReporterConfigOptions = {},
		runner: Record<string, unknown> = {},
	) => {
		const reporter = new GenerateCtrfReport({ ...mockOptions, ...options });
		const runnerStats = { ...getRunnerForSuite(suite), ...runner };
		reporter.onRunnerStart(runnerStats);
		reporter.onSuiteStart(suite);
		for (const testStats of suite.tests) {
			reporter.onTestStart(testStats);
			reporter.onTestEnd(testStats);
		}
		reporter.onRunnerEnd(runnerStats);
		return reporter.ctrfReport.results.tests;
	};

	test("names the worker that ran each test", () => {
		const tests = run(SUITES.suite_2passed, {}, { cid: "0-3" });
		expect(tests.map((entry) => entry.threadId)).toEqual([
			"worker-0-3",
			"worker-0-3",
		]);
	});

	test("puts the shard label first", () => {
		const tests = run(SUITES.suite_2passed, { shardId: "2-of-4" });
		expect(tests[0].threadId).toBe("2-of-4/worker-0-0");
	});

	test("covers framework retries, which run in the same worker", () => {
		const [entry] = run(SUITES.suite_1passed_withRetries);
		expect(entry.threadId).toBe("worker-0-0");
		expect(entry.retryAttempts?.map((attempt) => attempt.threadId)).toEqual([
			"worker-0-0",
		]);
	});

	test("keeps the worker of an earlier attempt after a spec file retry", () => {
		const suite = {
			...SUITES.suite_1passed_1failed,
			file: "/tests/sample/threadId.e2e.js",
		};
		const options = { runId: "thread-id-run" };
		run(suite, options, { cid: "0-1" });
		const tests = run(suite, options, { cid: "0-2", retry: 1 });

		const retried = tests.find((entry) => entry.status === "failed");
		expect(retried?.threadId).toBe("worker-0-2");
		expect(retried?.retryAttempts?.map((attempt) => attempt.threadId)).toEqual([
			"worker-0-1",
		]);
	});

	test("is omitted from minimal reports and without a cid", () => {
		expect(
			run(SUITES.suite_2passed, { minimal: true })[0].threadId,
		).toBeUndefined();
		expect(
			run(SUITES.suite_2passed, {}, { cid: undefined })[0].threadId,
		).toBeUndefined();
	});
});

describe("Reporter params", () => {
	test("all params + capabilities", () => {
		const suite = SUITES.suite_2passed;
		suite.file = "fullParams.test.ts";
		const input = {
			appName: "testApp",
			appVersion: "1.0.0",
			buildUrl: "http://example.com",
			buildNumber: 100,
			buildName: "test build",
			osPlatform: "darwin",
			osVersion: "10.15.7",
			osRelease: "latest",
		};
		const runner = getRunnerForSuite(suite);
		const outputDir = "ctrfCustom";
		const tmpReporter = new GenerateCtrfReport({
			...input,
			...mockOptions,
			outputDir,
		});
		tmpReporter.onRunnerStart(runner);
		tmpReporter.onSuiteStart(suite as any);
		tmpReporter.onTestEnd(suite.tests[0] as any);
		tmpReporter.onTestEnd(suite.tests[1] as any);
		tmpReporter.onRunnerEnd(runner);

		expect(tmpReporter.ctrfReport.results.environment).toMatchObject({
			...input,
			extra: { browserName: runner.capabilities.browserName },
		});
		expect(fs.existsSync(outputDir)).toBe(true);
		fs.rmSync(outputDir, { recursive: true, force: true });
	});

	test("minimal", () => {
		const suite = SUITES.suite_2passed;
		suite.file = "minParams.test.ts";

		tmpReporter = new GenerateCtrfReport({ ...mockOptions, minimal: true });
		tmpReporter.onRunnerStart(getRunnerForSuite(suite));
		tmpReporter.onSuiteStart(suite as any);
		tmpReporter.onTestStart(suite.tests[0] as any);
		tmpReporter.onTestEnd(suite.tests[0] as any);
		tmpReporter.onTestStart(suite.tests[1] as any);
		tmpReporter.onTestEnd(suite.tests[1] as any);
		tmpReporter.onSuiteEnd(suite as any);
		tmpReporter.onRunnerEnd(getRunnerForSuite(suite));

		expect(tmpReporter.ctrfReport.results.tests).toMatchObject([
			{
				duration: 0,
				name: "s1t1 - passed",
				status: "passed",
			},
			{
				duration: 0,
				name: "s2t2 - passed",
				status: "passed",
			},
		]);
	});

	test("strictly validates generated CTRF 0.3.0 output", () => {
		const suite = SUITES.suite_2passed;
		tmpReporter = new GenerateCtrfReport(mockOptions);
		tmpReporter.onRunnerStart(getRunnerForSuite(suite));
		tmpReporter.onSuiteStart(suite as any);
		tmpReporter.onTestStart(suite.tests[0] as any);
		tmpReporter.onTestEnd(suite.tests[0] as any);
		tmpReporter.onRunnerEnd(getRunnerForSuite(suite));

		const serializedReport = JSON.parse(JSON.stringify(tmpReporter.ctrfReport));
		expect(() => validateStrict(serializedReport)).not.toThrow();
	});
});

describe("buildNumber configuration", () => {
	for (const [buildNumber, expected, warningCount] of [
		[0, 0, 0],
		[-1, -1, 0],
		[100, 100, 0],
		[Number.MAX_SAFE_INTEGER + 1, Number.MAX_SAFE_INTEGER + 1, 0],
		[undefined, undefined, 0],
		[1.5, undefined, 1],
		[NaN, undefined, 1],
		[Infinity, undefined, 1],
		[-Infinity, undefined, 1],
	] as const) {
		test(`serializes ${String(buildNumber)} with ${warningCount} warning(s)`, () => {
			const warn = console.warn;
			const warnings: unknown[] = [];
			console.warn = (message) => warnings.push(message);
			try {
				const reporter = new GenerateCtrfReport({
					...mockOptions,
					buildNumber,
				});
				reporter.onRunnerStart(getRunnerForSuite(SUITES.suite_2passed));
				const report = JSON.parse(JSON.stringify(reporter.ctrfReport));
				assert.equal(report.results.environment?.buildNumber, expected);
				assert.equal(
					Object.hasOwn(report.results.environment ?? {}, "buildNumber"),
					expected !== undefined,
				);
				assert.equal(warnings.length, warningCount);
				if (warningCount)
					assert.equal(
						warnings[0],
						"[CTRF] buildNumber must be a finite integer; omitting invalid value.",
					);
				assert.doesNotThrow(() => validateStrict(report));
			} finally {
				console.warn = warn;
			}
		});
	}
});
