// Generated from packages/shared/hook-policy/src by scripts/sync-hook-policy.ts. Do not edit directly.
// packages/shared/hook-policy/src/types.ts
var ALLOW = {
	reason: "",
	verdict: "allow"
};
var ask = (reason) => ({
	reason,
	verdict: "ask"
});
// packages/shared/hook-policy/src/shell.ts
var SEPARATORS = /* @__PURE__ */ new Set([
	"&&",
	"||",
	";",
	"|",
	"&",
	"\n"
]);
/**
* Split a shell command into simple commands of unquoted words. Quotes and backslash escapes are
* resolved; command substitution and redirection are kept as plain words, which errs toward
* classifying more text as a command rather than less.
*/
var splitCommands = (command) => {
	const commands = [];
	let words = [];
	let word = "";
	let inWord = false;
	let quote;
	const endWord = () => {
		if (inWord) words.push(word);
		word = "";
		inWord = false;
	};
	const endCommand = () => {
		endWord();
		if (words.length > 0) commands.push(words);
		words = [];
	};
	for (let index = 0; index < command.length; index += 1) {
		const char = command[index];
		if (quote !== void 0) {
			if (char === quote) quote = void 0;
			else if (char === "\\" && quote === "\"" && index + 1 < command.length) {
				index += 1;
				word += command[index];
			} else word += char;
		} else if (char === "\"" || char === "'") {
			quote = char;
			inWord = true;
		} else if (char === "\\" && index + 1 < command.length) {
			index += 1;
			if (command[index] !== "\n") {
				word += command[index];
				inWord = true;
			}
		} else if (SEPARATORS.has(command.slice(index, index + 2))) {
			endCommand();
			index += 1;
		} else if (SEPARATORS.has(char)) endCommand();
		else if (char === " " || char === "	" || char === "\r") endWord();
		else {
			word += char;
			inWord = true;
		}
	}
	endCommand();
	return commands;
};
var WRAPPERS = /* @__PURE__ */ new Set([
	"command",
	"doas",
	"env",
	"exec",
	"nohup",
	"sudo",
	"time"
]);
var ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/u;
/** Drop leading environment assignments and wrapper commands such as `env` or `sudo`. */
var program = (words) => {
	let start = 0;
	while (start < words.length && (ASSIGNMENT.test(words[start]) || WRAPPERS.has(words[start]) || words[start].startsWith("-"))) start += 1;
	return words.slice(start);
};
var basename = (file) => file.slice(file.lastIndexOf("/") + 1);
var hasLong = (args, ...names) => args.some((arg) => names.some((name) => arg === name || arg.startsWith(`${name}=`)));
/** Index of the `)` that closes the `(` at `open`, skipping quoted text; the end when unclosed. */
var closingParen = (text, open) => {
	let depth = 0;
	let quote;
	for (let index = open; index < text.length; index += 1) {
		const char = text[index];
		if (quote === "'") {
			if (char === "'") quote = void 0;
		} else if (char === "\\") index += 1;
		else if (quote === "\"") {
			if (char === "\"") quote = void 0;
		} else if (char === "\"" || char === "'") quote = char;
		else if (char === "(") depth += 1;
		else if (char === ")") {
			depth -= 1;
			if (depth === 0) return index;
		}
	}
	return text.length;
};
/** Index of the backtick that closes the one at `open`; the end when unclosed. */
var closingBacktick = (text, open) => {
	for (let index = open + 1; index < text.length; index += 1) if (text[index] === "\\") index += 1;
	else if (text[index] === "`") return index;
	return text.length;
};
/** Expose subshells, process and command substitutions, and backticks as separate commands. */
var scanSubstitutions = (text, inDoubleQuotes = false) => {
	const nested = [];
	const substitutions = [];
	let plain = "";
	let inWord = inDoubleQuotes;
	let quote = inDoubleQuotes ? "\"" : void 0;
	for (let index = 0; index < text.length; index += 1) {
		const char = text[index];
		if (quote === "'") {
			plain += char;
			if (char === "'") quote = void 0;
		} else if (char === "\\") {
			plain += text.slice(index, index + 2);
			inWord ||= text[index + 1] !== "\n";
			index += 1;
		} else if (char === "`") {
			const close = closingBacktick(text, index);
			nested.push(text.slice(index + 1, close));
			plain += quote === "\"" ? "" : ";";
			inWord = true;
			index = close;
		} else if (quote === "\"") {
			if (text.startsWith("$(", index)) {
				const close = closingParen(text, index + 1);
				nested.push(text.slice(index + 2, close));
				index = close;
			} else {
				plain += char;
				if (char === "\"") quote = void 0;
			}
		} else if (/["']/u.test(char)) {
			plain += char;
			quote = char;
			inWord = true;
		} else if (char === "#" && !inWord) {
			const end = text.indexOf("\n", index);
			index = (end === -1 ? text.length : end) - 1;
		} else {
			plain += /[()`]/u.test(char) ? ";" : char;
			if (char === "(") {
				substitutions.push(/[$<>]/u.test(text.charAt(index - 1)));
				inWord = false;
			} else if (char === ")") inWord = substitutions.pop() === true;
			else inWord = !/[\s;|&]/u.test(char);
		}
	}
	return {
		nested,
		plain
	};
};
var HEREDOC = /\\.|'[^']*'|"(?:\\.|[^"\\])*"|(?<!<)<<(?<dash>-?)[ \t]*(?<quote>\\|['"]?)(?<word>[A-Za-z_][\w.-]*)['"]?/gu;
/** Remove heredoc bodies, which are data, keeping the lines that start them. */
var stripHeredocs = (command) => {
	const lines = command.split("\n");
	const kept = [];
	const expanded = [];
	for (let index = 0; index < lines.length; index += 1) {
		kept.push(lines[index]);
		const pending = [lines[index]];
		for (const text of pending) {
			const { nested, plain } = scanSubstitutions(text);
			for (const body of nested) pending.push(body);
			for (const match of plain.matchAll(HEREDOC)) {
				if (match.groups?.word === void 0) continue;
				const { dash = "", quote = "", word } = match.groups;
				const end = lines.findIndex((line, position) => position > index && (dash === "" ? line : line.replace(/^\t+/u, "")) === word);
				if (end !== -1) {
					if (quote === "") expanded.push(lines.slice(index + 1, end).join("\n"));
					index = end;
				}
			}
		}
	}
	return {
		expanded,
		text: kept.join("\n")
	};
};
/** Every command text the shell would run: the line itself, then each substitution body. */
var commandTexts = (command) => {
	const { expanded, text } = stripHeredocs(command);
	const { nested, plain } = scanSubstitutions(text);
	return [plain, ...[...nested, ...expanded.flatMap((body) => scanSubstitutions(body, true).nested)].flatMap(commandTexts)];
};
// packages/shared/hook-policy/src/env.ts
var SHELL_KEYWORDS = /* @__PURE__ */ new Set([
	"!",
	"{",
	"}",
	"do",
	"elif",
	"else",
	"if",
	"then",
	"until",
	"while"
]);
var PREFIX_COMMANDS = /* @__PURE__ */ new Set([
	"builtin",
	"command",
	"exec",
	"nohup",
	"time"
]);
var ELEVATORS = /* @__PURE__ */ new Set(["doas", "sudo"]);
var SUDO_VALUED = /* @__PURE__ */ new Set([
	"-C",
	"-D",
	"-g",
	"-h",
	"-p",
	"-R",
	"-r",
	"-T",
	"-t",
	"-U",
	"-u"
]);
var REDIRECTION = /^(?:\d+|&)?(?:<<<|<<-?|>>|>\||<>|>&|<&|>|<)/u;
var PROC_ENVIRON = /^<?\/proc\/(?:self|thread-self|\d+|\$\$|\$\{?[A-Za-z_]\w*\}?)\/(?:task\/\d+\/)?environ$/u;
/** Prefixes such as dd's `if=` that attach a file path to a single word. */
var ATTACHED_PATH = /^[A-Za-z_][A-Za-z0-9_-]*=/u;
/** Commands that name a file without printing its contents. */
var NOT_READING = /* @__PURE__ */ new Set([
	"[",
	"echo",
	"ls",
	"printf",
	"stat",
	"test"
]);
/** Words of a simple command without redirections and a trailing comment. */
var commandWords = (words) => {
	const result = [];
	for (let index = 0; index < words.length; index += 1) {
		const word = words[index];
		if (word.startsWith("#")) break;
		const attached = /^(?<head>[^<>]*[^<>\d&])[<>]/u.exec(word)?.groups?.head;
		const redirect = REDIRECTION.exec(word);
		if (attached !== void 0) result.push(attached);
		else if (redirect === null) result.push(word);
		else if (redirect[0] === word) index += 1;
	}
	return result;
};
/** Drop keywords, assignments, and wrappers that run the next word, such as `sudo` or `exec`. */
var unwrap = (words, start = 0) => {
	let index = start;
	while (index < words.length) {
		const word = words[index];
		if (SHELL_KEYWORDS.has(word) || ASSIGNMENT.test(word)) index += 1;
		else if (ELEVATORS.has(basename(word)) || PREFIX_COMMANDS.has(word)) {
			if (word === "command" && ["-v", "-V"].includes(words[index + 1])) return words.length;
			index += 1;
			while (index < words.length && words[index].startsWith("-") && words[index] !== "--") index += SUDO_VALUED.has(words[index]) || words[index] === "-a" ? 2 : 1;
			if (words[index] === "--") index += 1;
		} else break;
	}
	return index;
};
var ENV_VALUED = /* @__PURE__ */ new Set([
	"-C",
	"-u",
	"--chdir",
	"--unset"
]);
var SPLIT_PREFIX = "--split-string=";
var splitStringPayload = (arg, args, index) => {
	if (arg === "--split-string") {
		const payload = args[index + 1];
		return payload === void 0 ? void 0 : {
			next: index + 2,
			payload
		};
	}
	if (arg.startsWith(SPLIT_PREFIX)) return {
		next: index + 1,
		payload: arg.slice(15)
	};
};
var shortSplitPayload = (short, valueAt, args, index) => {
	if (valueAt === short.length - 1) {
		const payload = args[index + 1];
		return payload === void 0 ? void 0 : {
			next: index + 2,
			payload
		};
	}
	return {
		next: index + 1,
		payload: short.slice(valueAt + 1)
	};
};
var marksEmpty = (arg, flags) => arg === "-" || arg === "--ignore-environment" || flags.includes("i");
var valuedAdvance = (arg, short, valueAt) => {
	if (ENV_VALUED.has(arg)) return 2;
	if (valueAt !== -1 && valueAt === short.length - 1) return 2;
	return 1;
};
/**
* The command `env` runs after its options and assignments, or `'dump'` when it runs none and
* prints the inherited environment. `-i` starts from an empty environment, and `-S` runs a command.
*/
var envCommand = (args, start) => {
	let empty = false;
	let index = start;
	let options = true;
	const sPayloads = [];
	while (index < args.length) {
		const arg = args[index];
		if (options && arg === "--") {
			options = false;
			index += 1;
		} else if (options && arg.startsWith("-")) {
			if (["--help", "--version"].includes(arg)) return;
			if (arg.startsWith("--split-string")) {
				const parsed = splitStringPayload(arg, args, index);
				if (parsed === void 0) return;
				sPayloads.push(parsed.payload);
				index = parsed.next;
				continue;
			}
			const short = arg.startsWith("--") ? "" : arg.slice(1);
			const valueAt = short.search(/[CuS]/u);
			const flags = valueAt === -1 ? short : short.slice(0, valueAt + 1);
			if (marksEmpty(arg, flags)) empty = true;
			if (flags.includes("S")) {
				const parsed = shortSplitPayload(short, valueAt, args, index);
				if (parsed === void 0) return;
				sPayloads.push(parsed.payload);
				index = parsed.next;
				continue;
			}
			index += valuedAdvance(arg, short, valueAt);
		} else if (ASSIGNMENT.test(arg)) index += 1;
		else if (sPayloads.length > 0) break;
		else return index;
	}
	if (sPayloads.length > 0) return {
		empty,
		payloads: sPayloads
	};
	return empty ? void 0 : "dump";
};
var procEnvironDump = (raw) => {
	const proc = raw.find((word) => PROC_ENVIRON.test(word.replace(ATTACHED_PATH, "")));
	return proc === void 0 ? void 0 : `reading ${proc.replace(/^</u, "")}`;
};
var variableListingDump = (head, options, names) => {
	if (names.length > 0) return;
	if (options.length === 0) return `${head} without arguments`;
	return `${head} ${options.join(" ")} without names`;
};
var builtinDump = (head, args, options, names) => {
	if (head === "printenv") {
		if (names.length === 0 && !hasLong(options, "--help", "--version")) return "printenv without a variable name";
		return;
	}
	if (head === "set") return args.length === 0 ? "set without arguments" : void 0;
	if (head === "export") return args.every((arg) => arg === "-p") ? ["export", ...args].join(" ") : void 0;
	if (head === "declare" || head === "typeset" || head === "readonly") return variableListingDump(head, options, names);
};
/** What a simple command dumps from the environment, or undefined when it reads none of it. */
var environmentDump = (raw) => {
	const words = commandWords(raw);
	let start = unwrap(words);
	if (start >= words.length) return;
	if (!NOT_READING.has(basename(words[start]))) {
		const proc = procEnvironDump(raw);
		if (proc !== void 0) return proc;
	}
	while (basename(words[start]) === "env") {
		const next = envCommand(words, start + 1);
		if (next === "dump") return "env without a command";
		if (typeof next === "object") {
			if (next.empty) return;
			for (const payload of next.payloads) for (const payloadWords of splitCommands(payload)) {
				const inner = environmentDump(payloadWords);
				if (inner !== void 0) return `env -S ${payload} runs ${inner}`;
			}
			return;
		}
		start = next === void 0 ? words.length : unwrap(words, next);
		if (start >= words.length) return;
	}
	const head = basename(words[start]);
	const args = words.slice(start + 1);
	return builtinDump(head, args, args.filter((arg) => arg.startsWith("-")), args.filter((arg) => !arg.startsWith("-")));
};
/**
* Ask before a shell command prints the whole environment, which puts every secret in it into the
* transcript: `env` or `printenv` alone, `env -S` running a dump, `set`/`export`/`declare`/
* `typeset`/`readonly` without names, or reading `/proc/<pid>/environ`, anywhere in a pipeline,
* list, subshell, or substitution.
*/
var classifyEnvDump = (command) => {
	for (const text of commandTexts(command)) for (const words of splitCommands(text)) {
		const dump = environmentDump(words);
		if (dump !== void 0) return ask(`${dump} prints the whole environment, secrets included, into the transcript; read the one variable by name (printenv NAME), and for a secret check presence only ([ -n "$NAME" ] && echo set)`);
	}
	return ALLOW;
};
// packages/shared/hook-policy/src/git.ts
/** Git options before the subcommand that take a separate value. */
var GIT_VALUED_OPTIONS = /* @__PURE__ */ new Set([
	"-C",
	"-c",
	"--config-env",
	"--exec-path",
	"--git-dir",
	"--namespace",
	"--super-prefix",
	"--work-tree"
]);
/** The subcommand and its arguments of a `git` invocation, skipping global options. */
var parseGit = (words) => {
	if (words.length === 0 || basename(words[0]) !== "git") return;
	let index = 1;
	while (index < words.length && words[index].startsWith("-")) index += GIT_VALUED_OPTIONS.has(words[index]) ? 2 : 1;
	if (index >= words.length) return;
	return {
		args: words.slice(index + 1),
		subcommand: words[index]
	};
};
// packages/shared/hook-policy/src/email.ts
var EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/gu;
var NOREPLY = /(?:^no-?reply@|@users\.noreply\.github\.com$)/iu;
/** Email addresses in `text`, excluding noreply addresses such as GitHub's commit emails. */
var findEmails = (text) => [...text.matchAll(EMAIL)].map((match) => match[0]).filter((email) => !NOREPLY.test(email));
/** An email with its local part masked, so a hook message does not repeat the address. */
var maskEmail = (email) => `${email[0]}***${email.slice(email.indexOf("@"))}`;
var readValue = (value, context) => value === "-" ? "" : context.readFile?.(value) ?? "";
var optionValues = (args, inline, files, context) => {
	const values = [];
	for (let index = 0; index < args.length; index += 1) {
		const arg = args[index];
		const equals = arg.indexOf("=");
		const short = arg.slice(0, 2);
		let name = arg;
		if (arg.startsWith("--") && equals > 0) name = arg.slice(0, equals);
		else if (!arg.startsWith("--") && arg.length > 2 && (inline.has(short) || files.has(short))) name = short;
		let attached = args[index + 1];
		if (name !== arg) attached = name === short ? arg.slice(2) : arg.slice(equals + 1);
		if (inline.has(name) || files.has(name)) {
			if (attached !== void 0) values.push(files.has(name) ? readValue(attached, context) : attached);
			if (name === arg) index += 1;
		}
	}
	return values;
};
var GH_TEXT = /* @__PURE__ */ new Set([
	"--body",
	"--title",
	"-b",
	"-t"
]);
var GH_FILES = /* @__PURE__ */ new Set(["--body-file", "-F"]);
var GH_API_FIELDS = /* @__PURE__ */ new Set([
	"-f",
	"-F",
	"--field",
	"--raw-field"
]);
var GIT_MESSAGE = /* @__PURE__ */ new Set(["-m", "--message"]);
var GIT_MESSAGE_FILES = /* @__PURE__ */ new Set(["-F", "--file"]);
var GH_WRITES = {
	issue: /* @__PURE__ */ new Set([
		"comment",
		"create",
		"edit"
	]),
	pr: /* @__PURE__ */ new Set([
		"comment",
		"create",
		"edit",
		"review"
	])
};
/** Text a command publishes: PR, issue, and API bodies from `gh`, and `git commit` messages. */
var outgoingText = (command, context) => splitCommands(command).flatMap((raw) => {
	const words = program(raw);
	if (words.length > 1 && basename(words[0]) === "gh") {
		const [, area, action, ...rest] = words;
		if (area === "api") return optionValues([action, ...rest], GH_API_FIELDS, /* @__PURE__ */ new Set(), context).map((field) => field.includes("=@") ? readValue(field.slice(field.indexOf("=@") + 2), context) : field.slice(field.indexOf("=") + 1));
		return GH_WRITES[area]?.has(action) ? optionValues(rest, GH_TEXT, GH_FILES, context) : [];
	}
	const git = parseGit(words);
	return git?.subcommand === "commit" ? optionValues(git.args, GIT_MESSAGE, GIT_MESSAGE_FILES, context) : [];
});
/** Ask before PR, issue, API, or commit text that names a person by email address. */
var classifyEmailScan = (command, context) => {
	const emails = outgoingText(command, context).flatMap(findEmails);
	return emails.length === 0 ? ALLOW : ask(`outgoing PR, issue, or commit text contains an email address (${[...new Set(emails)].map(maskEmail).join(", ")}); refer to people by id, count, or hash instead`);
};
// packages/shared/hook-policy/src/generated.ts
var GENERATED_MARKERS = [
	/@generated\b/u,
	/DO NOT EDIT/u,
	/Do not edit directly/iu,
	/\bGenerated (?:by|from)\b/u
];
var FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n/u;
/** The marker that shows a file is generated, read from its first five lines after any frontmatter. */
var generatedMarker = (text) => {
	const head = text.replace(FRONTMATTER, "").split("\n").slice(0, 5).join("\n");
	return GENERATED_MARKERS.map((marker) => marker.exec(head)?.[0]).find((found) => found !== void 0);
};
var PATH_KEYS = [
	"file_path",
	"filePath",
	"path",
	"target_file",
	"notebook_path",
	"filename"
];
var PATCH_KEYS = [
	"command",
	"input",
	"patch"
];
var PATCHED_FILE = /^\*\*\* (?:Update|Delete) File: (?<file>.+)$/gmu;
/** Existing files an edit or write tool call targets, from its path fields or an apply_patch body. */
var editTargets = (toolInput) => {
	if (typeof toolInput !== "object" || toolInput === null) return [];
	const field = (key) => Reflect.get(toolInput, key);
	const paths = PATH_KEYS.map(field).filter((value) => typeof value === "string" && value !== "");
	for (const key of PATCH_KEYS) {
		const value = field(key);
		if (typeof value === "string") paths.push(...[...value.matchAll(PATCHED_FILE)].map((match) => match.groups?.file.trim() ?? ""));
	}
	return [...new Set(paths)];
};
/** Ask before an edit tool changes a generated file; scripts that regenerate it are unaffected. */
var classifyGeneratedEdit = (files, readHead) => {
	for (const file of files) {
		const head = readHead(file);
		const marker = head === void 0 ? void 0 : generatedMarker(head);
		if (marker !== void 0) return ask(`${file} is generated (${marker}); edit its source and regenerate`);
	}
	return ALLOW;
};
export { ALLOW, classifyEmailScan, classifyEnvDump, classifyGeneratedEdit, editTargets, findEmails, generatedMarker, maskEmail, outgoingText, splitCommands };
