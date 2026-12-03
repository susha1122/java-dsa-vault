export type JavaTokenKind =
  | 'keyword'
  | 'type'
  | 'comment'
  | 'string'
  | 'number'
  | 'constant'
  | 'annotation'
  | 'plain';

export interface JavaToken {
  text: string;
  kind: JavaTokenKind;
}

const JAVA_KEYWORDS = new Set([
  'abstract',
  'assert',
  'boolean',
  'break',
  'byte',
  'case',
  'catch',
  'char',
  'class',
  'const',
  'continue',
  'default',
  'do',
  'double',
  'else',
  'enum',
  'extends',
  'final',
  'finally',
  'float',
  'for',
  'goto',
  'if',
  'implements',
  'import',
  'instanceof',
  'int',
  'interface',
  'long',
  'native',
  'new',
  'null',
  'package',
  'private',
  'protected',
  'public',
  'record',
  'return',
  'sealed',
  'short',
  'static',
  'strictfp',
  'super',
  'switch',
  'synchronized',
  'this',
  'throw',
  'throws',
  'transient',
  'true',
  'false',
  'try',
  'var',
  'void',
  'volatile',
  'while',
]);

const JAVA_COMMON_TYPES = new Set([
  'ArrayDeque',
  'ArrayList',
  'Arrays',
  'Character',
  'Collections',
  'Comparable',
  'Comparator',
  'Deque',
  'HashMap',
  'HashSet',
  'Integer',
  'Iterable',
  'LinkedList',
  'List',
  'ListNode',
  'Long',
  'Map',
  'Math',
  'Node',
  'Object',
  'Optional',
  'PriorityQueue',
  'Queue',
  'Set',
  'Stack',
  'String',
  'StringBuilder',
  'System',
  'TreeMap',
  'TreeNode',
  'TreeSet',
]);

const TOKEN_REGEX =
  /(\/\/.*$|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_]\w*|\b0x[0-9a-fA-F_]+\b|\b\d+(?:\.\d+)?[lLfFdD]?\b|\b[A-Z][A-Z0-9_]{2,}\b|\b[A-Za-z_]\w*\b)/gm;

export function tokenizeJavaLine(line: string): JavaToken[] {
  const tokens: JavaToken[] = [];
  let lastIndex = 0;

  TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        text: line.slice(lastIndex, match.index),
        kind: 'plain',
      });
    }

    const value = match[0];
    let kind: JavaTokenKind = 'plain';

    if (value.startsWith('//') || value.startsWith('/*')) {
      kind = 'comment';
    } else if (value.startsWith('"') || value.startsWith("'")) {
      kind = 'string';
    } else if (value.startsWith('@')) {
      kind = 'annotation';
    } else if (/^(0x|\d)/.test(value)) {
      kind = 'number';
    } else if (JAVA_KEYWORDS.has(value)) {
      kind = 'keyword';
    } else if (/^[A-Z][A-Z0-9_]{2,}$/.test(value)) {
      kind = 'constant';
    } else if (JAVA_COMMON_TYPES.has(value) || /^[A-Z][A-Za-z0-9]*$/.test(value)) {
      kind = 'type';
    }

    tokens.push({ text: value, kind });
    lastIndex = match.index + value.length;
  }

  if (lastIndex < line.length) {
    tokens.push({
      text: line.slice(lastIndex),
      kind: 'plain',
    });
  }

  return tokens;
}
